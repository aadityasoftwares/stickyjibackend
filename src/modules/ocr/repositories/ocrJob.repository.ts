import { Types } from "mongoose";
import { OcrJobModel } from "../models/ocrJob.model.js";
import type { IOcrJob, IOcrJobDocument, IOcrResultData, IOcrJobError } from "../interfaces/ocr.interface.js";
import { OcrJobStatus } from "../constants/ocr.enums.js";

export class OcrJobRepository {
    async create(data: Partial<IOcrJob>): Promise<IOcrJobDocument> {
        return await OcrJobModel.create(data);
    }

    async findById(id: string | Types.ObjectId): Promise<IOcrJobDocument | null> {
        if (!Types.ObjectId.isValid(String(id))) return null;
        return await OcrJobModel.findById(id);
    }

    async findByObjectKey(objectKey: string): Promise<IOcrJobDocument | null> {
        return await OcrJobModel.findOne({ objectKey }).sort({ createdAt: -1 });
    }

    async findCompletedByObjectKey(objectKey: string): Promise<IOcrJobDocument | null> {
        return await OcrJobModel.findOne({
            objectKey,
            status: OcrJobStatus.COMPLETED,
        }).sort({ createdAt: -1 });
    }

    async findCompletedBySha256(sha256: string): Promise<IOcrJobDocument | null> {
        return await OcrJobModel.findOne({
            sha256,
            status: OcrJobStatus.COMPLETED,
        }).sort({ createdAt: -1 });
    }

    async findActiveByObjectKey(objectKey: string): Promise<IOcrJobDocument | null> {
        return await OcrJobModel.findOne({
            objectKey,
            status: { $in: [OcrJobStatus.PENDING, OcrJobStatus.PROCESSING] },
        }).sort({ createdAt: -1 });
    }

    async markProcessing(id: string | Types.ObjectId, attempts?: number): Promise<IOcrJobDocument | null> {
        return await OcrJobModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    status: OcrJobStatus.PROCESSING,
                    startedAt: new Date(),
                    ...(attempts !== undefined && { attempts }),
                },
            },
            { returnDocument: "after" },
        );
    }

    async markCompleted(
        id: string | Types.ObjectId,
        result: IOcrResultData,
        meta?: { sha256?: string; bytesProcessed?: number; pagesProcessed?: number },
    ): Promise<IOcrJobDocument | null> {
        return await OcrJobModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    status: OcrJobStatus.COMPLETED,
                    result,
                    completedAt: new Date(),
                    ...(meta?.sha256 && { sha256: meta.sha256 }),
                    ...(meta?.bytesProcessed && { bytesProcessed: meta.bytesProcessed }),
                    ...(meta?.pagesProcessed && { pagesProcessed: meta.pagesProcessed }),
                },
            },
            { returnDocument: "after" },
        );
    }

    async markFailed(
        id: string | Types.ObjectId,
        error: IOcrJobError,
        attempts?: number,
    ): Promise<IOcrJobDocument | null> {
        return await OcrJobModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    status: OcrJobStatus.FAILED,
                    error,
                    failedAt: new Date(),
                    ...(attempts !== undefined && { attempts }),
                },
            },
            { returnDocument: "after" },
        );
    }

    async updateSha256(id: string | Types.ObjectId, sha256: string): Promise<void> {
        await OcrJobModel.findByIdAndUpdate(id, { $set: { sha256 } });
    }
}
