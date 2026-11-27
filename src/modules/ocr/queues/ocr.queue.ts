import { Queue, type JobsOptions } from "bullmq";
import { OCR_CONFIG } from "../../../config/ocr.config.js";
import { OCR_CONSTANTS } from "../constants/ocr.constants.js";
import { getBullMqConnection } from "../../../config/redis.config.js";

export interface OcrJobQueueData {
    jobId: string;
    objectKey: string;
    language: string;
    tenantId?: string | null;
    deleteSourceOnComplete?: boolean;
    includeBlocks?: boolean;
}

let _ocrQueue: Queue | null = null;

export function getOcrQueue(): Queue {
    if (!_ocrQueue) {
        _ocrQueue = new Queue(OCR_CONFIG.QUEUE_NAME, {
            connection: getBullMqConnection(),
            defaultJobOptions: {
                attempts: OCR_CONSTANTS.RETRY_ATTEMPTS,
                backoff: {
                    type: "exponential",
                    delay: OCR_CONSTANTS.RETRY_BACKOFF_DELAY_MS,
                },
                removeOnComplete: true,
                removeOnFail: false,
            },
        });

        let lastQueueErrorLog = 0;
        _ocrQueue.on("error", (error: any) => {
            const isConnRefused = error?.message?.includes("ECONNREFUSED");
            const now = Date.now();
            if (isConnRefused) {
                if (now - lastQueueErrorLog > 30000) {
                    lastQueueErrorLog = now;
                    console.warn(
                        `[BullMQ OcrQueue Warning] Redis connection failed (${error.message}). Redis is required to enqueue OCR background jobs.`,
                    );
                }
                return;
            }
            console.error("[BullMQ OcrQueue Error]:", error?.message || error);
        });
    }

    return _ocrQueue;
}

export async function enqueueOcrJob(
    data: OcrJobQueueData,
    customOptions?: JobsOptions,
): Promise<string> {
    const queue = getOcrQueue();
    const job = await queue.add("process-ocr-image", data, {
        jobId: data.jobId,
        ...customOptions,
    });

    return job.id as string;
}

export async function closeOcrQueue(): Promise<void> {
    if (_ocrQueue) {
        await _ocrQueue.close();
        _ocrQueue = null;
    }
}
