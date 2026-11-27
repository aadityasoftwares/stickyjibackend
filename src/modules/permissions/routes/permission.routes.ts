import { Router } from "express";
import { PermissionController } from "../controllers/permission.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { requirePermission } from "../middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../constants/permission.enums.js";
import { createPermissionValidation } from "../validations/createPermission.validation.js";
import { updatePermissionValidation } from "../validations/updatePermission.validation.js";
import { getPermissionValidation } from "../validations/getPermission.validation.js";
import { getPermissionsValidation } from "../validations/getPermissions.validation.js";
import { changePermissionStatusValidation } from "../validations/changePermissionStatus.validation.js";
import { deletePermissionValidation } from "../validations/deletePermission.validation.js";

const permissionRoutes = Router();
const permissionController = new PermissionController();

permissionRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/permissions/grouped:
 *   get:
 *     summary: Get permissions grouped by module
 *     tags:
 *       - Permissions
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Grouped permissions list.
 */
permissionRoutes.get("/grouped", permissionController.getGroupedPermissions);

/**
 * @openapi
 * /api/v1/permissions/getall:
 *   get:
 *     summary: List all permissions
 *     tags:
 *       - Permissions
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
 *     summary: Filter permissions
 *     tags:
 *       - Permissions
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
permissionRoutes.post(
    ["/", "/getall"],
    validateContentType("application/json"),
    getPermissionsValidation,
    permissionController.getPermissions,
);

permissionRoutes.get(["/", "/getall"], getPermissionsValidation, permissionController.getPermissions);

/**
 * @openapi
 * /api/v1/permissions/get/{id}:
 *   get:
 *     summary: Get permission by ID
 *     tags:
 *       - Permissions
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
 *         description: Permission details.
 */
permissionRoutes.get("/get", getPermissionValidation, permissionController.getPermissionById);

permissionRoutes.get("/get/:id", getPermissionValidation, permissionController.getPermissionById);

/**
 * @openapi
 * /api/v1/permissions/get/code/{code}:
 *   get:
 *     summary: Get permission by code
 *     tags:
 *       - Permissions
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
 *         description: Permission details.
 */
permissionRoutes.get("/get/code", getPermissionValidation, permissionController.getPermissionByCode);

permissionRoutes.get("/get/code/:code", getPermissionValidation, permissionController.getPermissionByCode);

/**
 * @openapi
 * /api/v1/permissions/create:
 *   post:
 *     summary: Create a system permission
 *     tags:
 *       - Permissions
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
 *               - module
 *               - action
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               module:
 *                 type: string
 *               action:
 *                 type: string
 *     responses:
 *       201:
 *         description: Permission created.
 */
permissionRoutes.post(
    "/create",
    validateContentType("application/json"),
    createPermissionValidation,
    requirePermission({ module: PermissionModule.ROLES, action: PermissionAction.CREATE, scope: "global" }),
    permissionController.createPermission,
);

/**
 * @openapi
 * /api/v1/permissions/update/{id}:
 *   put:
 *     summary: Update permission
 *     tags:
 *       - Permissions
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
 *     responses:
 *       200:
 *         description: Permission updated.
 */
permissionRoutes.put(
    "/update",
    validateContentType("application/json"),
    updatePermissionValidation,
    requirePermission({ module: PermissionModule.ROLES, action: PermissionAction.UPDATE, scope: "global" }),
    permissionController.updatePermission,
);

permissionRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    updatePermissionValidation,
    requirePermission({ module: PermissionModule.ROLES, action: PermissionAction.UPDATE, scope: "global" }),
    permissionController.updatePermission,
);

/**
 * @openapi
 * /api/v1/permissions/update/{id}/status:
 *   patch:
 *     summary: Change permission status
 *     tags:
 *       - Permissions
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
permissionRoutes.patch(
    "/update/status",
    validateContentType("application/json"),
    changePermissionStatusValidation,
    requirePermission({ module: PermissionModule.ROLES, action: PermissionAction.UPDATE, scope: "global" }),
    permissionController.changePermissionStatus,
);

permissionRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    changePermissionStatusValidation,
    requirePermission({ module: PermissionModule.ROLES, action: PermissionAction.UPDATE, scope: "global" }),
    permissionController.changePermissionStatus,
);

/**
 * @openapi
 * /api/v1/permissions/delete/{id}:
 *   delete:
 *     summary: Delete permission
 *     tags:
 *       - Permissions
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
 *         description: Permission deleted.
 */
permissionRoutes.delete(
    "/delete",
    deletePermissionValidation,
    requirePermission({ module: PermissionModule.ROLES, action: PermissionAction.DELETE, scope: "global" }),
    permissionController.deletePermission,
);

permissionRoutes.delete(
    "/delete/:id",
    deletePermissionValidation,
    requirePermission({ module: PermissionModule.ROLES, action: PermissionAction.DELETE, scope: "global" }),
    permissionController.deletePermission,
);

export default permissionRoutes;
