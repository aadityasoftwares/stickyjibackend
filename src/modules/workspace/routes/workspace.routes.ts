import { Router } from "express";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { WorkspaceController } from "../controllers/workspace.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { createWorkspaceValidation } from "../validations/createWorkspace.validation.js";
import { getWorkspaceValidation } from "../validations/getWorkspace.validation.js";
import { getWorkspacesValidation } from "../validations/getWorkspaces.validation.js";
import { updateWorkspaceValidation } from "../validations/updateWorkspace.validation.js";
import { updateWorkspaceStatusValidation } from "../validations/updateWorkspaceStatus.validation.js";
import { getAllWorkspacesValidation } from "../validations/getAllWorkspaces.validation.js";
import { getWorkspaceDropdownValidation } from "../validations/getWorkspaceDropdown.validation.js";
import { initialSetupValidation } from "../../onboarding/validations/initialSetup.schema.js";

const workspaceRoutes = Router();
const workspaceController = new WorkspaceController();
const workspacePermission = (
    action: PermissionAction | PermissionAction[],
    allowTrashedWorkspace = false,
    allowInactiveWorkspace = false,
) =>
    requirePermission({
        module: PermissionModule.WORKSPACE,
        action,
        resource: "workspace",
        allowTrashedWorkspace,
        allowInactiveWorkspace,
    });

workspaceRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/workspaces/status:
 *   get:
 *     summary: Get onboarding and setup readiness status
 *     tags:
 *       - Workspaces
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Onboarding status retrieved successfully.
 */
workspaceRoutes.get("/status", workspaceController.getOnboardingStatus);

/**
 * @openapi
 * /api/v1/workspaces/initialize:
 *   post:
 *     summary: Bootstrap initial workspace and folder setup
 *     tags:
 *       - Workspaces
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - workspaceName
 *             properties:
 *               workspaceName:
 *                 type: string
 *                 example: My First Workspace
 *               folderName:
 *                 type: string
 *                 example: General Notes
 *     responses:
 *       201:
 *         description: Workspace initialized successfully.
 */
workspaceRoutes.post(
    ["/initialize", "/initial-setup"],
    validateContentType("application/json"),
    initialSetupValidation,
    workspaceController.initialSetup,
);

/**
 * @openapi
 * /api/v1/workspaces/create:
 *   post:
 *     summary: Create a new workspace
 *     tags:
 *       - Workspaces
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: Engineering Workspace
 *               description:
 *                 type: string
 *                 example: Notes and plans for the tech team
 *               color:
 *                 type: string
 *                 example: "#3B82F6"
 *     responses:
 *       201:
 *         description: Workspace created successfully.
 *       400:
 *         description: Validation error or plan limit reached.
 */
workspaceRoutes.post(
    "/create",
    validateContentType("application/json"),
    createWorkspaceValidation,
    requirePermission({
        module: PermissionModule.WORKSPACE,
        action: PermissionAction.CREATE,
        scope: "global",
    }),
    workspaceController.createWorkspace,
);

/**
 * @openapi
 * /api/v1/workspaces/get/{id}:
 *   get:
 *     summary: Get workspace details by ID
 *     tags:
 *       - Workspaces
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
 *         description: Workspace retrieved successfully.
 *       404:
 *         description: Workspace not found.
 */
workspaceRoutes.get(
    "/get/:id",
    getWorkspaceValidation,
    workspacePermission(PermissionAction.READ, true, true),
    workspaceController.getWorkspaceById,
);

/**
 * @openapi
 * /api/v1/workspaces/getall:
 *   get:
 *     summary: List all accessible workspaces (GET)
 *     tags:
 *       - Workspaces
 *     security:
 *       - BearerAuth: []
 *     parameters:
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
 *         description: Workspaces fetched.
 *   post:
 *     summary: List all accessible workspaces with query filters (POST)
 *     tags:
 *       - Workspaces
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               search:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE, ARCHIVED]
 *     responses:
 *       200:
 *         description: Workspaces fetched.
 */
workspaceRoutes.post(
    "/getall",
    validateContentType("application/json"),
    getAllWorkspacesValidation,
    workspaceController.getWorkspaces,
);

workspaceRoutes.get(["/", "/getall"], getAllWorkspacesValidation, workspaceController.getWorkspaces);

/**
 * @openapi
 * /api/v1/workspaces/my:
 *   get:
 *     summary: List workspaces owned by authenticated user
 *     tags:
 *       - Workspaces
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Owned workspaces fetched.
 */
workspaceRoutes.get("/my", getWorkspacesValidation, workspaceController.getMyWorkspaces);

/**
 * @openapi
 * /api/v1/workspaces/dropdown:
 *   get:
 *     summary: Get workspace and folder dropdown options
 *     tags:
 *       - Workspaces
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dropdown list retrieved.
 *   post:
 *     summary: Get workspace and folder dropdown options (POST)
 *     tags:
 *       - Workspaces
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dropdown list retrieved.
 */
workspaceRoutes.get(
    ["/dropdown", "/folders-dropdown", "/dropdown/folders"],
    getWorkspaceDropdownValidation,
    workspaceController.getWorkspaceDropdown,
);
workspaceRoutes.post(
    ["/dropdown", "/folders-dropdown", "/dropdown/folders"],
    validateContentType("application/json"),
    getWorkspaceDropdownValidation,
    workspaceController.getWorkspaceDropdown,
);

/**
 * @openapi
 * /api/v1/workspaces/update/{id}:
 *   put:
 *     summary: Update workspace details
 *     tags:
 *       - Workspaces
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
 *         description: Workspace updated successfully.
 */
workspaceRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateWorkspaceValidation,
    workspacePermission(PermissionAction.UPDATE),
    workspaceController.updateWorkspace,
);

/**
 * @openapi
 * /api/v1/workspaces/status/{id}:
 *   put:
 *     summary: Update workspace status (Active / Inactive)
 *     tags:
 *       - Workspaces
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
 *         description: Workspace status updated.
 */
workspaceRoutes.put(
    "/status/:id",
    validateContentType("application/json"),
    updateWorkspaceStatusValidation,
    workspacePermission(PermissionAction.UPDATE, false, true),
    workspaceController.updateWorkspaceStatus,
);

/**
 * @openapi
 * /api/v1/workspaces/trash/{id}:
 *   put:
 *     summary: Move workspace to trash
 *     tags:
 *       - Workspaces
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
 *         description: Workspace moved to trash.
 */
workspaceRoutes.put(
    "/trash/:id",
    getWorkspaceValidation,
    workspacePermission(PermissionAction.DELETE, true),
    workspaceController.deleteWorkspace,
);

/**
 * @openapi
 * /api/v1/workspaces/delete/{id}:
 *   delete:
 *     summary: Soft delete workspace
 *     tags:
 *       - Workspaces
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
 *         description: Workspace deleted.
 */
workspaceRoutes.delete(
    "/delete/:id",
    getWorkspaceValidation,
    workspacePermission(PermissionAction.DELETE, true),
    workspaceController.deleteWorkspace,
);

/**
 * @openapi
 * /api/v1/workspaces/restore/{id}:
 *   put:
 *     summary: Restore workspace from trash
 *     tags:
 *       - Workspaces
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
 *         description: Workspace restored.
 */
workspaceRoutes.put(
    "/restore/:id",
    getWorkspaceValidation,
    workspacePermission(PermissionAction.UPDATE, true),
    workspaceController.restoreWorkspace,
);

/**
 * @openapi
 * /api/v1/workspaces/permanent/{id}:
 *   delete:
 *     summary: Permanently delete workspace and contents
 *     tags:
 *       - Workspaces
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
 *         description: Workspace permanently deleted.
 */
workspaceRoutes.delete(
    "/permanent/:id",
    getWorkspaceValidation,
    workspacePermission(PermissionAction.DELETE, true),
    workspaceController.permanentlyDeleteWorkspace,
);

export default workspaceRoutes;
