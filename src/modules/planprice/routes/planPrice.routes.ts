import { Router } from "express";

import { PlanPriceController } from "../controllers/planPrice.controller.js";

import { createPlanPriceValidation } from "../validations/createPlanPrice.validation.js";

import { updatePlanPriceValidation } from "../validations/updatePlanPrice.validation.js";

import { changePlanPriceStatusValidation } from "../validations/changePlanPriceStatus.validation.js";

import { getPlanPriceValidation } from "../validations/getPlanPrice.validation.js";

import { deletePlanPriceValidation } from "../validations/deletePlanPrice.validation.js";

import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";

import { validateContentType } from "../../../utils/validations/validateContentType.js";

import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";

const planPriceRoutes = Router();

const planPriceController = new PlanPriceController();

planPriceRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/plans/prices/create:
 *   post:
 *     summary: Create price configuration for a plan
 *     tags:
 *       - Plan Prices
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - planId
 *               - currencyId
 *               - billingInterval
 *               - amountMinor
 *             properties:
 *               planId:
 *                 type: string
 *               currencyId:
 *                 type: string
 *               billingInterval:
 *                 type: string
 *                 enum: [MONTHLY, YEARLY]
 *               amountMinor:
 *                 type: integer
 *                 example: 999
 *     responses:
 *       201:
 *         description: Plan price created.
 */
planPriceRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("planId", "currencyId", "billingInterval", "amountMinor"),
    createPlanPriceValidation,
    planPriceController.createPlanPrice,
);

/**
 * @openapi
 * /api/v1/plans/prices/getall:
 *   get:
 *     summary: List all plan price configurations
 *     tags:
 *       - Plan Prices
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of plan prices.
 */
planPriceRoutes.get("/getall", planPriceController.getPlanPrices);

/**
 * @openapi
 * /api/v1/plans/prices/get/{id}:
 *   get:
 *     summary: Get plan price by ID
 *     tags:
 *       - Plan Prices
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
 *         description: Plan price details.
 */
planPriceRoutes.get("/get/:id", getPlanPriceValidation, planPriceController.getPlanPriceById);

/**
 * @openapi
 * /api/v1/plans/prices/update/{id}:
 *   patch:
 *     summary: Update plan price
 *     tags:
 *       - Plan Prices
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
 *               amountMinor:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Plan price updated.
 */
planPriceRoutes.patch(
    "/update/:id",
    validateContentType("application/json"),
    updatePlanPriceValidation,
    planPriceController.updatePlanPrice,
);

/**
 * @openapi
 * /api/v1/plans/prices/update/{id}/status:
 *   patch:
 *     summary: Change plan price status
 *     tags:
 *       - Plan Prices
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
planPriceRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    requireBodyFields("isActive"),
    changePlanPriceStatusValidation,
    planPriceController.changePlanPriceStatus,
);

/**
 * @openapi
 * /api/v1/plans/prices/delete/{id}:
 *   delete:
 *     summary: Delete plan price
 *     tags:
 *       - Plan Prices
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
 *         description: Plan price deleted.
 */
planPriceRoutes.delete("/delete/:id", deletePlanPriceValidation, planPriceController.deletePlanPrice);

export default planPriceRoutes;
