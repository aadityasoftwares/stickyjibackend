import { Router } from "express";
import { createUserPreferenceValidation } from "../validations/createUserPreference.validation.js";
import { getUserPreferencesValidation } from "../validations/getUserPreference.validation.js";
import { deleteUserPreferenceValidation } from "../validations/deleteUserPreference.validation.js";
import { resetUserPreferenceValidation } from "../validations/resetUserPreference.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { UserPreferenceController } from "../controller/userPreference.controller.js";
import { updateUserPreferenceValidation } from "../validations/updateUserPreference.validation.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { resetAllUserPreferencesValidation } from "../validations/resetAllUserPreferences.validation.js";

const userPreferenceRoutes = Router();
const userPreferenceController = new UserPreferenceController();

userPreferenceRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/userpreference/create:
 *   post:
 *     summary: Set a user preference key-value pair
 *     tags:
 *       - User Preference
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *               - value
 *             properties:
 *               key:
 *                 type: string
 *                 example: theme
 *               value:
 *                 example: dark
 *     responses:
 *       201:
 *         description: Preference set successfully.
 */
userPreferenceRoutes.post(
    "/create",
    validateContentType("application/json"),
    createUserPreferenceValidation,
    userPreferenceController.createUserPreference,
);

/**
 * @openapi
 * /api/v1/userpreference/my:
 *   get:
 *     summary: Get all preferences of current user
 *     tags:
 *       - User Preference
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Preferences fetched.
 */
userPreferenceRoutes.get("/my", getUserPreferencesValidation, userPreferenceController.getUserPreferences);

/**
 * @openapi
 * /api/v1/userpreference/my/{key}:
 *   get:
 *     summary: Get specific preference by key
 *     tags:
 *       - User Preference
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: key
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: theme
 *     responses:
 *       200:
 *         description: Preference value retrieved.
 *       404:
 *         description: Preference key not found.
 *   delete:
 *     summary: Delete specific preference by key
 *     tags:
 *       - User Preference
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: key
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Preference deleted.
 */
userPreferenceRoutes.get(
    "/my/:key",
    getUserPreferencesValidation,
    userPreferenceController.getUserPreference,
);

/**
 * @openapi
 * /api/v1/userpreference/update:
 *   put:
 *     summary: Update existing user preference
 *     tags:
 *       - User Preference
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *               - value
 *             properties:
 *               key:
 *                 type: string
 *               value: {}
 *     responses:
 *       200:
 *         description: Preference updated.
 */
userPreferenceRoutes.put(
    "/update",
    validateContentType("application/json"),
    updateUserPreferenceValidation,
    userPreferenceController.updateUserPreference,
);

userPreferenceRoutes.delete(
    "/my/:key",
    deleteUserPreferenceValidation,
    userPreferenceController.deleteUserPreference,
);

/**
 * @openapi
 * /api/v1/userpreference/reset:
 *   post:
 *     summary: Reset specific preference to default
 *     tags:
 *       - User Preference
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *             properties:
 *               key:
 *                 type: string
 *     responses:
 *       200:
 *         description: Preference reset to default.
 */
userPreferenceRoutes.post(
    "/reset",
    validateContentType("application/json"),
    resetUserPreferenceValidation,
    userPreferenceController.resetUserPreference,
);

/**
 * @openapi
 * /api/v1/userpreference/reset-all:
 *   post:
 *     summary: Reset all preferences to default
 *     tags:
 *       - User Preference
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All preferences reset.
 */
userPreferenceRoutes.post(
    "/reset-all",
    resetAllUserPreferencesValidation,
    userPreferenceController.resetAllUserPreferences,
);

export default userPreferenceRoutes;
