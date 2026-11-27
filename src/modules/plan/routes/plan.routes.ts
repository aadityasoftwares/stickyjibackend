import { Router } from "express";
import { PlanController } from "../controllers/plan.controller.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { optionalAuthMiddleware } from "../../../middlewares/authmiddleware/optionalAuth.middleware.js";
import { createPlanValidation } from "../validations/createPlan.validation.js";
import { getAllPlansValidation } from "../validations/getAllPlans.validation.js";
import { getPlanValidation } from "../validations/getPlan.validation.js";
import { updatePlanValidation } from "../validations/updatePlan.validation.js";
import { updatePlanStatusValidation } from "../validations/updatePlanStatus.validation.js";
import { deletePlanValidation } from "../validations/deletePlan.validation.js";

const planRoutes = Router();
const planController = new PlanController();

/**
 * @openapi
 * /api/v1/plans/subscriptionplans:
 *   get:
 *     summary: Get public catalog of subscription plans and pricing
 *     tags:
 *       - Plans
 *     responses:
 *       200:
 *         description: Active subscription plans catalog.
 *   post:
 *     summary: Filter subscription plans catalog
 *     tags:
 *       - Plans
 *     responses:
 *       200:
 *         description: Filtered plans catalog.
 * /api/v1/plans/pricing:
 *   get:
 *     summary: Public pricing table
 *     tags:
 *       - Plans
 *     responses:
 *       200:
 *         description: Pricing table retrieved.
 */
planRoutes.get("/subscriptionplans", optionalAuthMiddleware, planController.getSubscriptionPlans);
planRoutes.get("/pricing", optionalAuthMiddleware, planController.getSubscriptionPlans);
planRoutes.post("/subscriptionplans", optionalAuthMiddleware, planController.getSubscriptionPlans);

/**
 * @openapi
 * /api/v1/plans/create:
 *   post:
 *     summary: Create a new plan
 *     tags:
 *       - Plans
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
 *     responses:
 *       201:
 *         description: Plan created successfully.
 */
planRoutes.post(
    "/create",
    validateContentType("application/json"),
    createPlanValidation,
    planController.createPlan,
);

/**
 * @openapi
 * /api/v1/plans/get/{id}:
 *   get:
 *     summary: Get plan by ID
 *     tags:
 *       - Plans
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plan details.
 */
planRoutes.get("/get/:id", getPlanValidation, planController.getPlanById);
planRoutes.get("/get", getPlanValidation, planController.getPlanById);

/**
 * @openapi
 * /api/v1/plans/get/code/{code}:
 *   get:
 *     summary: Get plan by unique code
 *     tags:
 *       - Plans
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plan details.
 */
planRoutes.get("/get/code/:code", getPlanValidation, planController.getPlanByCode);
planRoutes.get("/get/code", getPlanValidation, planController.getPlanByCode);

/**
 * @openapi
 * /api/v1/plans/getall:
 *   get:
 *     summary: List all plans
 *     tags:
 *       - Plans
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
 *     summary: Filter plans
 *     tags:
 *       - Plans
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedResponse'
 */
planRoutes.post(
    "/getall",
    validateContentType("application/json"),
    getAllPlansValidation,
    planController.getPlans,
);

planRoutes.get(["/", "/getall"], getAllPlansValidation, planController.getPlans);

/**
 * @openapi
 * /api/v1/plans/update/{id}:
 *   put:
 *     summary: Update plan details
 *     tags:
 *       - Plans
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
 *         description: Plan updated.
 */
planRoutes.put(
    ["/update/:id", "/update"],
    validateContentType("application/json"),
    updatePlanValidation,
    planController.updatePlan,
);

/**
 * @openapi
 * /api/v1/plans/status/{id}:
 *   put:
 *     summary: Update plan active status
 *     tags:
 *       - Plans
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
 *   patch:
 *     summary: Update plan status (PATCH)
 *     tags:
 *       - Plans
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
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Status updated.
 */
planRoutes.put(
    ["/status/:id", "/status"],
    validateContentType("application/json"),
    updatePlanStatusValidation,
    planController.updatePlanStatus,
);

planRoutes.patch(
    ["/update/:id/status", "/update/status"],
    validateContentType("application/json"),
    updatePlanStatusValidation,
    planController.updatePlanStatus,
);

/**
 * @openapi
 * /api/v1/plans/delete/{id}:
 *   delete:
 *     summary: Delete a plan
 *     tags:
 *       - Plans
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plan deleted.
 */
planRoutes.delete(["/delete/:id", "/delete"], deletePlanValidation, planController.deletePlan);

export default planRoutes;
