import { Router } from "express";
import { OcrController } from "../controllers/ocr.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateUsingZOD } from "../../../utils/zodvalidate.util.js";
import { createOcrJobSchema } from "../validations/createOcrJob.validation.js";

const ocrRoutes = Router();
const ocrController = new OcrController();

// Require authenticated user for OCR jobs
ocrRoutes.use(authMiddleware);

// POST /api/ocr/jobs or /api/v1/ocr/jobs
ocrRoutes.post("/jobs", validateUsingZOD(createOcrJobSchema), ocrController.createJob);

// GET /api/ocr/jobs/:jobId or /api/v1/ocr/jobs/:jobId
ocrRoutes.get("/jobs/:jobId", ocrController.getJob);

export default ocrRoutes;
