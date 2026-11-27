import { Router } from "express";

import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { StickyNoteAssigneeController } from "../controllers/stickyNoteAssignee.controller.js";
import { createStickyNoteAssigneeValidation } from "../validations/createStickyNoteAssignee.validation.js";
import { getStickyNoteAssigneeValidation } from "../validations/getStickyNoteAssignee.validation.js";
import { getStickyNoteAssigneesValidation } from "../validations/getStickyNoteAssignees.validation.js";
import { syncStickyNoteAssigneesValidation } from "../validations/syncStickyNoteAssignees.validation.js";

const stickyNoteAssigneeRoutes = Router();
const stickyNoteAssigneeController = new StickyNoteAssigneeController();

stickyNoteAssigneeRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/stickynotesassignees/create:
 *   post:
 *     summary: Assign a user to a sticky note
 *     tags:
 *       - Sticky Note Assignees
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
 *               - userId
 *             properties:
 *               stickyNoteId:
 *                 type: string
 *                 example: "66e2c39d784a91a9b4d1b821"
 *               userId:
 *                 type: string
 *                 example: "66e2c39d784a91a9b4d1b822"
 *     responses:
 *       201:
 *         description: User assigned to sticky note.
 *       400:
 *         $ref: '#/components/schemas/ValidationErrorResponse'
 */
stickyNoteAssigneeRoutes.post(
    "/create",
    validateContentType("application/json"),
    createStickyNoteAssigneeValidation,
    stickyNoteAssigneeController.createStickyNoteAssignee,
);

/**
 * @openapi
 * /api/v1/stickynotesassignees/sticky-note/{stickyNoteId}:
 *   get:
 *     summary: Get assignees for a sticky note
 *     tags:
 *       - Sticky Note Assignees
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
 *         description: List of assignees.
 */
stickyNoteAssigneeRoutes.get(
    "/sticky-note/:stickyNoteId",
    stickyNoteAssigneeController.getAssigneesByStickyNoteId,
);

stickyNoteAssigneeRoutes.get("/note/:stickyNoteId", stickyNoteAssigneeController.getAssigneesByStickyNoteId);

/**
 * @openapi
 * /api/v1/stickynotesassignees/getall:
 *   get:
 *     summary: List all sticky note assignments
 *     tags:
 *       - Sticky Note Assignees
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: stickyNoteId
 *         in: query
 *         schema:
 *           type: string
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
 *   post:
 *     summary: Search sticky note assignments
 *     tags:
 *       - Sticky Note Assignees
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
 *               page:
 *                 type: integer
 *               limit:
 *                 type: integer
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedResponse'
 */
stickyNoteAssigneeRoutes.get(
    "/getall",
    getStickyNoteAssigneesValidation,
    stickyNoteAssigneeController.getStickyNoteAssignees,
);

stickyNoteAssigneeRoutes.post(
    "/getall",
    validateContentType("application/json"),
    getStickyNoteAssigneesValidation,
    stickyNoteAssigneeController.getStickyNoteAssignees,
);

/**
 * @openapi
 * /api/v1/stickynotesassignees/get/{id}:
 *   get:
 *     summary: Get assignee record by ID
 *     tags:
 *       - Sticky Note Assignees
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
 *         description: Assignee record retrieved.
 */
stickyNoteAssigneeRoutes.get(
    "/get/:id",
    getStickyNoteAssigneeValidation,
    stickyNoteAssigneeController.getStickyNoteAssigneeById,
);

/**
 * @openapi
 * /api/v1/stickynotesassignees/sync/{id}:
 *   put:
 *     summary: Sync assignees for a sticky note
 *     tags:
 *       - Sticky Note Assignees
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Sticky Note ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - assigneeIds
 *             properties:
 *               assigneeIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Assignees synchronized.
 */
stickyNoteAssigneeRoutes.put(
    "/sync/:id",
    validateContentType("application/json"),
    syncStickyNoteAssigneesValidation,
    stickyNoteAssigneeController.syncStickyNoteAssignees,
);

/**
 * @openapi
 * /api/v1/stickynotesassignees/delete/{id}:
 *   delete:
 *     summary: Remove an assignee from a sticky note
 *     tags:
 *       - Sticky Note Assignees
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
 *         description: Assignee removed.
 */
stickyNoteAssigneeRoutes.delete(
    "/delete/:id",
    getStickyNoteAssigneeValidation,
    stickyNoteAssigneeController.removeStickyNoteAssignee,
);

/**
 * @openapi
 * /api/v1/stickynotesassignees/restore/{id}:
 *   put:
 *     summary: Restore an assignee
 *     tags:
 *       - Sticky Note Assignees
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
 *         description: Assignee restored.
 */
stickyNoteAssigneeRoutes.put(
    "/restore/:id",
    getStickyNoteAssigneeValidation,
    stickyNoteAssigneeController.restoreStickyNoteAssignee,
);

export default stickyNoteAssigneeRoutes;
