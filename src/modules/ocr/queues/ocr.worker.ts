import { Worker, type Job } from "bullmq";
import crypto from "node:crypto";
import { Readable } from "node:stream";
import { OCR_CONFIG } from "../../../config/ocr.config.js";
import { getBullMqConnection } from "../../../config/redis.config.js";
import type { OcrJobQueueData } from "./ocr.queue.js";
import { OcrJobRepository } from "../repositories/ocrJob.repository.js";
import { CloudflareR2Service } from "../../media/storage/cloudflareR2.service.js";
import { ImagePreprocessorService } from "../preprocessing/imagePreprocessor.service.js";
import { getTesseractProvider } from "../providers/tesseract.provider.js";
import type { OcrProvider } from "../interfaces/ocrProvider.interface.js";

async function streamToBuffer(stream: Readable): Promise<Buffer> {
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

export class OcrWorkerManager {
    private worker: Worker | null = null;
    private readonly ocrJobRepository: OcrJobRepository;
    private readonly r2Service: CloudflareR2Service;
    private readonly ocrProvider: OcrProvider;

    constructor(
        ocrJobRepository: OcrJobRepository = new OcrJobRepository(),
        r2Service: CloudflareR2Service = new CloudflareR2Service(),
        ocrProvider: OcrProvider = getTesseractProvider(),
    ) {
        this.ocrJobRepository = ocrJobRepository;
        this.r2Service = r2Service;
        this.ocrProvider = ocrProvider;
    }

    start(): Worker {
        if (this.worker) return this.worker;

        this.worker = new Worker(
            OCR_CONFIG.QUEUE_NAME,
            async (job: Job<OcrJobQueueData>) => {
                await this.processJob(job);
            },
            {
                connection: getBullMqConnection(),
                concurrency: OCR_CONFIG.WORKER_CONCURRENCY,
            },
        );

        this.worker.on("completed", (job) => {
            console.log(`[OCR Worker] Job ${job.id} completed successfully.`);
        });

        this.worker.on("failed", (job, err) => {
            console.error(`[OCR Worker] Job ${job?.id} failed on attempt ${job?.attemptsMade}:`, err.message);
        });

        let lastErrorLog = 0;
        this.worker.on("error", (err: any) => {
            const isConnRefused = err?.message?.includes("ECONNREFUSED");
            const now = Date.now();
            if (isConnRefused) {
                // Throttle connection refused error to once every 30 seconds
                if (now - lastErrorLog > 30000) {
                    lastErrorLog = now;
                    console.warn(
                        `[OCR Worker Warning] Redis is not reachable at 127.0.0.1:6379 (${err.message}). BullMQ is waiting for Redis to become available. Start Redis to enable background OCR processing.`,
                    );
                }
                return;
            }
            console.error("[OCR Worker Error]:", err?.message || err);
        });

        return this.worker;
    }

    async processJob(job: Job<OcrJobQueueData>): Promise<void> {
        const { jobId, objectKey, language, deleteSourceOnComplete, includeBlocks } = job.data;
        const currentAttempt = (job.attemptsMade || 0) + 1;

        // Transition job state to PROCESSING
        await this.ocrJobRepository.markProcessing(jobId, currentAttempt);

        try {
            // 1. Stream object from R2 into Buffer
            const objectStream = await this.r2Service.readObject(objectKey, this.r2Service.getBucketName());
            const rawBuffer = await streamToBuffer(objectStream);

            // 2. Compute SHA-256 for integrity & future idempotency lookup
            const sha256 = crypto.createHash("sha256").update(rawBuffer).digest("hex");

            // 3. Preprocess with sharp (auto-rotate, cap max width 2000px, grayscale, normalize contrast, sharpen)
            const preprocessedBuffer = await ImagePreprocessorService.preprocessForOcr(rawBuffer);

            // 4. Run OCR via decoupled provider
            const ocrResult = await this.ocrProvider.extractText(preprocessedBuffer, {
                language,
                includeBlocks,
                jobId,
            });

            // 5. Store result in DB and mark COMPLETED
            await this.ocrJobRepository.markCompleted(jobId, ocrResult, {
                sha256,
                bytesProcessed: rawBuffer.length,
                pagesProcessed: 1,
            });

            // 6. Optionally delete temporary R2 object if requested
            if (deleteSourceOnComplete) {
                try {
                    await this.r2Service.deleteObject(objectKey, this.r2Service.getBucketName());
                } catch (delError) {
                    console.warn(`[OCR Worker] Could not delete completed R2 object ${objectKey}:`, delError);
                }
            }
        } catch (error: any) {
            const isFinalAttempt = currentAttempt >= (job.opts.attempts || 3);

            if (isFinalAttempt) {
                await this.ocrJobRepository.markFailed(
                    jobId,
                    {
                        message: error?.message || "Unknown OCR processing error",
                        stack: error?.stack,
                        code: error?.code,
                    },
                    currentAttempt,
                );
            }

            // Rethrow so BullMQ can trigger exponential backoff retry
            throw error;
        }
    }

    async close(): Promise<void> {
        if (this.worker) {
            await this.worker.close();
            this.worker = null;
        }
    }
}

let defaultOcrWorkerManager: OcrWorkerManager | null = null;

export function getOcrWorkerManager(): OcrWorkerManager {
    if (!defaultOcrWorkerManager) {
        defaultOcrWorkerManager = new OcrWorkerManager();
    }
    return defaultOcrWorkerManager;
}

export function startOcrWorker(): Worker {
    return getOcrWorkerManager().start();
}
