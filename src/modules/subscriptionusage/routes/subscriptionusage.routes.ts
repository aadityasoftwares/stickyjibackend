import { Router } from "express";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { SubscriptionUsageController } from "../controllers/subscriptionusage.controller.js";
import { getSubscriptionUsageValidation } from "../validations/getSubscriptionUsage.validation.js";
import { getWorkspaceUsageValidation } from "../validations/getWorkspaceUsage.validation.js";
import { getSubscriptionUsageListValidation } from "../validations/getSubscriptionUsageList.validation.js";
import { reconcileSubscriptionUsageValidation } from "../validations/reconcileSubscriptionUsage.validation.js";

const subscriptionUsageRoutes = Router();
const controller = new SubscriptionUsageController();
const json = validateContentType("application/json");
const adminPermission = (action: PermissionAction) =>
    requirePermission({
        module: PermissionModule.SUBSCRIPTION_USAGE,
        action,
        scope: "global",
    });

subscriptionUsageRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/subscriptionusage/me:
 *   get:
 *     summary: Get current authenticated user's subscription usage
 *     tags:
 *       - Subscription Usage
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Usage metrics retrieved.
 */
subscriptionUsageRoutes.get(["/me", "/current"], getSubscriptionUsageValidation, controller.getMyUsage);

/**
 * @openapi
 * /api/v1/subscriptionusage/summary:
 *   get:
 *     summary: Get usage summary across active limits
 *     tags:
 *       - Subscription Usage
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Usage summary.
 */
subscriptionUsageRoutes.get("/summary", getSubscriptionUsageValidation, controller.getSummary);

/**
 * @openapi
 * /api/v1/subscriptionusage/workspace/{workspaceId}:
 *   get:
 *     summary: Get subscription usage for a specific workspace
 *     tags:
 *       - Subscription Usage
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
 *         description: Workspace usage details.
 */
subscriptionUsageRoutes.get(
    "/workspace/:workspaceId",
    getWorkspaceUsageValidation,
    controller.getWorkspaceUsage,
);

/**
 * @openapi
 * /api/v1/subscriptionusage/admin/getall:
 *   get:
 *     summary: Admin list subscription usages
 *     tags:
 *       - Subscription Usage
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
 *     summary: Admin filter subscription usages
 *     tags:
 *       - Subscription Usage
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
subscriptionUsageRoutes.get(
    "/admin/getall",
    adminPermission(PermissionAction.READ),
    getSubscriptionUsageListValidation,
    controller.getAdminUsageList,
);
subscriptionUsageRoutes.post(
    "/admin/getall",
    json,
    adminPermission(PermissionAction.READ),
    getSubscriptionUsageListValidation,
    controller.getAdminUsageList,
);

subscriptionUsageRoutes.get(
    "/getall",
    adminPermission(PermissionAction.READ),
    getSubscriptionUsageListValidation,
    controller.getAdminUsageList,
);
subscriptionUsageRoutes.post(
    "/getall",
    json,
    adminPermission(PermissionAction.READ),
    getSubscriptionUsageListValidation,
    controller.getAdminUsageList,
);

/**
 * @openapi
 * /api/v1/subscriptionusage/admin/reconcile:
 *   post:
 *     summary: Admin reconcile usage counts
 *     tags:
 *       - Subscription Usage
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Usage reconciled successfully.
 */
subscriptionUsageRoutes.post(
    "/admin/reconcile",
    json,
    adminPermission(PermissionAction.MANAGE),
    reconcileSubscriptionUsageValidation,
    controller.reconcileUsage,
);
subscriptionUsageRoutes.post(
    "/reconcile",
    json,
    adminPermission(PermissionAction.MANAGE),
    reconcileSubscriptionUsageValidation,
    controller.reconcileUsage,
);

export default subscriptionUsageRoutes;
