import { Router } from "express";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { WorkspaceMemberInvitationController } from "../controllers/workspaceMemberInvitation.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { createWorkspaceMemberInvitationValidation } from "../validations/createWorkspaceMemberInvitation.validation.js";
import { getWorkspaceMemberInvitationValidation } from "../validations/getWorkspaceMemberInvitation.validation.js";
import { updateWorkspaceMemberInvitationValidation } from "../validations/updateWorkspaceMemberInvitation.validation.js";
import { getAllWorkspaceMemberInvitationsValidation } from "../validations/getAllWorkspaceMemberInvitations.validation.js";
import {
    validateWorkspaceMemberInvitationTokenValidation,
    acceptWorkspaceMemberInvitationValidation,
} from "../validations/acceptWorkspaceMemberInvitation.validation.js";

const workspaceMemberInvitationRoutes = Router();
const workspaceMemberInvitationController = new WorkspaceMemberInvitationController();
const invitationPermission = (action: PermissionAction, resource?: "invitation") =>
    requirePermission({
        module: PermissionModule.MEMBERS,
        action,
        ...(resource ? { resource } : {}),
    });

/**
 * @openapi
 * /api/v1/workspacememberinvitations/create:
 *   post:
 *     summary: Invite a user to a workspace
 *     tags:
 *       - Workspace Member Invitations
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
 *               - email
 *               - roleId
 *             properties:
 *               workspaceId:
 *                 type: string
 *                 example: 66f111111111111111111111
 *               email:
 *                 type: string
 *                 format: email
 *                 example: colleague@example.com
 *               roleId:
 *                 type: string
 *                 example: 66e2c39d784a91a9b4d1b800
 *     responses:
 *       201:
 *         description: Invitation sent successfully.
 */
workspaceMemberInvitationRoutes.post(
    "/create",
    authMiddleware,
    validateContentType("application/json"),
    createWorkspaceMemberInvitationValidation,
    invitationPermission(PermissionAction.INVITE),
    workspaceMemberInvitationController.createInvitation,
);

/**
 * @openapi
 * /api/v1/workspacememberinvitations/validatetoken:
 *   post:
 *     summary: Validate workspace invitation token (Public)
 *     description: Checks if an invitation link token is valid and unexpired before accepting.
 *     tags:
 *       - Workspace Member Invitations
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 example: inv_token_abc123
 *     responses:
 *       200:
 *         description: Token is valid.
 *       400:
 *         description: Invalid or expired token.
 */
workspaceMemberInvitationRoutes.post(
    "/validatetoken",
    validateContentType("application/json"),
    validateWorkspaceMemberInvitationTokenValidation,
    workspaceMemberInvitationController.validateInvitationToken,
);

/**
 * @openapi
 * /api/v1/workspacememberinvitations/accept:
 *   post:
 *     summary: Accept workspace invitation
 *     description: Joins the invited workspace using the valid invitation token.
 *     tags:
 *       - Workspace Member Invitations
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Invitation accepted, member joined workspace.
 */
workspaceMemberInvitationRoutes.post(
    "/accept",
    authMiddleware,
    validateContentType("application/json"),
    acceptWorkspaceMemberInvitationValidation,
    workspaceMemberInvitationController.acceptInvitation,
);

/**
 * @openapi
 * /api/v1/workspacememberinvitations/get/{id}:
 *   get:
 *     summary: Get invitation by ID
 *     tags:
 *       - Workspace Member Invitations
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
 *         description: Invitation retrieved.
 */
workspaceMemberInvitationRoutes.get(
    "/get/:id",
    authMiddleware,
    getWorkspaceMemberInvitationValidation,
    invitationPermission(PermissionAction.READ, "invitation"),
    workspaceMemberInvitationController.getInvitationById,
);

/**
 * @openapi
 * /api/v1/workspacememberinvitations/getall:
 *   post:
 *     summary: List invitations in workspace with filters (POST)
 *     tags:
 *       - Workspace Member Invitations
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
 *         description: Invitations list retrieved.
 *   get:
 *     summary: List invitations in workspace (GET)
 *     tags:
 *       - Workspace Member Invitations
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Invitations list retrieved.
 */
workspaceMemberInvitationRoutes.post(
    "/getall",
    authMiddleware,
    validateContentType("application/json"),
    getAllWorkspaceMemberInvitationsValidation,
    invitationPermission(PermissionAction.READ),
    workspaceMemberInvitationController.getInvitations,
);

workspaceMemberInvitationRoutes.get(
    ["/", "/getall"],
    authMiddleware,
    getAllWorkspaceMemberInvitationsValidation,
    invitationPermission(PermissionAction.READ),
    workspaceMemberInvitationController.getInvitations,
);

/**
 * @openapi
 * /api/v1/workspacememberinvitations/update/{id}:
 *   put:
 *     summary: Update invitation role
 *     tags:
 *       - Workspace Member Invitations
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
 *         description: Invitation updated.
 */
workspaceMemberInvitationRoutes.put(
    "/update/:id",
    authMiddleware,
    validateContentType("application/json"),
    updateWorkspaceMemberInvitationValidation,
    invitationPermission(PermissionAction.ASSIGN, "invitation"),
    workspaceMemberInvitationController.updateInvitation,
);

/**
 * @openapi
 * /api/v1/workspacememberinvitations/cancel/{id}:
 *   put:
 *     summary: Cancel pending invitation (PUT)
 *     tags:
 *       - Workspace Member Invitations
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
 *         description: Invitation cancelled.
 */
workspaceMemberInvitationRoutes.put(
    "/cancel/:id",
    authMiddleware,
    getWorkspaceMemberInvitationValidation,
    invitationPermission(PermissionAction.REMOVE, "invitation"),
    workspaceMemberInvitationController.cancelInvitation,
);

/**
 * @openapi
 * /api/v1/workspacememberinvitations/delete/{id}:
 *   delete:
 *     summary: Cancel or revoke invitation (DELETE)
 *     tags:
 *       - Workspace Member Invitations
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
 *         description: Invitation revoked.
 */
workspaceMemberInvitationRoutes.delete(
    ["/delete/:id", "/cancel/:id"],
    authMiddleware,
    getWorkspaceMemberInvitationValidation,
    invitationPermission(PermissionAction.REMOVE, "invitation"),
    workspaceMemberInvitationController.cancelInvitation,
);

export default workspaceMemberInvitationRoutes;
