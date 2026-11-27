import { Router } from "express";
import { StickyNoteChecklistController } from "../controllers/stickyNoteChecklist.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { createStickyNoteChecklistValidation } from "../validations/createStickyNoteChecklist.validation.js";
import { getStickyNoteChecklistValidation } from "../validations/getStickyNoteChecklist.validation.js";
import { updateStickyNoteChecklistValidation } from "../validations/updateStickyNoteChecklist.validation.js";
import { updateStickyNoteChecklistStatusValidation } from "../validations/updateStickyNoteChecklistStatus.validation.js";
import { getStickyNoteChecklistsValidation } from "../validations/getStickyNoteChecklists.validation.js";

const stickyNoteChecklistRoutes = Router();
const stickyNoteChecklistController = new StickyNoteChecklistController();

stickyNoteChecklistRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/create:
 *   post:
 *     summary: Create a checklist on a sticky note
 *     tags:
 *       - Sticky Note Checklists
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - stickyNoteId
 *               - title
 *             properties:
 *               stickyNoteId:
 *                 type: string
 *               title:
 *                 type: string
 *                 example: Action Items
 *     responses:
 *       201:
 *         description: Checklist created successfully.
 */
stickyNoteChecklistRoutes.post(
    "/create",
    validateContentType("application/json"),
    createStickyNoteChecklistValidation,
    stickyNoteChecklistController.createStickyNoteChecklist,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/get:
 *   get:
 *     summary: Get checklist by query id
 *     tags:
 *       - Sticky Note Checklists
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Checklist retrieved.
 */
stickyNoteChecklistRoutes.get(
    "/get",
    getStickyNoteChecklistValidation,
    stickyNoteChecklistController.getStickyNoteChecklistById,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/get/{id}:
 *   get:
 *     summary: Get checklist by path ID
 *     tags:
 *       - Sticky Note Checklists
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
 *         description: Checklist retrieved.
 */
stickyNoteChecklistRoutes.get(
    "/get/:id",
    getStickyNoteChecklistValidation,
    stickyNoteChecklistController.getStickyNoteChecklistById,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/getall:
 *   post:
 *     summary: List checklists for note (POST)
 *     tags:
 *       - Sticky Note Checklists
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               stickyNoteId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Checklists list retrieved.
 *   get:
 *     summary: List checklists for note (GET)
 *     tags:
 *       - Sticky Note Checklists
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: stickyNoteId
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Checklists list retrieved.
 */
stickyNoteChecklistRoutes.post(
    ["/", "/getall"],
    validateContentType("application/json"),
    getStickyNoteChecklistsValidation,
    stickyNoteChecklistController.getStickyNoteChecklists,
);

stickyNoteChecklistRoutes.get(
    ["/", "/getall"],
    getStickyNoteChecklistsValidation,
    stickyNoteChecklistController.getStickyNoteChecklists,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/update/{id}:
 *   put:
 *     summary: Update checklist title
 *     tags:
 *       - Sticky Note Checklists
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
 *               title:
 *                 type: string
 *     responses:
 *       200:
 *         description: Checklist updated.
 */
stickyNoteChecklistRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateStickyNoteChecklistValidation,
    stickyNoteChecklistController.updateStickyNoteChecklist,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/status/{id}:
 *   put:
 *     summary: Update checklist status
 *     tags:
 *       - Sticky Note Checklists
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
 *         description: Status updated.
 */
stickyNoteChecklistRoutes.put(
    "/status/:id",
    validateContentType("application/json"),
    updateStickyNoteChecklistStatusValidation,
    stickyNoteChecklistController.updateStickyNoteChecklistStatus,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/trash/{id}:
 *   put:
 *     summary: Move checklist to trash
 *     tags:
 *       - Sticky Note Checklists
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
 *         description: Checklist moved to trash.
 */
stickyNoteChecklistRoutes.put(
    "/trash/:id",
    getStickyNoteChecklistValidation,
    stickyNoteChecklistController.deleteStickyNoteChecklist,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/delete/{id}:
 *   delete:
 *     summary: Soft delete checklist
 *     tags:
 *       - Sticky Note Checklists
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
 *         description: Checklist deleted.
 */
stickyNoteChecklistRoutes.delete(
    "/delete/:id",
    getStickyNoteChecklistValidation,
    stickyNoteChecklistController.deleteStickyNoteChecklist,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklist/restore/{id}:
 *   put:
 *     summary: Restore deleted checklist
 *     tags:
 *       - Sticky Note Checklists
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
 *         description: Checklist restored.
 */
stickyNoteChecklistRoutes.put(
    "/restore/:id",
    getStickyNoteChecklistValidation,
    stickyNoteChecklistController.restoreStickyNoteChecklist,
);

export default stickyNoteChecklistRoutes;
