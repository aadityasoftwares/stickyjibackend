import { Router } from "express";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { StickyNoteAttachmentController } from "../controllers/stickyNoteAttachment.controller.js";

const routes = Router({ mergeParams: true });
const controller = new StickyNoteAttachmentController();
routes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/stickynotes/{noteId}/attachments/request-upload:
 *   post:
 *     summary: Request presigned R2 upload URL for note attachment
 *     tags:
 *       - Sticky Note Attachments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: noteId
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
 *             required:
 *               - fileName
 *               - mimeType
 *               - size
 *             properties:
 *               fileName:
 *                 type: string
 *                 example: specs.pdf
 *               mimeType:
 *                 type: string
 *                 example: application/pdf
 *               size:
 *                 type: integer
 *                 example: 245000
 *     responses:
 *       201:
 *         description: Presigned upload URL generated.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
routes.post("/request-upload", validateContentType("application/json"), controller.requestUpload);

/**
 * @openapi
 * /api/v1/stickynotes/{noteId}/attachments/{attachmentId}/complete:
 *   post:
 *     summary: Complete and confirm attachment upload
 *     tags:
 *       - Sticky Note Attachments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: noteId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: attachmentId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attachment verified and marked active.
 */
routes.post("/:attachmentId/complete", controller.complete);

/**
 * @openapi
 * /api/v1/stickynotes/{noteId}/attachments:
 *   get:
 *     summary: List all attachments for a sticky note
 *     tags:
 *       - Sticky Note Attachments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: noteId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Attachments list retrieved.
 */
routes.get("/", controller.list);

/**
 * @openapi
 * /api/v1/stickynotes/{noteId}/attachments/{attachmentId}/download:
 *   get:
 *     summary: Get signed download URL for note attachment
 *     tags:
 *       - Sticky Note Attachments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: noteId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: attachmentId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Signed download URL generated.
 */
routes.get("/:attachmentId/download", controller.download);

/**
 * @openapi
 * /api/v1/stickynotes/{noteId}/attachments/{attachmentId}:
 *   delete:
 *     summary: Remove attachment from sticky note
 *     tags:
 *       - Sticky Note Attachments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: noteId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: attachmentId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attachment removed.
 */
routes.delete("/:attachmentId", controller.delete);

export default routes;
