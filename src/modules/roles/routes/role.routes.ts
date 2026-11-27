import { Router } from "express";
import { RoleController } from "../controllers/role.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { createRoleValidation } from "../validations/createRole.validation.js";
import { updateRoleValidation } from "../validations/updateRole.validation.js";
import { getRoleValidation } from "../validations/getRole.validation.js";
import { getRolesValidation } from "../validations/getRoles.validation.js";
import { changeRoleStatusValidation } from "../validations/changeRoleStatus.validation.js";
import { deleteRoleValidation } from "../validations/deleteRole.validation.js";

const roleRoutes = Router();
const roleController = new RoleController();

const rolePermission = (action: PermissionAction | PermissionAction[], resource?: "role") =>
    requirePermission({
        module: PermissionModule.ROLES,
        action,
        ...(resource ? { resource } : {}),
    });

roleRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/roles/create:
 *   post:
 *     summary: Create a new system role
 *     tags:
 *       - Roles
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
 *               - code
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Role created.
 */
roleRoutes.post(
    "/create",
    validateContentType("application/json"),
    createRoleValidation,
    rolePermission(PermissionAction.CREATE),
    roleController.createRole,
);

/**
 * @openapi
 * /api/v1/roles/getall:
 *   get:
 *     summary: List all system roles
 *     tags:
 *       - Roles
 *     security:
 *       - BearerAuth: []
 *     parameters:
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
 *     summary: Filter system roles
 *     tags:
 *       - Roles
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedResponse'
 */
roleRoutes.post(
    ["/", "/getall"],
    validateContentType("application/json"),
    getRolesValidation,
    rolePermission(PermissionAction.READ),
    roleController.getRoles,
);

roleRoutes.get(
    ["/", "/getall"],
    getRolesValidation,
    rolePermission(PermissionAction.READ),
    roleController.getRoles,
);

/**
 * @openapi
 * /api/v1/roles/get/{id}:
 *   get:
 *     summary: Get role by ID
 *     tags:
 *       - Roles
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
 *         description: Role details.
 */
roleRoutes.get(
    "/get",
    getRoleValidation,
    rolePermission(PermissionAction.READ, "role"),
    roleController.getRoleById,
);

roleRoutes.get(
    "/get/:id",
    getRoleValidation,
    rolePermission(PermissionAction.READ, "role"),
    roleController.getRoleById,
);

/**
 * @openapi
 * /api/v1/roles/get/code/{code}:
 *   get:
 *     summary: Get role by code
 *     tags:
 *       - Roles
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Role details.
 */
roleRoutes.get(
    "/get/code",
    getRoleValidation,
    rolePermission(PermissionAction.READ),
    roleController.getRoleByCode,
);

roleRoutes.get(
    "/get/code/:code",
    getRoleValidation,
    rolePermission(PermissionAction.READ),
    roleController.getRoleByCode,
);

/**
 * @openapi
 * /api/v1/roles/update/{id}:
 *   put:
 *     summary: Update role
 *     tags:
 *       - Roles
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
 *     responses:
 *       200:
 *         description: Role updated.
 */
roleRoutes.put(
    "/update",
    validateContentType("application/json"),
    updateRoleValidation,
    rolePermission(PermissionAction.UPDATE, "role"),
    roleController.updateRole,
);

roleRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updateRoleValidation,
    rolePermission(PermissionAction.UPDATE, "role"),
    roleController.updateRole,
);

/**
 * @openapi
 * /api/v1/roles/update/{id}/status:
 *   patch:
 *     summary: Change role status
 *     tags:
 *       - Roles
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
 *               - isActive
 *             properties:
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Status updated.
 */
roleRoutes.patch(
    "/update/status",
    validateContentType("application/json"),
    changeRoleStatusValidation,
    rolePermission(PermissionAction.UPDATE, "role"),
    roleController.changeRoleStatus,
);

roleRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    changeRoleStatusValidation,
    rolePermission(PermissionAction.UPDATE, "role"),
    roleController.changeRoleStatus,
);

/**
 * @openapi
 * /api/v1/roles/delete/{id}:
 *   delete:
 *     summary: Delete role
 *     tags:
 *       - Roles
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
 *         description: Role deleted.
 */
roleRoutes.delete(
    "/delete",
    deleteRoleValidation,
    rolePermission(PermissionAction.DELETE, "role"),
    roleController.deleteRole,
);

roleRoutes.delete(
    "/delete/:id",
    deleteRoleValidation,
    rolePermission(PermissionAction.DELETE, "role"),
    roleController.deleteRole,
);

export default roleRoutes;
