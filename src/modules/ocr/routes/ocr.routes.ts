import { Router } from "express";
import { OcrController } from "../controllers/ocr.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateUsingZOD } from "../../../utils/zodvalidate.util.js";
import { createOcrJobSchema } from "../validations/createOcrJob.validation.js";

const ocrRoutes = Router();
const ocrController = new OcrController();

// Require authenticated user for OCR jobs
ocrRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/ocr/jobs:
 *   post:
 *     summary: Submit an asynchronous OCR extraction job
 *     description: Enqueues an image stored in Cloudflare R2 into the BullMQ asynchronous OCR processing pipeline. Idempotently returns existing results if the same objectKey or sha256 was already processed.
 *     tags:
 *       - OCR Pipeline
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - objectKey
 *             properties:
 *               objectKey:
 *                 type: string
 *                 example: tenants/6ade26babb10cefd3e3b575a/attachments/scan_1732700000.jpg
 *                 description: Storage key of the image in Cloudflare R2.
 *               language:
 *                 type: string
 *                 default: eng
 *                 example: eng
 *                 description: Tesseract recognition language code (e.g. eng, fra, deu, spa).
 *               deleteSourceOnComplete:
 *                 type: boolean
 *                 default: false
 *                 description: Whether to delete the temporary image from R2 once OCR extraction completes.
 *               includeBlocks:
 *                 type: boolean
 *                 default: false
 *                 description: Whether to include granular line/word bounding boxes in the result.
 *     responses:
 *       202:
 *         description: OCR job accepted and queued for background worker processing.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       200:
 *         description: Idempotent match - identical image was already processed and extracted.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Validation error in request body.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: Unauthorized - missing or invalid JWT Bearer token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       404:
 *         description: Image object not found in Cloudflare R2 storage.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 *       503:
 *         description: Service unavailable - Redis queue is offline.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiErrorResponse'
 */
// POST /api/ocr/jobs or /api/v1/ocr/jobs
ocrRoutes.post("/jobs", validateUsingZOD(createOcrJobSchema), ocrController.createJob);

/**
 * @openapi
 * /api/v1/ocr/jobs/{jobId}:
 *   get:
 *     summary: Get OCR job status and recognition result
 *     description: Polls the processing state (PENDING, PROCESSING, COMPLETED, FAILED) and retrieves the extracted text, confidence score, and metrics.
 *     tags:
 *       - OCR Pipeline
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: jobId
 *         in: path
 *         required: true
 *         description: MongoDB ObjectId of the OCR job.
 *         schema:
 *           type: string
 *           example: 66f123456789abcdef012345
 *     responses:
 *       200:
 *         description: OCR job status and result retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: OCR job retrieved successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 66f123456789abcdef012345
 *                     jobId:
 *                       type: string
 *                       example: 66f123456789abcdef012345
 *                     status:
 *                       type: string
 *                       enum: [PENDING, PROCESSING, COMPLETED, FAILED]
 *                       example: COMPLETED
 *                     objectKey:
 *                       type: string
 *                       example: tenants/6ade26babb10cefd3e3b575a/attachments/scan_1732700000.jpg
 *                     language:
 *                       type: string
 *                       example: eng
 *                     result:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         text:
 *                           type: string
 *                           example: "Meeting notes:\n1. Discuss roadmap\n2. Q1 deliverables"
 *                         confidence:
 *                           type: number
 *                           example: 92.4
 *                         processingTimeMs:
 *                           type: integer
 *                           example: 1380
 *                     error:
 *                       type: string
 *                       nullable: true
 *       400:
 *         description: Invalid job ID format.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden - job belongs to another tenant.
 *       404:
 *         description: Job not found.
 */
// GET /api/ocr/jobs/:jobId or /api/v1/ocr/jobs/:jobId
ocrRoutes.get("/jobs/:jobId", ocrController.getJob);

export default ocrRoutes;
