import { Router } from "express";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { StickyNoteColumnController } from "../controllers/stickyNoteColumn.controller.js";
import { createStickyNoteColumnValidation } from "../validations/createStickyNoteColumn.validation.js";
import { getStickyNoteColumnValidation } from "../validations/getStickyNoteColumn.validation.js";
import { getStickyNoteColumnsValidation } from "../validations/getStickyNoteColumns.validation.js";
import { updateStickyNoteColumnValidation } from "../validations/updateStickyNoteColumn.validation.js";
import { reorderStickyNoteColumnsValidation } from "../validations/reorderStickyNoteColumns.validation.js";
import { reorderStickyNoteColumnValidation } from "../validations/reorderStickyNoteColumn.validation.js";

const stickyNoteColumnRoutes = Router();
const stickyNoteColumnController = new StickyNoteColumnController();

const stickyNoteColumnPermission = (
    action: PermissionAction | PermissionAction[],
    resource?: "column",
    allowTrashedWorkspace = false,
    allowInactiveWorkspace = false,
) =>
    requirePermission({
        module: PermissionModule.NOTES,
        action,
        resource,
        allowTrashedWorkspace,
        allowInactiveWorkspace,
    });

stickyNoteColumnRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/stickynotescolumns/create:
 *   post:
 *     summary: Create a sticky note column
 *     tags:
 *       - Sticky Note Columns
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
 *               - name
 *             properties:
 *               workspaceId:
 *                 type: string
 *               workspaceFolderId:
 *                 type: string
 *               name:
 *                 type: string
 *                 example: In Progress
 *               color:
 *                 type: string
 *                 example: "#F59E0B"
 *     responses:
 *       201:
 *         description: Column created successfully.
 */
stickyNoteColumnRoutes.post(
    "/create",
    validateContentType("application/json"),
    createStickyNoteColumnValidation,
    stickyNoteColumnPermission(PermissionAction.CREATE),
    stickyNoteColumnController.createStickyNoteColumn,
);

/**
 * @openapi
 * /api/v1/stickynotescolumns/get/{id}:
 *   get:
 *     summary: Get sticky note column by ID
 *     tags:
 *       - Sticky Note Columns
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
 *         description: Column details retrieved.
 *       404:
 *         description: Column not found.
 */
stickyNoteColumnRoutes.get(
    "/get/:id",
    getStickyNoteColumnValidation,
    stickyNoteColumnPermission(PermissionAction.READ, "column"),
    stickyNoteColumnController.getStickyNoteColumnById,
);

/**
 * @openapi
 * /api/v1/stickynotescolumns/getall:
 *   post:
 *     summary: List columns with workspace/folder filters
 *     tags:
 *       - Sticky Note Columns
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
 *     responses:
 *       200:
 *         description: Columns retrieved.
 */
stickyNoteColumnRoutes.post(
    "/getall",
    validateContentType("application/json"),
    getStickyNoteColumnsValidation,
    stickyNoteColumnPermission(PermissionAction.READ),
    stickyNoteColumnController.getStickyNoteColumns,
);

/**
 * @openapi
 * /api/v1/stickynotescolumns/update/{id}:
 *   put:
 *     summary: Update column name or color
 *     tags:
 *       - Sticky Note Columns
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
 *         description: Column updated.
 */
stickyNoteColumnRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateStickyNoteColumnValidation,
    stickyNoteColumnPermission(PermissionAction.UPDATE, "column"),
    stickyNoteColumnController.updateStickyNoteColumn,
);

/**
 * @openapi
 * /api/v1/stickynotescolumns/reorder:
 *   put:
 *     summary: Reorder multiple columns
 *     tags:
 *       - Sticky Note Columns
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               columns:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     order:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Columns reordered.
 */
stickyNoteColumnRoutes.put(
    "/reorder",
    validateContentType("application/json"),
    reorderStickyNoteColumnsValidation,
    stickyNoteColumnPermission(PermissionAction.UPDATE),
    stickyNoteColumnController.reorderStickyNoteColumns,
);

stickyNoteColumnRoutes.put(
    "/reorder/:id",
    validateContentType("application/json"),
    reorderStickyNoteColumnValidation,
    stickyNoteColumnPermission(PermissionAction.UPDATE, "column"),
    stickyNoteColumnController.reorderStickyNoteColumn,
);

/**
 * @openapi
 * /api/v1/stickynotescolumns/delete/{id}:
 *   delete:
 *     summary: Delete sticky note column
 *     tags:
 *       - Sticky Note Columns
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
 *         description: Column deleted.
 */
stickyNoteColumnRoutes.delete(
    "/delete/:id",
    getStickyNoteColumnValidation,
    stickyNoteColumnPermission(PermissionAction.DELETE, "column"),
    stickyNoteColumnController.deleteStickyNoteColumn,
);

export default stickyNoteColumnRoutes;
