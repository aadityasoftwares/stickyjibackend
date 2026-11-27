import type { Request, Response, NextFunction } from "express";
import { ResponseUtil } from "../../../utils/response.util.js";
import { RequestUtil } from "../../../utils/request.util.js";
import { OcrMessages } from "../constants/ocr.messages.js";
import { OcrJobStatus } from "../constants/ocr.enums.js";
import { OcrService } from "../services/ocr.service.js";

export class OcrController {
    private readonly ocrService: OcrService;

    constructor(ocrService: OcrService = new OcrService()) {
        this.ocrService = ocrService;
    }

    /**
     * POST /api/ocr/jobs
     * Accepts { objectKey, language }, verifies object in R2, checks idempotency,
     * enqueues into BullMQ, and immediately returns 202 Accepted with { jobId }.
     */
    createJob = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id as string;
            const tenantId = (req.body.tenantId as string) || userId;

            const { job, isIdempotent } = await this.ocrService.createJob({
                objectKey: req.body.objectKey,
                language: req.body.language,
                tenantId,
                userId,
                deleteSourceOnComplete: req.body.deleteSourceOnComplete,
                includeBlocks: req.body.includeBlocks,
            });

            // If an identical job already completed, return 200 with result
            if (isIdempotent && job.status === OcrJobStatus.COMPLETED) {
                return res
                    .status(200)
                    .json(
                        ResponseUtil.success(
                            OcrMessages.JOB_ALREADY_COMPLETED,
                            OcrService.toResponseDto(job),
                        ),
                    );
            }

            // Standard async pipeline response: 202 Accepted
            return res.status(202).json(
                ResponseUtil.accepted(
                    isIdempotent ? OcrMessages.JOB_ALREADY_IN_PROGRESS : OcrMessages.JOB_ACCEPTED,
                    {
                        jobId: job._id.toString(),
                        id: job._id.toString(),
                        status: job.status,
                        objectKey: job.objectKey,
                        language: job.language,
                        createdAt: job.createdAt,
                    },
                ),
            );
        } catch (error) {
            next(error);
        }
    };

    /**
     * GET /api/ocr/jobs/:jobId
     * Returns job state (PENDING, PROCESSING, COMPLETED, FAILED) and extracted result.
     */
    getJob = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id as string;
            const jobId = RequestUtil.getParam(req.params.jobId);

            const job = await this.ocrService.getJob(jobId, userId);

            return res
                .status(200)
                .json(ResponseUtil.success(OcrMessages.JOB_FETCHED, OcrService.toResponseDto(job)));
        } catch (error) {
            next(error);
        }
    };
}
