import { Types } from "mongoose";
import { AppError } from "../../../utils/errors/app.error.js";
import { OcrJobStatus, OcrProviderType } from "../constants/ocr.enums.js";
import { OcrMessages } from "../constants/ocr.messages.js";
import { OCR_CONFIG } from "../../../config/ocr.config.js";
import type { ICreateOcrJobInput, IOcrJobDocument, IOcrJobResponse } from "../interfaces/ocr.interface.js";
import { OcrJobRepository } from "../repositories/ocrJob.repository.js";
import { CloudflareR2Service } from "../../media/storage/cloudflareR2.service.js";
import { enqueueOcrJob } from "../queues/ocr.queue.js";

export class OcrService {
    private readonly ocrJobRepository: OcrJobRepository;
    private readonly r2Service: CloudflareR2Service;

    constructor(
        ocrJobRepository: OcrJobRepository = new OcrJobRepository(),
        r2Service: CloudflareR2Service = new CloudflareR2Service(),
    ) {
        this.ocrJobRepository = ocrJobRepository;
        this.r2Service = r2Service;
    }

    /**
     * Submit an OCR job:
     * 1. Verifies the object exists in Cloudflare R2 using HeadObjectCommand
     * 2. Checks idempotency (by objectKey or completed checksum)
     * 3. Creates a job record (PENDING)
     * 4. Enqueues the job into BullMQ
     * 5. Returns job details immediately
     */
    async createJob(input: ICreateOcrJobInput): Promise<{
        job: IOcrJobDocument;
        isIdempotent: boolean;
    }> {
        const objectKey = input.objectKey?.trim();
        if (!objectKey) {
            throw new AppError(OcrMessages.OBJECT_KEY_REQUIRED, 400);
        }

        // 1. Verify object exists in Cloudflare R2
        try {
            await this.r2Service.headObject(objectKey, this.r2Service.getBucketName());
        } catch (error: any) {
            if (
                error?.name === "NotFound" ||
                error?.$metadata?.httpStatusCode === 404 ||
                error?.name === "NoSuchKey"
            ) {
                throw new AppError(OcrMessages.OBJECT_NOT_FOUND_IN_STORAGE, 404);
            }
            throw new AppError(
                `Failed to verify object in storage: ${error?.message || "Storage error"}`,
                error?.$metadata?.httpStatusCode || 502,
            );
        }

        // 2. Check idempotency: Return existing completed job if already processed
        const existingCompleted = await this.ocrJobRepository.findCompletedByObjectKey(objectKey);
        if (existingCompleted) {
            return {
                job: existingCompleted,
                isIdempotent: true,
            };
        }

        // Check if an identical job is currently queued or in-flight
        const existingActive = await this.ocrJobRepository.findActiveByObjectKey(objectKey);
        if (existingActive) {
            return {
                job: existingActive,
                isIdempotent: true,
            };
        }

        // 3. Create job record in PENDING state
        const targetTenantId = input.tenantId ? new Types.ObjectId(input.tenantId) : new Types.ObjectId(input.userId);
        const job = await this.ocrJobRepository.create({
            tenantId: targetTenantId,
            userId: new Types.ObjectId(input.userId),
            objectKey,
            language: input.language?.trim() || OCR_CONFIG.DEFAULT_LANGUAGE,
            status: OcrJobStatus.PENDING,
            provider: OcrProviderType.TESSERACT,
            deleteSourceOnComplete: Boolean(input.deleteSourceOnComplete),
            pagesProcessed: 1,
        });

        // 4. Enqueue into BullMQ with retries & exponential backoff
        try {
            await enqueueOcrJob({
                jobId: job._id.toString(),
                objectKey: job.objectKey,
                language: job.language,
                tenantId: job.tenantId?.toString(),
                deleteSourceOnComplete: job.deleteSourceOnComplete,
                includeBlocks: input.includeBlocks,
            });
        } catch (enqueueError: any) {
            await this.ocrJobRepository.markFailed(
                job._id.toString(),
                {
                    message: `Failed to enqueue OCR job: ${enqueueError.message}. Redis is unreachable.`,
                    code: "QUEUE_ENQUEUE_ERROR",
                },
                0,
            );
            throw new AppError(
                `OCR processing queue is currently unavailable. Please verify that Redis is running. (${enqueueError.message})`,
                503,
            );
        }

        return {
            job,
            isIdempotent: false,
        };
    }

    /**
     * Retrieve status and extracted results of an OCR job
     */
    async getJob(jobId: string, userId: string, tenantId?: string): Promise<IOcrJobDocument> {
        if (!Types.ObjectId.isValid(jobId)) {
            throw new AppError(OcrMessages.INVALID_JOB_ID, 400);
        }

        const job = await this.ocrJobRepository.findById(jobId);
        if (!job) {
            throw new AppError(OcrMessages.JOB_NOT_FOUND, 404);
        }

        // Multi-tenant isolation: Ensure requesting user belongs to the job's tenant or creator
        const isOwner = job.userId.toString() === userId;
        const isTenantMember = Boolean(tenantId && job.tenantId && job.tenantId.toString() === tenantId);

        if (!isOwner && !isTenantMember) {
            throw new AppError(OcrMessages.UNAUTHORIZED_JOB_ACCESS, 403);
        }

        return job;
    }

    static toResponseDto(job: IOcrJobDocument): IOcrJobResponse {
        return {
            id: job._id.toString(),
            jobId: job._id.toString(),
            status: job.status,
            objectKey: job.objectKey,
            language: job.language,
            result: job.result || null,
            error: job.error?.message || null,
            pagesProcessed: job.pagesProcessed || 1,
            bytesProcessed: job.bytesProcessed ?? null,
            createdAt: job.createdAt,
            completedAt: job.completedAt ?? null,
        };
    }
}
