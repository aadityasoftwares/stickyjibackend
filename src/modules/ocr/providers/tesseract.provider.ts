import fs from "node:fs";
import path from "node:path";
import { createScheduler, createWorker, type Scheduler, type Worker } from "tesseract.js";
import { OCR_CONFIG } from "../../../config/ocr.config.js";
import type {
    OcrBlock,
    OcrOptions,
    OcrProvider,
    OcrResult,
} from "../interfaces/ocrProvider.interface.js";

interface WorkerSlot {
    index: number;
    scheduler: Scheduler;
    worker: Worker;
    language: string;
    jobsProcessed: number;
    isBusy: boolean;
}

export class TesseractProvider implements OcrProvider {
    readonly name = "Tesseract";

    private readonly poolSize: number;
    private readonly cachePath: string;
    private readonly maxJobsPerWorker: number;
    private readonly defaultLanguage: string;

    private slots: WorkerSlot[] = [];
    private isInitialized = false;
    private isTerminating = false;
    private initPromise: Promise<void> | null = null;
    private waitQueue: Array<(slot: WorkerSlot) => void> = [];

    constructor(options: {
        poolSize?: number;
        cachePath?: string;
        maxJobsPerWorker?: number;
        defaultLanguage?: string;
    } = {}) {
        this.poolSize = options.poolSize ?? OCR_CONFIG.POOL_SIZE;
        this.cachePath = options.cachePath ?? OCR_CONFIG.CACHE_PATH;
        this.maxJobsPerWorker = options.maxJobsPerWorker ?? OCR_CONFIG.MAX_JOBS_PER_WORKER;
        this.defaultLanguage = options.defaultLanguage ?? OCR_CONFIG.DEFAULT_LANGUAGE;
    }

    async initialize(): Promise<void> {
        if (this.isInitialized) return;
        if (this.initPromise) return this.initPromise;

        this.initPromise = (async () => {
            // Ensure local traineddata cache directory exists
            fs.mkdirSync(this.cachePath, { recursive: true });

            const creationPromises: Promise<WorkerSlot>[] = [];
            for (let i = 0; i < this.poolSize; i++) {
                creationPromises.push(this.createSlot(i, this.defaultLanguage));
            }

            this.slots = await Promise.all(creationPromises);
            this.isInitialized = true;
        })();

        return this.initPromise;
    }

    private async createSlot(index: number, language: string): Promise<WorkerSlot> {
        const scheduler = createScheduler();
        const worker = await createWorker(language, undefined, {
            cachePath: this.cachePath,
            cacheMethod: "readOnly",
        });

        scheduler.addWorker(worker);

        return {
            index,
            scheduler,
            worker,
            language,
            jobsProcessed: 0,
            isBusy: false,
        };
    }

    private async recycleSlot(slot: WorkerSlot): Promise<void> {
        try {
            await slot.scheduler.terminate();
        } catch (err) {
            console.warn(`[TesseractProvider] Warning terminating worker slot ${slot.index}:`, err);
        }

        const freshSlot = await this.createSlot(slot.index, slot.language);
        slot.scheduler = freshSlot.scheduler;
        slot.worker = freshSlot.worker;
        slot.jobsProcessed = 0;
    }

    private async acquireSlot(requestedLanguage: string): Promise<WorkerSlot> {
        await this.initialize();

        if (this.isTerminating) {
            throw new Error("TesseractProvider is shutting down; cannot accept new OCR jobs.");
        }

        // Look for an idle slot
        const idleSlot = this.slots.find((s) => !s.isBusy);
        if (idleSlot) {
            idleSlot.isBusy = true;
            await this.ensureSlotLanguage(idleSlot, requestedLanguage);
            return idleSlot;
        }

        // Wait in queue for the next available slot
        return new Promise<WorkerSlot>((resolve) => {
            this.waitQueue.push(async (slot) => {
                slot.isBusy = true;
                await this.ensureSlotLanguage(slot, requestedLanguage);
                resolve(slot);
            });
        });
    }

    private async ensureSlotLanguage(slot: WorkerSlot, language: string): Promise<void> {
        if (slot.language === language) return;

        // Reinitialize worker with new language if required
        await slot.scheduler.terminate();
        const fresh = await this.createSlot(slot.index, language);
        slot.scheduler = fresh.scheduler;
        slot.worker = fresh.worker;
        slot.language = language;
        slot.jobsProcessed = 0;
    }

    private async releaseSlot(slot: WorkerSlot): Promise<void> {
        slot.jobsProcessed++;

        // Automatic worker recycling after maxJobsPerWorker (default 400 jobs)
        // to prevent WASM memory leaks and dictionary bloat
        if (slot.jobsProcessed >= this.maxJobsPerWorker) {
            await this.recycleSlot(slot);
        }

        slot.isBusy = false;

        // Deliver slot to next waiting task or leave idle
        if (this.waitQueue.length > 0) {
            const next = this.waitQueue.shift();
            if (next) {
                next(slot);
                return;
            }
        }
    }

    async extractText(buffer: Buffer, options: OcrOptions = {}): Promise<OcrResult> {
        const language = options.language || this.defaultLanguage;
        const includeBlocks = Boolean(options.includeBlocks);

        const slot = await this.acquireSlot(language);
        const startTime = Date.now();

        try {
            // Memory optimization: request ONLY raw text and confidence unless structured blocks are requested
            const outputFormats = {
                text: true,
                blocks: includeBlocks,
                layoutBlocks: false,
                hocr: false,
                tsv: false,
                box: false,
                unlv: false,
                osd: false,
                pdf: false,
                imageColor: false,
            };

            const result = await slot.scheduler.addJob("recognize", buffer, {}, outputFormats);
            const processingTimeMs = Date.now() - startTime;

            let blocks: OcrBlock[] | undefined;
            if (includeBlocks && result.data.blocks) {
                blocks = result.data.blocks.map((b: any) => ({
                    text: b.text || "",
                    confidence: b.confidence ?? 0,
                    bbox: b.bbox
                        ? {
                              x0: b.bbox.x0,
                              y0: b.bbox.y0,
                              x1: b.bbox.x1,
                              y1: b.bbox.y1,
                          }
                        : undefined,
                }));
            }

            return {
                text: (result.data.text || "").trim(),
                confidence: Math.round((result.data.confidence ?? 0) * 100) / 100,
                processingTimeMs,
                blocks,
            };
        } finally {
            await this.releaseSlot(slot);
        }
    }

    async terminate(): Promise<void> {
        this.isTerminating = true;

        const terminationPromises = this.slots.map(async (slot) => {
            try {
                await slot.scheduler.terminate();
            } catch (err) {
                console.warn(`[TesseractProvider] Error terminating scheduler slot ${slot.index}:`, err);
            }
        });

        await Promise.all(terminationPromises);
        this.slots = [];
        this.isInitialized = false;
        this.initPromise = null;
    }
}

// Global default singleton instance
let defaultTesseractProvider: TesseractProvider | null = null;

export function getTesseractProvider(): TesseractProvider {
    if (!defaultTesseractProvider) {
        defaultTesseractProvider = new TesseractProvider();
    }
    return defaultTesseractProvider;
}
