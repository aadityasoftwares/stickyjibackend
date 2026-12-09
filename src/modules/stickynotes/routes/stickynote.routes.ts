import { Router } from "express";
import stickyNoteAttachmentRoutes from "../../stickynoteattachment/routes/stickyNoteAttachment.routes.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { createStickyNoteValidation } from "../validations/createStickyNote.validation.js";
import { getStickyNoteValidation } from "../validations/getStickyNote.validation.js";
import { updateStickyNoteValidation } from "../validations/updateStickyNote.validation.js";
import { getStickyNotesValidation } from "../validations/getStickyNotes.validation.js";
import { updateStickyNoteStatusValidation } from "../validations/updateStickyNoteStatus.validation.js";
import { reorderStickyNoteValidation } from "../validations/reorderStickyNote.validation.js";
import { StickyNoteAssigneeController } from "../../stickynotesassignees/controllers/stickyNoteAssignee.controller.js";
import { syncStickyNoteAssigneesValidation } from "../../stickynotesassignees/validations/syncStickyNoteAssignees.validation.js";
import { StickyNoteController } from "../controllers/stickynote.controller.js";
import {
    getOverdueStickyNotesValidation,
    bringOverdueStickyNotesToTodayValidation,
} from "../validations/overdueStickyNotes.validation.js";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";

const stickyNoteRoutes = Router();
const stickyNoteController = new StickyNoteController();
const stickyNoteAssigneeController = new StickyNoteAssigneeController();

stickyNoteRoutes.use(authMiddleware);
stickyNoteRoutes.use("/:noteId/attachments", stickyNoteAttachmentRoutes);

/**
 * @openapi
 * /api/v1/stickynotes/overdue:
 *   get:
 *     summary: Get overdue sticky notes
 *     tags:
 *       - Sticky Notes
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: workspaceId
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Overdue sticky notes retrieved.
 *   post:
 *     summary: Query overdue sticky notes with payload filters
 *     tags:
 *       - Sticky Notes
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               workspaceId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Overdue sticky notes retrieved.
 */
stickyNoteRoutes.post(
    "/overdue",
    validateContentType("application/json"),
    getOverdueStickyNotesValidation,
    stickyNoteController.getOverdueStickyNotes,
);
stickyNoteRoutes.get("/overdue", getOverdueStickyNotesValidation, stickyNoteController.getOverdueStickyNotes);

/**
 * @openapi
 * /api/v1/stickynotes/overdue/bringtoday:
 *   put:
 *     summary: Reschedule overdue sticky notes to today
 *     tags:
 *       - Sticky Notes
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               noteIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Overdue notes updated to today.
 */
stickyNoteRoutes.put(
    "/overdue/bringtoday",
    validateContentType("application/json"),
    bringOverdueStickyNotesToTodayValidation,
    stickyNoteController.bringOverdueStickyNotesToToday,
);
stickyNoteRoutes.put(
    "/overdue/bring-today",
    validateContentType("application/json"),
    bringOverdueStickyNotesToTodayValidation,
    stickyNoteController.bringOverdueStickyNotesToToday,
);

/**
 * @openapi
 * /api/v1/stickynotes/create:
 *   post:
 *     summary: Create a sticky note
 *     tags:
 *       - Sticky Notes
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - workspaceId
 *               - columnId
 *               - title
 *             properties:
 *               workspaceId:
 *                 type: string
 *                 example: 66f111111111111111111111
 *               workspaceFolderId:
 *                 type: string
 *                 example: 66f222222222222222222222
 *               columnId:
 *                 type: string
 *                 example: 66f333333333333333333333
 *               title:
 *                 type: string
 *                 example: Q4 Roadmap Planning
 *               content:
 *                 type: string
 *                 example: Finalize OKRs, deliverables, and architecture roadmap.
 *               color:
 *                 type: string
 *                 enum: [YELLOW, BLUE, GREEN, PINK, PURPLE, ORANGE, WHITE]
 *                 default: YELLOW
 *               priority:
 *                 type: string
 *                 enum: [NONE, LOW, MEDIUM, HIGH, URGENT]
 *                 default: NONE
 *               dueDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Sticky note created successfully.
 */
stickyNoteRoutes.post(
    "/create",
    validateContentType("application/json"),
    createStickyNoteValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.CREATE,
    }),
    stickyNoteController.createStickyNote,
);

/**
 * @openapi
 * /api/v1/stickynotes/get/{id}:
 *   get:
 *     summary: Get sticky note details by ID
 *     tags:
 *       - Sticky Notes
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
 *         description: Sticky note retrieved.
 *       404:
 *         description: Note not found.
 */
stickyNoteRoutes.get(
    "/get/:id",
    getStickyNoteValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.READ,
        resource: "note",
    }),
    stickyNoteController.getStickyNoteById,
);

/**
 * @openapi
 * /api/v1/stickynotes/getall:
 *   get:
 *     summary: List sticky notes (GET)
 *     tags:
 *       - Sticky Notes
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: workspaceId
 *         in: query
 *         schema:
 *           type: string
 *       - name: columnId
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sticky notes retrieved.
 *   post:
 *     summary: List sticky notes with filter options (POST)
 *     tags:
 *       - Sticky Notes
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               workspaceId:
 *                 type: string
 *               workspaceFolderId:
 *                 type: string
 *               columnId:
 *                 type: string
 *               search:
 *                 type: string
 *     responses:
 *       200:
 *         description: Sticky notes retrieved.
 */
stickyNoteRoutes.post(
    "/getall",
    validateContentType("application/json"),
    getStickyNotesValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.READ,
    }),
    stickyNoteController.getStickyNotes,
);
stickyNoteRoutes.get(
    "/getall",
    getStickyNotesValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.READ,
    }),
    stickyNoteController.getStickyNotes,
);

/**
 * @openapi
 * /api/v1/stickynotes/update/{id}:
 *   put:
 *     summary: Update sticky note content, priority, or color
 *     tags:
 *       - Sticky Notes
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
 *               content:
 *                 type: string
 *               color:
 *                 type: string
 *                 enum: [YELLOW, BLUE, GREEN, PINK, PURPLE, ORANGE, WHITE]
 *               priority:
 *                 type: string
 *                 enum: [NONE, LOW, MEDIUM, HIGH, URGENT]
 *               noteDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Sticky note updated successfully.
 */
stickyNoteRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateStickyNoteValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.UPDATE,
        resource: "note",
    }),
    stickyNoteController.updateStickyNote,
);

/**
 * @openapi
 * /api/v1/stickynotes/status/{id}:
 *   put:
 *     summary: Update sticky note status (ARCHIVED / ACTIVE)
 *     tags:
 *       - Sticky Notes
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
 *                 enum: [ACTIVE, ARCHIVED, COMPLETED]
 *     responses:
 *       200:
 *         description: Status updated.
 */
stickyNoteRoutes.put(
    "/status/:id",
    validateContentType("application/json"),
    updateStickyNoteStatusValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.UPDATE,
        resource: "note",
    }),
    stickyNoteController.updateStickyNoteStatus,
);

/**
 * @openapi
 * /api/v1/stickynotes/reorder/{id}:
 *   put:
 *     summary: Reorder or move sticky note across columns
 *     tags:
 *       - Sticky Notes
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
 *               columnId:
 *                 type: string
 *               rank:
 *                 type: string
 *     responses:
 *       200:
 *         description: Note position updated.
 */
stickyNoteRoutes.put(
    "/reorder/:id",
    validateContentType("application/json"),
    reorderStickyNoteValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: [PermissionAction.UPDATE, PermissionAction.MOVE],
        resource: "note",
    }),
    stickyNoteController.reorderStickyNote,
);

/**
 * @openapi
 * /api/v1/stickynotes/trash/{id}:
 *   put:
 *     summary: Move sticky note to trash
 *     tags:
 *       - Sticky Notes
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
 *         description: Note moved to trash.
 */
stickyNoteRoutes.put(
    "/trash/:id",
    getStickyNoteValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: [PermissionAction.DELETE, PermissionAction.ARCHIVE],
        resource: "note",
    }),
    stickyNoteController.deleteStickyNote,
);

/**
 * @openapi
 * /api/v1/stickynotes/delete/{id}:
 *   delete:
 *     summary: Soft delete sticky note
 *     tags:
 *       - Sticky Notes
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
 *         description: Note soft deleted.
 */
stickyNoteRoutes.delete(
    "/delete/:id",
    getStickyNoteValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.DELETE,
        resource: "note",
    }),
    stickyNoteController.deleteStickyNote,
);

/**
 * @openapi
 * /api/v1/stickynotes/restore/{id}:
 *   put:
 *     summary: Restore sticky note from trash
 *     tags:
 *       - Sticky Notes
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
 *         description: Note restored.
 */
stickyNoteRoutes.put(
    "/restore/:id",
    getStickyNoteValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.UPDATE,
        resource: "note",
    }),
    stickyNoteController.restoreStickyNote,
);

/**
 * @openapi
 * /api/v1/stickynotes/permanent/{id}:
 *   delete:
 *     summary: Permanently delete sticky note
 *     tags:
 *       - Sticky Notes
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
 *         description: Note permanently removed.
 */
stickyNoteRoutes.delete(
    "/permanent/:id",
    getStickyNoteValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.DELETE,
        resource: "note",
    }),
    stickyNoteController.permanentlyDeleteStickyNote,
);

/**
 * @openapi
 * /api/v1/stickynotes/{stickyNoteId}/assignees:
 *   get:
 *     summary: Get members assigned to sticky note
 *     tags:
 *       - Sticky Notes
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: stickyNoteId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Assignees list retrieved.
 *   put:
 *     summary: Sync assignees assigned to sticky note
 *     tags:
 *       - Sticky Notes
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: stickyNoteId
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
 *               - userIds
 *             properties:
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Assignees synchronized.
 */
stickyNoteRoutes.get(
    "/:stickyNoteId/assignees",
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.READ,
        resource: "note",
    }),
    stickyNoteAssigneeController.getAssigneesByStickyNoteId,
);
stickyNoteRoutes.put(
    "/:stickyNoteId/assignees",
    validateContentType("application/json"),
    syncStickyNoteAssigneesValidation,
    requirePermission({
        module: PermissionModule.NOTES,
        action: PermissionAction.UPDATE,
        resource: "note",
    }),
    stickyNoteAssigneeController.syncStickyNoteAssignees,
);

export default stickyNoteRoutes;
