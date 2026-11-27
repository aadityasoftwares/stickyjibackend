import os from "node:os";
import path from "node:path";
import dotenv from "dotenv";
dotenv.config();

const cpuCount = Math.max(1, os.cpus()?.length || 4);

export const OCR_CONFIG = {
    // Tesseract scheduler pool size (defaulting to CPU core count)
    POOL_SIZE: Math.max(1, Number(process.env.OCR_POOL_SIZE) || cpuCount),

    // Local cache directory for .traineddata models
    CACHE_PATH:
        process.env.OCR_CACHE_PATH?.trim() ||
        path.join(process.cwd(), ".tesseract-cache"),

    // BullMQ worker concurrency
    WORKER_CONCURRENCY: Math.max(1, Number(process.env.OCR_WORKER_CONCURRENCY) || Math.min(cpuCount, 4)),

    // Automatic worker recycling threshold (default 400 jobs)
    MAX_JOBS_PER_WORKER: Math.max(1, Number(process.env.OCR_MAX_JOBS_PER_WORKER) || 400),

    // BullMQ queue name
    QUEUE_NAME: process.env.OCR_QUEUE_NAME || "ocr-processing-queue",

    // Default recognition language
    DEFAULT_LANGUAGE: process.env.OCR_DEFAULT_LANGUAGE || "eng",

    // Preprocessing defaults
    MAX_IMAGE_WIDTH: Number(process.env.OCR_MAX_IMAGE_WIDTH) || 2000,
} as const;
