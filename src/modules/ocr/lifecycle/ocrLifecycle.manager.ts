import { getOcrWorkerManager } from "../queues/ocr.worker.js";
import { closeOcrQueue } from "../queues/ocr.queue.js";
import { getTesseractProvider } from "../providers/tesseract.provider.js";

let isShutdownHookRegistered = false;

export async function shutdownOcrSubsystem(): Promise<void> {
    console.log("Shutting down OCR subsystem gracefully...");
    try {
        const workerManager = getOcrWorkerManager();
        await workerManager.close();
        console.log("✓ OCR BullMQ Worker closed.");
    } catch (err) {
        console.warn("Error closing OCR worker:", err);
    }

    try {
        await closeOcrQueue();
        console.log("✓ OCR BullMQ Queue closed.");
    } catch (err) {
        console.warn("Error closing OCR queue:", err);
    }

    try {
        const tesseractProvider = getTesseractProvider();
        await tesseractProvider.terminate();
        console.log("✓ Tesseract OCR Provider terminated.");
    } catch (err) {
        console.warn("Error terminating Tesseract provider:", err);
    }

    console.log("OCR subsystem shutdown complete.");
}

export function registerOcrGracefulShutdown(): void {
    if (isShutdownHookRegistered) return;
    isShutdownHookRegistered = true;

    const handleSignal = async (signal: string) => {
        console.log(`Received ${signal}. Initiating graceful shutdown...`);
        await shutdownOcrSubsystem();
    };

    process.once("SIGTERM", () => void handleSignal("SIGTERM"));
    process.once("SIGINT", () => void handleSignal("SIGINT"));
}
