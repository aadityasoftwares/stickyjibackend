import { Router } from "express";
import { SystemSettingController } from "../controllers/systemSetting.controller.js";
import { createSystemSettingValidation } from "../validations/createSystemSetting.validation.js";
import { updateSystemSettingValidation } from "../validations/updateSystemSetting.validation.js";
import { getSystemSettingValidation } from "../validations/getSystemSetting.validation.js";
import { resetSystemSettingValidation } from "../validations/resetSystemSetting.validation.js";
import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";

const systemSettingRoutes = Router();
const systemSettingController = new SystemSettingController();

/**
 * @openapi
 * /api/v1/systemsettings/create:
 *   post:
 *     summary: Create a system setting
 *     tags:
 *       - System Settings
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *               - value
 *               - valueType
 *               - category
 *               - description
 *             properties:
 *               key:
 *                 type: string
 *               value:
 *                 type: string
 *               valueType:
 *                 type: string
 *                 enum: [STRING, NUMBER, BOOLEAN, JSON]
 *               category:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Setting created.
 */
systemSettingRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("key", "value", "valueType", "category", "description"),
    createSystemSettingValidation,
    systemSettingController.createSystemSetting,
);

/**
 * @openapi
 * /api/v1/systemsettings/getall:
 *   get:
 *     summary: List all system settings
 *     tags:
 *       - System Settings
 *     responses:
 *       200:
 *         description: Settings list retrieved.
 */
systemSettingRoutes.get("/getall", systemSettingController.getSystemSettings);

/**
 * @openapi
 * /api/v1/systemsettings/public:
 *   get:
 *     summary: Get public system settings
 *     tags:
 *       - System Settings
 *     responses:
 *       200:
 *         description: Public settings list.
 */
systemSettingRoutes.get("/public", systemSettingController.getPublicSystemSettings);

/**
 * @openapi
 * /api/v1/systemsettings/get/{id}:
 *   get:
 *     summary: Get system setting by ID
 *     tags:
 *       - System Settings
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: System setting details.
 */
systemSettingRoutes.get(
    "/get/:id",
    requireRouteParam("id"),
    getSystemSettingValidation,
    systemSettingController.getSystemSettingById,
);

/**
 * @openapi
 * /api/v1/systemsettings/get/key/{key}:
 *   get:
 *     summary: Get system setting by key
 *     tags:
 *       - System Settings
 *     parameters:
 *       - name: key
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: System setting details.
 */
systemSettingRoutes.get(
    "/get/key/:key",
    requireRouteParam("key"),
    getSystemSettingValidation,
    systemSettingController.getSystemSettingByKey,
);

/**
 * @openapi
 * /api/v1/systemsettings/update/{id}:
 *   put:
 *     summary: Update a system setting
 *     tags:
 *       - System Settings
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
 *               value:
 *                 type: string
 *     responses:
 *       200:
 *         description: System setting updated.
 */
systemSettingRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    updateSystemSettingValidation,
    systemSettingController.updateSystemSetting,
);

/**
 * @openapi
 * /api/v1/systemsettings/reset/{id}:
 *   patch:
 *     summary: Reset system setting to default
 *     tags:
 *       - System Settings
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Setting reset to default.
 */
systemSettingRoutes.patch(
    "/reset/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    resetSystemSettingValidation,
    systemSettingController.resetSystemSetting,
);

export default systemSettingRoutes;
