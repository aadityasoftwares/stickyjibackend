import { Router } from "express";
import { PlanFeatureController } from "../controllers/planfeature.controller.js";
import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { changePlanFeatureStatusValidation } from "../validations/changePlanFeatureStatus.validation.js";
import { createPlanFeatureValidation } from "../validations/createPlanFeature.validation.js";
import { deletePlanFeatureValidation } from "../validations/deletePlanFeature.validation.js";
import { getPlanFeatureValidation } from "../validations/getPlanFeature.validation.js";
import { updatePlanFeatureValidation } from "../validations/updatePlanFeature.validation.js";

const planFeatureRoutes = Router();
const planFeatureController = new PlanFeatureController();

/**
 * @openapi
 * /api/v1/planfeatures/create:
 *   post:
 *     summary: Assign feature limit to a plan
 *     tags:
 *       - Plan Features
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - planId
 *               - featureId
 *               - limitType
 *             properties:
 *               planId:
 *                 type: string
 *               featureId:
 *                 type: string
 *               limitType:
 *                 type: string
 *                 enum: [BOOLEAN, NUMERIC, UNLIMITED]
 *               limitValue:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Plan feature created.
 */
planFeatureRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("planId", "featureId", "limitType"),
    createPlanFeatureValidation,
    planFeatureController.createPlanFeature,
);

/**
 * @openapi
 * /api/v1/planfeatures/getall:
 *   get:
 *     summary: List all plan feature mappings
 *     tags:
 *       - Plan Features
 *     responses:
 *       200:
 *         description: Plan features retrieved.
 */
planFeatureRoutes.get("/getall", planFeatureController.getPlanFeatures);

/**
 * @openapi
 * /api/v1/planfeatures/get/{id}:
 *   get:
 *     summary: Get plan feature by ID
 *     tags:
 *       - Plan Features
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plan feature details.
 */
planFeatureRoutes.get(
    "/get/:id",
    requireRouteParam("id"),
    getPlanFeatureValidation,
    planFeatureController.getPlanFeatureById,
);

/**
 * @openapi
 * /api/v1/planfeatures/get/planfeature/{planId}/{featureId}:
 *   get:
 *     summary: Get plan feature by plan ID and feature ID
 *     tags:
 *       - Plan Features
 *     parameters:
 *       - name: planId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: featureId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plan feature details.
 */
planFeatureRoutes.get(
    "/get/planfeature/:planId/:featureId",
    requireRouteParam("planId"),
    requireRouteParam("featureId"),
    getPlanFeatureValidation,
    planFeatureController.getPlanFeatureByPlanAndFeature,
);

/**
 * @openapi
 * /api/v1/planfeatures/update/{id}:
 *   put:
 *     summary: Update plan feature limit
 *     tags:
 *       - Plan Features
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
 *               limitType:
 *                 type: string
 *               limitValue:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Plan feature updated.
 */
planFeatureRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    updatePlanFeatureValidation,
    planFeatureController.updatePlanFeature,
);

/**
 * @openapi
 * /api/v1/planfeatures/update/{id}/status:
 *   patch:
 *     summary: Toggle plan feature enabled status
 *     tags:
 *       - Plan Features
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
 *               - isEnabled
 *             properties:
 *               isEnabled:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Status updated.
 */
planFeatureRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    requireRouteParam("id"),
    requireBodyFields("isEnabled"),
    changePlanFeatureStatusValidation,
    planFeatureController.changePlanFeatureStatus,
);

/**
 * @openapi
 * /api/v1/planfeatures/delete/{id}:
 *   delete:
 *     summary: Delete plan feature
 *     tags:
 *       - Plan Features
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plan feature deleted.
 */
planFeatureRoutes.delete(
    "/delete/:id",
    requireRouteParam("id"),
    deletePlanFeatureValidation,
    planFeatureController.deletePlanFeature,
);

export default planFeatureRoutes;
