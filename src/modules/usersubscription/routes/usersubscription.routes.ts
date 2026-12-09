import { Router } from "express";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { requirePermission } from "../../permissions/middlewares/permission.middleware.js";
import { PermissionAction, PermissionModule } from "../../permissions/constants/permission.enums.js";
import { UserSubscriptionController } from "../controllers/usersubscription.controller.js";
import { getUserSubscriptionValidation } from "../validations/getUserSubscription.validation.js";
import {
    getAdminSubscriptionsValidation,
    getUserSubscriptionsValidation,
} from "../validations/getUserSubscriptions.validation.js";
import { changeSubscriptionPlanValidation } from "../validations/changeSubscriptionPlan.validation.js";
import {
    cancelSubscriptionValidation,
    undoSubscriptionCancellationValidation,
} from "../validations/cancelSubscription.validation.js";
import { reconcileSubscriptionsValidation } from "../validations/reconcileSubscriptions.validation.js";

const userSubscriptionRoutes = Router();
const controller = new UserSubscriptionController();
const json = validateContentType("application/json");
const adminPermission = (action: PermissionAction) =>
    requirePermission({
        module: PermissionModule.USER_SUBSCRIPTION,
        action,
        scope: "global",
    });

userSubscriptionRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/usersubscription/current:
 *   get:
 *     summary: Get current authenticated user's active subscription
 *     tags:
 *       - User Subscriptions
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Active subscription details.
 */
userSubscriptionRoutes.get(["/current", "/active"], controller.getCurrentSubscription);

/**
 * @openapi
 * /api/v1/usersubscription/status:
 *   get:
 *     summary: Get subscription status summary
 *     tags:
 *       - User Subscriptions
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Status summary retrieved.
 */
userSubscriptionRoutes.get("/status", controller.getSubscriptionStatus);

/**
 * @openapi
 * /api/v1/usersubscription/get/{id}:
 *   get:
 *     summary: Get user subscription by ID
 *     tags:
 *       - User Subscriptions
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
 *         description: Subscription details.
 */
userSubscriptionRoutes.get("/get/:id", getUserSubscriptionValidation, controller.getSubscriptionById);

/**
 * @openapi
 * /api/v1/usersubscription/getall:
 *   get:
 *     summary: List user subscription history
 *     tags:
 *       - User Subscriptions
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
 *     summary: Filter user subscription history
 *     tags:
 *       - User Subscriptions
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
userSubscriptionRoutes.get(
    ["/", "/getall", "/history", "/my"],
    getUserSubscriptionsValidation,
    controller.getUserSubscriptions,
);
userSubscriptionRoutes.post("/getall", json, getUserSubscriptionsValidation, controller.getUserSubscriptions);

/**
 * @openapi
 * /api/v1/usersubscription/change-plan:
 *   post:
 *     summary: Request plan change / upgrade
 *     tags:
 *       - User Subscriptions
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
 *     responses:
 *       200:
 *         description: Plan change requested.
 *   put:
 *     summary: Update subscription plan
 *     tags:
 *       - User Subscriptions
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
 *     responses:
 *       200:
 *         description: Plan updated.
 */
userSubscriptionRoutes.post(
    ["/create", "/change-plan"],
    json,
    changeSubscriptionPlanValidation,
    controller.requestPlanChange,
);
userSubscriptionRoutes.put(
    "/change-plan",
    json,
    changeSubscriptionPlanValidation,
    controller.requestPlanChange,
);

/**
 * @openapi
 * /api/v1/usersubscription/cancel:
 *   post:
 *     summary: Cancel subscription
 *     tags:
 *       - User Subscriptions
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
 *         description: Subscription cancellation scheduled.
 *   put:
 *     summary: Cancel subscription (PUT)
 *     tags:
 *       - User Subscriptions
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Subscription cancelled.
 */
userSubscriptionRoutes.post("/cancel", json, cancelSubscriptionValidation, controller.requestCancellation);
userSubscriptionRoutes.put("/cancel", json, cancelSubscriptionValidation, controller.requestCancellation);

/**
 * @openapi
 * /api/v1/usersubscription/undo-cancel:
 *   post:
 *     summary: Undo scheduled subscription cancellation
 *     tags:
 *       - User Subscriptions
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Cancellation reversed.
 *   put:
 *     summary: Undo scheduled cancellation (PUT)
 *     tags:
 *       - User Subscriptions
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Cancellation reversed.
 */
userSubscriptionRoutes.post(
    "/undo-cancel",
    json,
    undoSubscriptionCancellationValidation,
    controller.undoScheduledCancellation,
);
userSubscriptionRoutes.put(
    "/undo-cancel",
    json,
    undoSubscriptionCancellationValidation,
    controller.undoScheduledCancellation,
);

/**
 * @openapi
 * /api/v1/usersubscription/admin/getall:
 *   get:
 *     summary: Admin list all user subscriptions
 *     tags:
 *       - User Subscriptions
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
 *     summary: Admin filter all user subscriptions
 *     tags:
 *       - User Subscriptions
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
userSubscriptionRoutes.get(
    "/admin/getall",
    adminPermission(PermissionAction.READ),
    getAdminSubscriptionsValidation,
    controller.getAdminSubscriptions,
);
userSubscriptionRoutes.post(
    "/admin/getall",
    json,
    adminPermission(PermissionAction.READ),
    getAdminSubscriptionsValidation,
    controller.getAdminSubscriptions,
);

/**
 * @openapi
 * /api/v1/usersubscription/admin/get/{id}:
 *   get:
 *     summary: Admin get subscription by ID
 *     tags:
 *       - User Subscriptions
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
 *         description: Subscription details retrieved.
 */
userSubscriptionRoutes.get(
    "/admin/get/:id",
    getUserSubscriptionValidation,
    adminPermission(PermissionAction.READ),
    controller.getAdminSubscriptionById,
);

/**
 * @openapi
 * /api/v1/usersubscription/admin/reconcile:
 *   post:
 *     summary: Admin reconcile user subscriptions
 *     tags:
 *       - User Subscriptions
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Subscriptions reconciled successfully.
 */
userSubscriptionRoutes.post(
    "/admin/reconcile",
    json,
    adminPermission(PermissionAction.MANAGE),
    reconcileSubscriptionsValidation,
    controller.reconcileSubscriptions,
);

export default userSubscriptionRoutes;
