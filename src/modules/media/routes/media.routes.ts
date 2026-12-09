import { Router } from "express";
import { MediaController } from "../controllers/media.controller.js";
import { requestUploadValidation } from "../validations/requestUpload.validation.js";
import { completeUploadValidation } from "../validations/completeUpload.validation.js";
import { getMediaValidation } from "../validations/getMedia.validation.js";
import { updateMediaValidation } from "../validations/updateMedia.validation.js";
import { deleteMediaValidation } from "../validations/deleteMedia.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";

const mediaRoutes = Router();
const mediaController = new MediaController();

/**
 * @openapi
 * /api/v1/media/requestupload:
 *   post:
 *     summary: Request presigned upload URL for media asset (Cloudflare R2)
 *     tags:
 *       - Media
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fileName
 *               - fileType
 *               - fileSize
 *             properties:
 *               fileName:
 *                 type: string
 *                 example: "screenshot.png"
 *               fileType:
 *                 type: string
 *                 example: "image/png"
 *               fileSize:
 *                 type: integer
 *                 example: 204800
 *     responses:
 *       200:
 *         description: Presigned upload URL generated.
 */
mediaRoutes.post(
    "/requestupload",
    authMiddleware,
    validateContentType("application/json"),
    requestUploadValidation,
    mediaController.requestUpload,
);

/**
 * @openapi
 * /api/v1/media/getall:
 *   get:
 *     summary: List uploaded media items
 *     tags:
 *       - Media
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedResponse'
 */
mediaRoutes.get("/getall", authMiddleware, mediaController.getAll);

/**
 * @openapi
 * /api/v1/media/{id}/complete:
 *   post:
 *     summary: Finalize and complete media upload after uploading to R2
 *     tags:
 *       - Media
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Media upload marked complete.
 */
mediaRoutes.post("/:id/complete", authMiddleware, completeUploadValidation, mediaController.completeUpload);

/**
 * @openapi
 * /api/v1/media/get/{id}:
 *   get:
 *     summary: Get media record by ID
 *     tags:
 *       - Media
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Media metadata retrieved.
 */
mediaRoutes.get("/get/:id", authMiddleware, getMediaValidation, mediaController.get);

/**
 * @openapi
 * /api/v1/media/{id}/download:
 *   get:
 *     summary: Get presigned download URL for media
 *     tags:
 *       - Media
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Download URL generated.
 */
mediaRoutes.get("/:id/download", authMiddleware, getMediaValidation, mediaController.getDownloadUrl);
mediaRoutes.get("/download/:id", authMiddleware, getMediaValidation, mediaController.getDownloadUrl);

/**
 * @openapi
 * /api/v1/media/update/{id}:
 *   put:
 *     summary: Update media metadata
 *     tags:
 *       - Media
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fileName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Media updated.
 */
mediaRoutes.put(
    "/update/:id",
    authMiddleware,
    validateContentType("application/json"),
    updateMediaValidation,
    mediaController.update,
);

/**
 * @openapi
 * /api/v1/media/delete/{id}:
 *   delete:
 *     summary: Delete media and underlying R2 storage asset
 *     tags:
 *       - Media
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Media deleted.
 */
mediaRoutes.delete("/delete/:id", authMiddleware, deleteMediaValidation, mediaController.delete);

export default mediaRoutes;
