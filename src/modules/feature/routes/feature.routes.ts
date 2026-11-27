import { Router } from "express";
import { FeatureController } from "../controllers/feature.controller.js";
import { createFeatureValidation } from "../validations/createFeature.validation.js";
import { updateFeatureValidation } from "../validations/updateFeature.validation.js";
import { getFeatureValidation } from "../validations/getFeature.validation.js";
import { changeFeatureStatusValidation } from "../validations/changeFeatureStatus.validation.js";
import { deleteFeatureValidation } from "../validations/deleteFeature.validation.js";
import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";

const featureRoutes = Router();

const featureController = new FeatureController();

/**
 * @openapi
 * /api/v1/features/create:
 *   post:
 *     summary: Create a system feature definition
 *     tags:
 *       - Features
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *               - description
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       201:
 *         description: Feature created.
 */
featureRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("name", "code", "description", "category"),
    createFeatureValidation,
    featureController.createFeature,
);

/**
 * @openapi
 * /api/v1/features/getall:
 *   get:
 *     summary: List all features
 *     tags:
 *       - Features
 *     responses:
 *       200:
 *         description: Features retrieved.
 */
featureRoutes.get("/getall", featureController.getFeatures);

/**
 * @openapi
 * /api/v1/features/get/{id}:
 *   get:
 *     summary: Get feature by ID
 *     tags:
 *       - Features
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Feature details.
 */
featureRoutes.get("/get", getFeatureValidation, featureController.getFeatureById);

featureRoutes.get(
    "/get/:id",
    requireRouteParam("id"),
    getFeatureValidation,
    featureController.getFeatureById,
);

/**
 * @openapi
 * /api/v1/features/get/code/{code}:
 *   get:
 *     summary: Get feature by code
 *     tags:
 *       - Features
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Feature details.
 */
featureRoutes.get("/get/code", getFeatureValidation, featureController.getFeatureByCode);

featureRoutes.get(
    "/get/code/:code",
    requireRouteParam("code"),
    getFeatureValidation,
    featureController.getFeatureByCode,
);

/**
 * @openapi
 * /api/v1/features/update/{id}:
 *   put:
 *     summary: Update feature
 *     tags:
 *       - Features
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
 *         description: Feature updated.
 */
featureRoutes.put(
    "/update",
    validateContentType("application/json"),
    requireBodyFields("id"),
    updateFeatureValidation,
    featureController.updateFeature,
);

featureRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    updateFeatureValidation,
    featureController.updateFeature,
);

/**
 * @openapi
 * /api/v1/features/update/{id}/status:
 *   patch:
 *     summary: Toggle feature status
 *     tags:
 *       - Features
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
featureRoutes.patch(
    "/update/status",
    validateContentType("application/json"),
    requireBodyFields("id", "isActive"),
    changeFeatureStatusValidation,
    featureController.changeFeatureStatus,
);

featureRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    requireRouteParam("id"),
    requireBodyFields("isActive"),
    changeFeatureStatusValidation,
    featureController.changeFeatureStatus,
);

/**
 * @openapi
 * /api/v1/features/delete/{id}:
 *   delete:
 *     summary: Delete feature
 *     tags:
 *       - Features
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Feature deleted.
 */
featureRoutes.delete(
    "/delete",
    requireBodyFields("id"),
    deleteFeatureValidation,
    featureController.deleteFeature,
);

featureRoutes.delete(
    "/delete/:id",
    requireRouteParam("id"),
    deleteFeatureValidation,
    featureController.deleteFeature,
);

export default featureRoutes;
