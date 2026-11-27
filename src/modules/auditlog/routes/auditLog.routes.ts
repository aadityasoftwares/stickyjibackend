import { Router } from "express";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { AuditLogController } from "../controllers/auditLog.controller.js";
import { getAuditLogValidation } from "../validations/getAuditLog.validation.js";
import { getAuditLogsValidation } from "../validations/getAuditLogs.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";

const auditLogRoutes = Router();
const auditLogController = new AuditLogController();
auditLogRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/auditlogs/getall:
 *   get:
 *     summary: List all audit log entries
 *     tags:
 *       - Audit Logs
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 20
 *       - name: action
 *         in: query
 *         schema:
 *           type: string
 *       - name: module
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedResponse'
 */
auditLogRoutes.get("/getall", getAuditLogsValidation, auditLogController.getAll);

/**
 * @openapi
 * /api/v1/auditlogs/get/{id}:
 *   get:
 *     summary: Get audit log entry by ID
 *     tags:
 *       - Audit Logs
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
 *         description: Audit log details.
 *       404:
 *         description: Audit log not found.
 */
auditLogRoutes.get("/get/:id", requireRouteParam("id"), getAuditLogValidation, auditLogController.getById);

export default auditLogRoutes;
