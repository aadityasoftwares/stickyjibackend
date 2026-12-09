import { Router } from "express";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { BillingController } from "../controllers/billing.controller.js";

const billingRoutes = Router();
const controller = new BillingController();
const json = validateContentType("application/json");

/**
 * @openapi
 * /api/v1/billing/plans:
 *   get:
 *     summary: Get public list of subscription billing plans
 *     tags:
 *       - Billing
 *     responses:
 *       200:
 *         description: Active billing plans retrieved.
 */
billingRoutes.get("/plans", controller.getPlans);

/**
 * @openapi
 * /api/v1/billing/webhooks/razorpay:
 *   post:
 *     summary: Handle incoming Razorpay billing webhooks
 *     tags:
 *       - Billing
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Webhook processed.
 */
billingRoutes.post("/webhooks/razorpay", controller.handleWebhook);

/**
 * @openapi
 * /api/v1/billing/subscribe:
 *   post:
 *     summary: Initiate a subscription order
 *     tags:
 *       - Billing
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
 *             properties:
 *               planId:
 *                 type: string
 *               billingCycle:
 *                 type: string
 *                 enum: [MONTHLY, YEARLY]
 *     responses:
 *       200:
 *         description: Order created with payment details.
 */
billingRoutes.post("/subscribe", authMiddleware, json, controller.subscribe);

/**
 * @openapi
 * /api/v1/billing/verify:
 *   post:
 *     summary: Verify payment callback from payment gateway
 *     tags:
 *       - Billing
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razorpay_payment_id
 *               - razorpay_order_id
 *               - razorpay_signature
 *             properties:
 *               razorpay_payment_id:
 *                 type: string
 *               razorpay_order_id:
 *                 type: string
 *               razorpay_signature:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment verified and subscription activated.
 */
billingRoutes.post("/verify", authMiddleware, json, controller.verifyCallback);

/**
 * @openapi
 * /api/v1/billing/current:
 *   get:
 *     summary: Get current active billing subscription details
 *     tags:
 *       - Billing
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Current subscription details.
 */
billingRoutes.get("/current", authMiddleware, controller.getCurrent);

/**
 * @openapi
 * /api/v1/billing/cancel:
 *   post:
 *     summary: Cancel current active subscription
 *     tags:
 *       - Billing
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Subscription cancellation initiated.
 */
billingRoutes.post("/cancel", authMiddleware, json, controller.cancel);

/**
 * @openapi
 * /api/v1/billing/change-plan:
 *   post:
 *     summary: Change or upgrade active plan
 *     tags:
 *       - Billing
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newPlanId
 *             properties:
 *               newPlanId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Plan change scheduled or executed.
 */
billingRoutes.post("/change-plan", authMiddleware, json, controller.changePlan);

/**
 * @openapi
 * /api/v1/billing/history:
 *   get:
 *     summary: Get user billing & invoice transaction history
 *     tags:
 *       - Billing
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Invoices and transaction history.
 */
billingRoutes.get("/history", authMiddleware, controller.getHistory);

/**
 * @openapi
 * /api/v1/billing/admin/reconcile:
 *   post:
 *     summary: Reconcile billing transactions (Admin only)
 *     tags:
 *       - Billing
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Billing reconciliation completed.
 */
billingRoutes.post(
    "/admin/reconcile",
    authMiddleware,
    json,
    requirePermission({
        module: PermissionModule.BILLING,
        action: PermissionAction.MANAGE,
        scope: "global",
    }),
    controller.reconcileAsAdmin,
);

export default billingRoutes;
