import { Router } from "express";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { WorkspaceMemberController } from "../controllers/workspaceMember.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { createWorkspaceMemberValidation } from "../validations/createWorkspaceMember.validation.js";
import { getWorkspaceMemberValidation } from "../validations/getWorkspaceMember.validation.js";
import { getWorkspaceMembersValidation } from "../validations/getWorkspaceMembers.validation.js";
import { updateWorkspaceMemberValidation } from "../validations/updateWorkspaceMember.validation.js";

const workspaceMemberRoutes = Router();
const workspaceMemberController = new WorkspaceMemberController();
const workspaceMemberPermission = (
    action: PermissionAction | PermissionAction[],
    resource?: "member",
    allowTrashedWorkspace = false,
    allowInactiveWorkspace = false,
) =>
    requirePermission({
        module: PermissionModule.MEMBERS,
        action,
        resource,
        allowTrashedWorkspace,
        allowInactiveWorkspace,
    });
const memberPermission = workspaceMemberPermission;

workspaceMemberRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/workspacemembers/create:
 *   post:
 *     summary: Add member to workspace directly
 *     tags:
 *       - Workspace Members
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
 *               - userId
 *               - roleId
 *             properties:
 *               workspaceId:
 *                 type: string
 *                 example: 66f111111111111111111111
 *               userId:
 *                 type: string
 *                 example: 66e2c39d784a91a9b4d1b821
 *               roleId:
 *                 type: string
 *                 example: 66e2c39d784a91a9b4d1b800
 *     responses:
 *       201:
 *         description: Member added successfully.
 */
workspaceMemberRoutes.post(
    "/create",
    validateContentType("application/json"),
    createWorkspaceMemberValidation,
    workspaceMemberPermission(PermissionAction.INVITE),
    workspaceMemberController.createWorkspaceMember,
);

/**
 * @openapi
 * /api/v1/workspacemembers/get/{id}:
 *   get:
 *     summary: Get workspace member by ID
 *     tags:
 *       - Workspace Members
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
 *         description: Member details retrieved.
 *       404:
 *         description: Member not found.
 */
workspaceMemberRoutes.get(
    "/get/:id",
    getWorkspaceMemberValidation,
    workspaceMemberPermission(PermissionAction.READ, "member"),
    workspaceMemberController.getWorkspaceMemberById,
);

/**
 * @openapi
 * /api/v1/workspacemembers/getall:
 *   post:
 *     summary: List members in workspace with query filters (POST)
 *     tags:
 *       - Workspace Members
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
 *         description: Members list retrieved.
 *   get:
 *     summary: List members in workspace (GET)
 *     tags:
 *       - Workspace Members
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Members list retrieved.
 */
workspaceMemberRoutes.post(
    "/getall",
    validateContentType("application/json"),
    getWorkspaceMembersValidation,
    workspaceMemberPermission(PermissionAction.READ),
    workspaceMemberController.getWorkspaceMembers,
);

workspaceMemberRoutes.get(
    ["/", "/getall"],
    getWorkspaceMembersValidation,
    workspaceMemberPermission(PermissionAction.READ),
    workspaceMemberController.getWorkspaceMembers,
);

/**
 * @openapi
 * /api/v1/workspacemembers/update/{id}:
 *   put:
 *     summary: Update workspace member settings
 *     tags:
 *       - Workspace Members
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
 *               roleId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Member updated.
 */
workspaceMemberRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateWorkspaceMemberValidation,
    memberPermission(PermissionAction.ASSIGN, "member"),
    workspaceMemberController.updateWorkspaceMember,
);

/**
 * @openapi
 * /api/v1/workspacemembers/role/{id}:
 *   put:
 *     summary: Assign new role to workspace member
 *     tags:
 *       - Workspace Members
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
 *               - roleId
 *             properties:
 *               roleId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Role assigned.
 */
workspaceMemberRoutes.put(
    "/role/:id",
    validateContentType("application/json"),
    updateWorkspaceMemberValidation,
    memberPermission(PermissionAction.ASSIGN, "member"),
    workspaceMemberController.assignRole,
);

/**
 * @openapi
 * /api/v1/workspacemembers/delete/{id}:
 *   delete:
 *     summary: Remove member from workspace
 *     tags:
 *       - Workspace Members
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
 *         description: Member removed.
 */
workspaceMemberRoutes.delete(
    "/delete/:id",
    getWorkspaceMemberValidation,
    memberPermission(PermissionAction.REMOVE, "member"),
    workspaceMemberController.removeWorkspaceMember,
);

/**
 * @openapi
 * /api/v1/workspacemembers/restore/{id}:
 *   put:
 *     summary: Restore removed workspace member
 *     tags:
 *       - Workspace Members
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
 *         description: Member restored.
 */
workspaceMemberRoutes.put(
    "/restore/:id",
    getWorkspaceMemberValidation,
    memberPermission([PermissionAction.INVITE, PermissionAction.ASSIGN], "member"),
    workspaceMemberController.restoreWorkspaceMember,
);

export default workspaceMemberRoutes;
