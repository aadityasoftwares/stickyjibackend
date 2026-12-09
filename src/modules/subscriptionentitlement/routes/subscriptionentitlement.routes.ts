import { Router } from "express";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { SubscriptionEntitlementController } from "../controllers/subscriptionentitlement.controller.js";
import { getSubscriptionEntitlementsValidation } from "../validations/getSubscriptionEntitlements.validation.js";
import { checkSubscriptionEntitlementValidation } from "../validations/checkSubscriptionEntitlement.validation.js";

const subscriptionEntitlementRoutes = Router();
const controller = new SubscriptionEntitlementController();

subscriptionEntitlementRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/subscriptionentitlement/me:
 *   get:
 *     summary: Get entitlements and limits for current user
 *     tags:
 *       - Subscription Entitlements
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Entitlements retrieved.
 */
subscriptionEntitlementRoutes.get("/me", getSubscriptionEntitlementsValidation, controller.getMyEntitlements);

/**
 * @openapi
 * /api/v1/subscriptionentitlement/summary:
 *   get:
 *     summary: Get entitlement summary
 *     tags:
 *       - Subscription Entitlements
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Summary retrieved.
 */
subscriptionEntitlementRoutes.get("/summary", getSubscriptionEntitlementsValidation, controller.getSummary);

/**
 * @openapi
 * /api/v1/subscriptionentitlement/check:
 *   post:
 *     summary: Check whether an action or resource is allowed under entitlements
 *     tags:
 *       - Subscription Entitlements
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - featureCode
 *             properties:
 *               featureCode:
 *                 type: string
 *                 example: "MAX_STICKY_NOTES"
 *     responses:
 *       200:
 *         description: Availability check result.
 */
subscriptionEntitlementRoutes.post(
    "/check",
    validateContentType("application/json"),
    checkSubscriptionEntitlementValidation,
    controller.checkResourceAvailability,
);

/**
 * @openapi
 * /api/v1/subscriptionentitlement/workspace/{workspaceId}:
 *   get:
 *     summary: Get entitlements for a workspace
 *     tags:
 *       - Subscription Entitlements
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: workspaceId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Workspace entitlements retrieved.
 */
subscriptionEntitlementRoutes.get("/workspace/:workspaceId", controller.getWorkspaceEntitlements);

/**
 * @openapi
 * /api/v1/subscriptionentitlement/workspace/{workspaceId}/folders:
 *   get:
 *     summary: Get workspace folder entitlements
 *     tags:
 *       - Subscription Entitlements
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: workspaceId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Folder entitlements retrieved.
 */
subscriptionEntitlementRoutes.get(
    "/workspace/:workspaceId/folders",
    controller.getWorkspaceFolderEntitlements,
);

export default subscriptionEntitlementRoutes;
