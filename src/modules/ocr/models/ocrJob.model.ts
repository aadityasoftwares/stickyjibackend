import mongoose, { Model, Schema } from "mongoose";
import type { IOcrJobDocument } from "../interfaces/ocr.interface.js";
import { OcrJobStatus, OcrProviderType } from "../constants/ocr.enums.js";

const OcrJobSchema = new Schema<IOcrJobDocument>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null,
            index: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        objectKey: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },
        sha256: {
            type: String,
            default: null,
            trim: true,
            index: true,
        },
        status: {
            type: String,
            enum: Object.values(OcrJobStatus),
            default: OcrJobStatus.PENDING,
            required: true,
            index: true,
        },
        provider: {
            type: String,
            enum: Object.values(OcrProviderType),
            default: OcrProviderType.TESSERACT,
            required: true,
        },
        language: {
            type: String,
            default: "eng",
            required: true,
            trim: true,
        },
        result: {
            text: { type: String, default: null },
            confidence: { type: Number, default: null },
            processingTimeMs: { type: Number, default: null },
            blocks: { type: Schema.Types.Mixed, default: undefined },
        },
        error: {
            message: { type: String, default: null },
            stack: { type: String, default: null },
            code: { type: String, default: null },
        },
        attempts: {
            type: Number,
            default: 0,
            min: 0,
        },
        deleteSourceOnComplete: {
            type: Boolean,
            default: false,
        },
        pagesProcessed: {
            type: Number,
            default: 1,
            min: 1,
        },
        bytesProcessed: {
            type: Number,
            default: null,
        },
        startedAt: {
            type: Date,
            default: null,
        },
        completedAt: {
            type: Date,
            default: null,
        },
        failedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    },
);

// Composite indexes for efficient querying and idempotency deduplication
OcrJobSchema.index({ objectKey: 1, status: 1 });
OcrJobSchema.index({ sha256: 1, status: 1 });
OcrJobSchema.index({ tenantId: 1, createdAt: -1 });
OcrJobSchema.index({ userId: 1, createdAt: -1 });

export const OcrJobModel: Model<IOcrJobDocument> =
    (mongoose.models.OcrJob as Model<IOcrJobDocument>) ||
    mongoose.model<IOcrJobDocument>("OcrJob", OcrJobSchema);
