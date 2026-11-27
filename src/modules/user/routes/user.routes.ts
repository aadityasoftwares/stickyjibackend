import { Router } from "express";
import { UserController } from "../controllers/user.controller.js";
import { createUserValidation } from "../validations/createUser.validation.js";
import { getUserValidation } from "../validations/getUser.validation.js";
import { updateUserValidation } from "../validations/updateUser.validation.js";
import { updateUserStatusValidation } from "../validations/updateUserStatus.validation.js";
import { deleteUserValidation } from "../validations/deleteUser.validation.js";
import { restoreUserValidation } from "../validations/restoreUser.validation.js";
import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { AuthController } from "../../auth/controllers/auth.controller.js";
import { authMiddleware, logoutAuthMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";

const userRoutes = Router();
const userController = new UserController();
const authController = new AuthController();

/**
 * @openapi
 * /api/v1/user/create:
 *   post:
 *     summary: Create a user account (Admin)
 *     description: Creates a user account with explicit global role and authentication provider.
 *     tags:
 *       - User Management
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - globalRoleId
 *               - authProvider
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: newuser@example.com
 *               globalRoleId:
 *                 type: string
 *                 example: 66f000000000000000000001
 *               authProvider:
 *                 type: string
 *                 enum: [LOCAL, GOOGLE, GITHUB]
 *                 example: LOCAL
 *               phone:
 *                 type: string
 *                 example: "+1234567890"
 *               password:
 *                 type: string
 *                 example: InitialTempP@ss1
 *     responses:
 *       201:
 *         description: User created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Validation error.
 *       401:
 *         description: Unauthorized.
 */
userRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("email", "globalRoleId", "authProvider"),
    createUserValidation,
    userController.createUser,
);

/**
 * @openapi
 * /api/v1/user/getall:
 *   get:
 *     summary: List all users
 *     description: Retrieves paginated list of user accounts with optional filtering and search.
 *     tags:
 *       - User Management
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
 *       - name: search
 *         in: query
 *         schema:
 *           type: string
 *       - name: status
 *         in: query
 *         schema:
 *           type: string
 *           enum: [ACTIVE, INACTIVE, SUSPENDED, DELETED]
 *     responses:
 *       200:
 *         description: Users list retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
userRoutes.get("/getall", userController.getUsers);

/**
 * @openapi
 * /api/v1/user/get/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags:
 *       - User Management
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: 66e2c39d784a91a9b4d1b821
 *     responses:
 *       200:
 *         description: User details retrieved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: User not found.
 */
userRoutes.get("/get/:id", requireRouteParam("id"), getUserValidation, userController.getUserById);

/**
 * @openapi
 * /api/v1/user/get/email/{email}:
 *   get:
 *     summary: Get user by email address
 *     tags:
 *       - User Management
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: email
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *           example: user@example.com
 *     responses:
 *       200:
 *         description: User details retrieved.
 *       404:
 *         description: User not found.
 */
userRoutes.get(
    "/get/email/:email",
    requireRouteParam("email"),
    getUserValidation,
    userController.getUserByEmail,
);

/**
 * @openapi
 * /api/v1/user/update/{id}:
 *   put:
 *     summary: Update user details
 *     tags:
 *       - User Management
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
 *               phone:
 *                 type: string
 *                 example: "+1987654321"
 *               globalRoleId:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated successfully.
 *       404:
 *         description: User not found.
 */
userRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    updateUserValidation,
    userController.updateUser,
);

/**
 * @openapi
 * /api/v1/user/status/{id}:
 *   patch:
 *     summary: Update user status
 *     description: Activates, deactivates, or suspends a user account.
 *     tags:
 *       - User Management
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
 *                 enum: [ACTIVE, INACTIVE, SUSPENDED]
 *                 example: ACTIVE
 *     responses:
 *       200:
 *         description: User status updated successfully.
 *       400:
 *         description: Invalid status value.
 */
userRoutes.patch(
    "/status/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    requireBodyFields("status"),
    updateUserStatusValidation,
    userController.updateUserStatus,
);

/**
 * @openapi
 * /api/v1/user/delete/{id}:
 *   delete:
 *     summary: Soft delete user
 *     tags:
 *       - User Management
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
 *         description: User deleted successfully.
 *       404:
 *         description: User not found.
 */
userRoutes.delete("/delete/:id", requireRouteParam("id"), deleteUserValidation, userController.deleteUser);

/**
 * @openapi
 * /api/v1/user/restore/{id}:
 *   patch:
 *     summary: Restore soft-deleted user
 *     tags:
 *       - User Management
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
 *         description: User restored successfully.
 *       404:
 *         description: User not found.
 */
userRoutes.patch(
    "/restore/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    restoreUserValidation,
    userController.restoreUser,
);

/**
 * @openapi
 * /api/v1/user/logout:
 *   post:
 *     summary: User logout (POST alias)
 *     tags:
 *       - User Management
 *     responses:
 *       200:
 *         description: Logged out successfully.
 *   get:
 *     summary: User logout (GET alias)
 *     tags:
 *       - User Management
 *     responses:
 *       200:
 *         description: Logged out successfully.
 */
userRoutes.post("/logout", logoutAuthMiddleware, authController.logout);
userRoutes.get("/logout", logoutAuthMiddleware, authController.logout);

/**
 * @openapi
 * /api/v1/user/logoutall:
 *   post:
 *     summary: Logout from all devices
 *     tags:
 *       - User Management
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All sessions revoked.
 */
userRoutes.post("/logoutall", authMiddleware, authController.logoutAll);

export default userRoutes;
