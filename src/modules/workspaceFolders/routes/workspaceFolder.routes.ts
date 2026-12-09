import { Router } from "express";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { WorkspaceFolderController } from "../controllers/workspaceFolder.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { createWorkspaceFolderValidation } from "../validations/createWorkspaceFolder.validation.js";
import { getWorkspaceFolderValidation } from "../validations/getWorkspaceFolder.validation.js";
import { getAllWorkspaceFoldersValidation } from "../validations/getAllWorkspaceFolders.validation.js";
import { getWorkspaceFoldersValidation } from "../validations/getWorkspaceFolders.validation.js";
import { updateWorkspaceFolderValidation } from "../validations/updateWorkspaceFolder.validation.js";
import { updateWorkspaceFolderStatusValidation } from "../validations/updateWorkspaceFolderStatus.validation.js";

const workspaceFolderRoutes = Router();
const workspaceFolderController = new WorkspaceFolderController();
const folderPermission = (action: PermissionAction, resource?: "folder") =>
    requirePermission({
        module: PermissionModule.FOLDERS,
        action,
        resource,
    });

workspaceFolderRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/workspacefolders/create:
 *   post:
 *     summary: Create a folder within a workspace
 *     tags:
 *       - Workspace Folders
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
 *                 example: 66f111111111111111111111
 *               name:
 *                 type: string
 *                 example: Sprints
 *               description:
 *                 type: string
 *                 example: Sprint planning notes
 *               color:
 *                 type: string
 *                 example: "#10B981"
 *     responses:
 *       201:
 *         description: Folder created successfully.
 */
workspaceFolderRoutes.post(
    "/create",
    validateContentType("application/json"),
    createWorkspaceFolderValidation,
    folderPermission(PermissionAction.CREATE),
    workspaceFolderController.createWorkspaceFolder,
);

/**
 * @openapi
 * /api/v1/workspacefolders/get/{id}:
 *   get:
 *     summary: Get workspace folder by ID
 *     tags:
 *       - Workspace Folders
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
 *         description: Folder details retrieved.
 *       404:
 *         description: Folder not found.
 */
workspaceFolderRoutes.get(
    "/get/:id",
    getWorkspaceFolderValidation,
    folderPermission(PermissionAction.READ, "folder"),
    workspaceFolderController.getWorkspaceFolderById,
);

/**
 * @openapi
 * /api/v1/workspacefolders/getall:
 *   post:
 *     summary: Query workspace folders with filters (POST)
 *     tags:
 *       - Workspace Folders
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
 *               search:
 *                 type: string
 *     responses:
 *       200:
 *         description: Folders retrieved.
 *   get:
 *     summary: List all accessible workspace folders (GET)
 *     tags:
 *       - Workspace Folders
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Folders list retrieved.
 */
workspaceFolderRoutes.post(
    "/getall",
    validateContentType("application/json"),
    getAllWorkspaceFoldersValidation,
    folderPermission(PermissionAction.READ),
    workspaceFolderController.getWorkspaceFolders,
);

/**
 * @openapi
 * /api/v1/workspacefolders/my:
 *   get:
 *     summary: Get folders created by authenticated user
 *     tags:
 *       - Workspace Folders
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User folders retrieved.
 */
workspaceFolderRoutes.get(
    "/my",
    getWorkspaceFoldersValidation,
    folderPermission(PermissionAction.READ),
    workspaceFolderController.getMyWorkspaceFolders,
);

/**
 * @openapi
 * /api/v1/workspacefolders/workspace/{workspaceId}:
 *   get:
 *     summary: Get all folders for a specific workspace
 *     tags:
 *       - Workspace Folders
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: workspaceId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Workspace folders retrieved.
 */
workspaceFolderRoutes.get(
    "/workspace/:workspaceId",
    getWorkspaceFoldersValidation,
    folderPermission(PermissionAction.READ),
    workspaceFolderController.getWorkspaceFoldersByWorkspace,
);

/**
 * @openapi
 * /api/v1/workspacefolders/update/{id}:
 *   put:
 *     summary: Update workspace folder
 *     tags:
 *       - Workspace Folders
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
 *               description:
 *                 type: string
 *               color:
 *                 type: string
 *     responses:
 *       200:
 *         description: Folder updated.
 */
workspaceFolderRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateWorkspaceFolderValidation,
    folderPermission(PermissionAction.UPDATE, "folder"),
    workspaceFolderController.updateWorkspaceFolder,
);

/**
 * @openapi
 * /api/v1/workspacefolders/status/{id}:
 *   put:
 *     summary: Update folder status
 *     tags:
 *       - Workspace Folders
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
 *                 enum: [ACTIVE, INACTIVE, ARCHIVED]
 *     responses:
 *       200:
 *         description: Folder status updated.
 */
workspaceFolderRoutes.put(
    "/status/:id",
    validateContentType("application/json"),
    updateWorkspaceFolderStatusValidation,
    folderPermission(PermissionAction.UPDATE, "folder"),
    workspaceFolderController.updateWorkspaceFolderStatus,
);

/**
 * @openapi
 * /api/v1/workspacefolders/delete/{id}:
 *   delete:
 *     summary: Soft delete folder
 *     tags:
 *       - Workspace Folders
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
 *         description: Folder deleted.
 */
workspaceFolderRoutes.delete(
    "/delete/:id",
    getWorkspaceFolderValidation,
    folderPermission(PermissionAction.DELETE, "folder"),
    workspaceFolderController.deleteWorkspaceFolder,
);

/**
 * @openapi
 * /api/v1/workspacefolders/restore/{id}:
 *   put:
 *     summary: Restore deleted folder
 *     tags:
 *       - Workspace Folders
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
 *         description: Folder restored.
 */
workspaceFolderRoutes.put(
    "/restore/:id",
    getWorkspaceFolderValidation,
    folderPermission(PermissionAction.UPDATE, "folder"),
    workspaceFolderController.restoreWorkspaceFolder,
);

workspaceFolderRoutes.get(
    ["/", "/getall"],
    getAllWorkspaceFoldersValidation,
    folderPermission(PermissionAction.READ),
    workspaceFolderController.getWorkspaceFolders,
);

/**
 * @openapi
 * /api/v1/workspacefolders/trash/{id}:
 *   put:
 *     summary: Move folder to trash
 *     tags:
 *       - Workspace Folders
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
 *         description: Folder moved to trash.
 */
workspaceFolderRoutes.put(
    "/trash/:id",
    getWorkspaceFolderValidation,
    folderPermission(PermissionAction.DELETE, "folder"),
    workspaceFolderController.deleteWorkspaceFolder,
);

/**
 * @openapi
 * /api/v1/workspacefolders/permanent/{id}:
 *   delete:
 *     summary: Permanently delete folder
 *     tags:
 *       - Workspace Folders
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
 *         description: Folder permanently deleted.
 */
workspaceFolderRoutes.delete(
    "/permanent/:id",
    getWorkspaceFolderValidation,
    folderPermission(PermissionAction.DELETE, "folder"),
    workspaceFolderController.permanentlyDeleteWorkspaceFolder,
);

export default workspaceFolderRoutes;
