import type { Document, Types } from "mongoose";
import { OcrJobStatus, OcrProviderType } from "../constants/ocr.enums.js";
import type { OcrBlock } from "./ocrProvider.interface.js";

export interface IOcrResultData {
    text: string;
    confidence: number;
    processingTimeMs: number;
    blocks?: OcrBlock[];
}

export interface IOcrJobError {
    message: string;
    stack?: string;
    code?: string;
}

export interface IOcrJob {
    tenantId?: Types.ObjectId | string | null;
    userId: Types.ObjectId | string;
    objectKey: string;
    sha256?: string | null;
    status: OcrJobStatus;
    provider: OcrProviderType;
    language: string;
    result?: IOcrResultData | null;
    error?: IOcrJobError | null;
    attempts: number;
    deleteSourceOnComplete: boolean;
    pagesProcessed: number;
    bytesProcessed?: number | null;
    startedAt?: Date | null;
    completedAt?: Date | null;
    failedAt?: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IOcrJobDocument extends Document<Types.ObjectId>, OcrJobModelProps {}

export interface OcrJobModelProps extends Omit<IOcrJob, "tenantId" | "userId"> {
    tenantId?: Types.ObjectId | null;
    userId: Types.ObjectId;
}

export interface ICreateOcrJobInput {
    objectKey: string;
    language?: string;
    tenantId?: string | Types.ObjectId;
    userId: string | Types.ObjectId;
    deleteSourceOnComplete?: boolean;
    includeBlocks?: boolean;
}

export interface IOcrJobResponse {
    id: string;
    jobId: string;
    status: OcrJobStatus;
    objectKey: string;
    language: string;
    result?: IOcrResultData | null;
    error?: string | null;
    pagesProcessed: number;
    bytesProcessed?: number | null;
    createdAt?: Date;
    completedAt?: Date | null;
}
