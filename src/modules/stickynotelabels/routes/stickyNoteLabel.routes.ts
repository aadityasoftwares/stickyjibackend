import { Router } from "express";
import { StickyNoteLabelController } from "../controllers/stickyNoteLabel.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { createStickyNoteLabelValidation } from "../validations/createStickyNoteLabel.validation.js";
import { getStickyNoteLabelValidation } from "../validations/getStickyNoteLabel.validation.js";
import { updateStickyNoteLabelValidation } from "../validations/updateStickyNoteLabel.validation.js";

const stickyNoteLabelRoutes = Router();
const stickyNoteLabelController = new StickyNoteLabelController();

stickyNoteLabelRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/stickynoteslabels/create:
 *   post:
 *     summary: Create a sticky note label
 *     tags:
 *       - Sticky Note Labels
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - color
 *             properties:
 *               workspaceId:
 *                 type: string
 *               name:
 *                 type: string
 *                 example: Urgent Bug
 *               color:
 *                 type: string
 *                 example: "#EF4444"
 *     responses:
 *       201:
 *         description: Label created successfully.
 */
stickyNoteLabelRoutes.post(
    "/create",
    validateContentType("application/json"),
    createStickyNoteLabelValidation,
    stickyNoteLabelController.createStickyNoteLabel,
);

/**
 * @openapi
 * /api/v1/stickynoteslabels/get/{id}:
 *   get:
 *     summary: Get sticky note label by ID
 *     tags:
 *       - Sticky Note Labels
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
 *         description: Label retrieved.
 *       404:
 *         description: Label not found.
 */
stickyNoteLabelRoutes.get(
    "/get/:id",
    getStickyNoteLabelValidation,
    stickyNoteLabelController.getStickyNoteLabelById,
);

/**
 * @openapi
 * /api/v1/stickynoteslabels/getall:
 *   get:
 *     summary: List all sticky note labels
 *     tags:
 *       - Sticky Note Labels
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: workspaceId
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Labels list retrieved.
 */
stickyNoteLabelRoutes.get("/getall", stickyNoteLabelController.getStickyNoteLabels);

/**
 * @openapi
 * /api/v1/stickynoteslabels/update/{id}:
 *   put:
 *     summary: Update sticky note label
 *     tags:
 *       - Sticky Note Labels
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
 *               name:
 *                 type: string
 *               color:
 *                 type: string
 *     responses:
 *       200:
 *         description: Label updated.
 */
stickyNoteLabelRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateStickyNoteLabelValidation,
    stickyNoteLabelController.updateStickyNoteLabel,
);

/**
 * @openapi
 * /api/v1/stickynoteslabels/status/{id}:
 *   put:
 *     summary: Update sticky note label status
 *     tags:
 *       - Sticky Note Labels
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
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *     responses:
 *       200:
 *         description: Label status updated.
 */
stickyNoteLabelRoutes.put(
    "/status/:id",
    validateContentType("application/json"),
    getStickyNoteLabelValidation,
    stickyNoteLabelController.updateStickyNoteLabelStatus,
);

/**
 * @openapi
 * /api/v1/stickynoteslabels/delete/{id}:
 *   delete:
 *     summary: Soft delete sticky note label
 *     tags:
 *       - Sticky Note Labels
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
 *         description: Label deleted.
 */
stickyNoteLabelRoutes.delete(
    "/delete/:id",
    getStickyNoteLabelValidation,
    stickyNoteLabelController.deleteStickyNoteLabel,
);

/**
 * @openapi
 * /api/v1/stickynoteslabels/restore/{id}:
 *   put:
 *     summary: Restore deleted sticky note label
 *     tags:
 *       - Sticky Note Labels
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
 *         description: Label restored.
 */
stickyNoteLabelRoutes.put(
    "/restore/:id",
    getStickyNoteLabelValidation,
    stickyNoteLabelController.restoreStickyNoteLabel,
);

export default stickyNoteLabelRoutes;
