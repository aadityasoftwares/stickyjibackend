import { Router } from "express";

import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";

import { validateContentType } from "../../../utils/validations/validateContentType.js";

import { StickyNoteChecklistItemController } from "../controllers/stickyNoteChecklistItem.controller.js";

import { createStickyNoteChecklistItemValidation } from "../validations/createStickyNoteChecklistItem.validation.js";

import { getStickyNoteChecklistItemValidation } from "../validations/getStickyNoteChecklistItem.validation.js";

import { updateStickyNoteChecklistItemValidation } from "../validations/updateStickyNoteChecklistItem.validation.js";

import { updateStickyNoteChecklistItemStatusValidation } from "../validations/updateStickyNoteChecklistItemStatus.validation.js";
import { getStickyNoteChecklistItemsValidation } from "../validations/getStickyNoteChecklistItems.validation.js";
import { updateStickyNoteChecklistItemCompletionValidation } from "../validations/updateStickyNoteChecklistItemCompletion.validation.js";

const stickyNoteChecklistItemRoutes = Router();

const stickyNoteChecklistItemController = new StickyNoteChecklistItemController();

stickyNoteChecklistItemRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/create:
 *   post:
 *     summary: Create a sticky note checklist item
 *     tags:
 *       - Sticky Note Checklist Items
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - checklistId
 *               - title
 *             properties:
 *               checklistId:
 *                 type: string
 *                 example: "66e2c39d784a91a9b4d1b821"
 *               title:
 *                 type: string
 *                 example: "Review client contract terms"
 *               position:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Checklist item created successfully.
 *       400:
 *         $ref: '#/components/schemas/ValidationErrorResponse'
 */
stickyNoteChecklistItemRoutes.post(
    "/create",
    validateContentType("application/json"),
    createStickyNoteChecklistItemValidation,
    stickyNoteChecklistItemController.createStickyNoteChecklistItem,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/get/{id}:
 *   get:
 *     summary: Get checklist item by ID
 *     tags:
 *       - Sticky Note Checklist Items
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
 *         description: Checklist item retrieved successfully.
 *       404:
 *         description: Checklist item not found.
 */
stickyNoteChecklistItemRoutes.get(
    "/get",
    getStickyNoteChecklistItemValidation,
    stickyNoteChecklistItemController.getStickyNoteChecklistItemById,
);

stickyNoteChecklistItemRoutes.get(
    "/get/:id",
    getStickyNoteChecklistItemValidation,
    stickyNoteChecklistItemController.getStickyNoteChecklistItemById,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/getall:
 *   get:
 *     summary: List all checklist items (query params)
 *     tags:
 *       - Sticky Note Checklist Items
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: checklistId
 *         in: query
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
 *         $ref: '#/components/schemas/PaginatedResponse'
 *   post:
 *     summary: Search/filter checklist items (POST body)
 *     tags:
 *       - Sticky Note Checklist Items
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               checklistId:
 *                 type: string
 *               page:
 *                 type: integer
 *               limit:
 *                 type: integer
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedResponse'
 */
stickyNoteChecklistItemRoutes.post(
    ["/", "/getall"],
    validateContentType("application/json"),
    getStickyNoteChecklistItemsValidation,
    stickyNoteChecklistItemController.getStickyNoteChecklistItems,
);

stickyNoteChecklistItemRoutes.get(
    ["/", "/getall"],
    getStickyNoteChecklistItemsValidation,
    stickyNoteChecklistItemController.getStickyNoteChecklistItems,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/update/{id}:
 *   put:
 *     summary: Update a checklist item
 *     tags:
 *       - Sticky Note Checklist Items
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
 *               position:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Checklist item updated successfully.
 */
stickyNoteChecklistItemRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateStickyNoteChecklistItemValidation,
    stickyNoteChecklistItemController.updateStickyNoteChecklistItem,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/status/{id}:
 *   put:
 *     summary: Update checklist item status
 *     tags:
 *       - Sticky Note Checklist Items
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
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *     responses:
 *       200:
 *         description: Status updated successfully.
 */
stickyNoteChecklistItemRoutes.put(
    "/status/:id",
    validateContentType("application/json"),
    updateStickyNoteChecklistItemStatusValidation,
    stickyNoteChecklistItemController.updateStickyNoteChecklistItemStatus,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/completion/{id}:
 *   put:
 *     summary: Toggle checklist item completion
 *     tags:
 *       - Sticky Note Checklist Items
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
 *               - isCompleted
 *             properties:
 *               isCompleted:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Completion state updated.
 */
stickyNoteChecklistItemRoutes.put(
    "/completion/:id",
    validateContentType("application/json"),
    updateStickyNoteChecklistItemCompletionValidation,
    stickyNoteChecklistItemController.updateStickyNoteChecklistItemCompletion,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/trash/{id}:
 *   put:
 *     summary: Move checklist item to trash
 *     tags:
 *       - Sticky Note Checklist Items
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
 *         description: Item moved to trash.
 */
stickyNoteChecklistItemRoutes.put(
    "/trash/:id",
    getStickyNoteChecklistItemValidation,
    stickyNoteChecklistItemController.deleteStickyNoteChecklistItem,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/delete/{id}:
 *   delete:
 *     summary: Permanently delete checklist item
 *     tags:
 *       - Sticky Note Checklist Items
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
 *         description: Item deleted permanently.
 */
stickyNoteChecklistItemRoutes.delete(
    "/delete/:id",
    getStickyNoteChecklistItemValidation,
    stickyNoteChecklistItemController.deleteStickyNoteChecklistItem,
);

/**
 * @openapi
 * /api/v1/stickynoteschecklistitems/restore/{id}:
 *   put:
 *     summary: Restore checklist item from trash
 *     tags:
 *       - Sticky Note Checklist Items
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
 *         description: Item restored.
 */
stickyNoteChecklistItemRoutes.put(
    "/restore/:id",
    getStickyNoteChecklistItemValidation,
    stickyNoteChecklistItemController.restoreStickyNoteChecklistItem,
);

export default stickyNoteChecklistItemRoutes;
