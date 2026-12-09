import { Router } from "express";
import { TimezoneController } from "../controllers/timezone.controller.js";
import { createTimezoneValidation } from "../validations/createTimezone.validation.js";
import { updateTimezoneValidation } from "../validations/updateTimezone.validation.js";
import { getTimezoneValidation } from "../validations/getTimezone.validation.js";
import { changeTimezoneStatusValidation } from "../validations/changeTimezoneStatus.validation.js";
import { deleteTimezoneValidation } from "../validations/deleteTimezone.validation.js";
import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";

const timezoneRoutes = Router();
const timezoneController = new TimezoneController();

/**
 * @openapi
 * /api/v1/timezones/create:
 *   post:
 *     summary: Create a timezone entry
 *     tags:
 *       - Timezones
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *               - countryCode
 *               - utcOffset
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Asia/Kolkata"
 *               code:
 *                 type: string
 *                 example: "IST"
 *               countryCode:
 *                 type: string
 *                 example: "IN"
 *               utcOffset:
 *                 type: string
 *                 example: "+05:30"
 *     responses:
 *       201:
 *         description: Timezone created.
 */
timezoneRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("name", "code", "countryCode", "utcOffset"),
    createTimezoneValidation,
    timezoneController.createTimezone,
);

/**
 * @openapi
 * /api/v1/timezones/getall:
 *   get:
 *     summary: List all timezones
 *     tags:
 *       - Timezones
 *     responses:
 *       200:
 *         description: Timezones list retrieved.
 */
timezoneRoutes.get("/getall", timezoneController.getTimezones);

/**
 * @openapi
 * /api/v1/timezones/get/{id}:
 *   get:
 *     summary: Get timezone by ID
 *     tags:
 *       - Timezones
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Timezone details.
 */
timezoneRoutes.get("/get", getTimezoneValidation, timezoneController.getTimezoneById);

timezoneRoutes.get(
    "/get/:id",
    requireRouteParam("id"),
    getTimezoneValidation,
    timezoneController.getTimezoneById,
);

/**
 * @openapi
 * /api/v1/timezones/get/code/{code}:
 *   get:
 *     summary: Get timezone by code
 *     tags:
 *       - Timezones
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Timezone details.
 */
timezoneRoutes.get("/get/code", getTimezoneValidation, timezoneController.getTimezoneByCode);

/**
 * @openapi
 * /api/v1/timezones/get/country/{countryCode}:
 *   get:
 *     summary: Get timezones by country code
 *     tags:
 *       - Timezones
 *     parameters:
 *       - name: countryCode
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Timezones for country.
 */
timezoneRoutes.get(
    "/get/country/:countryCode",
    requireRouteParam("countryCode"),
    timezoneController.getTimezonesByCountry,
);

/**
 * @openapi
 * /api/v1/timezones/update/{id}:
 *   put:
 *     summary: Update timezone
 *     tags:
 *       - Timezones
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
 *     responses:
 *       200:
 *         description: Timezone updated.
 */
timezoneRoutes.put(
    "/update",
    validateContentType("application/json"),
    requireBodyFields("id"),
    updateTimezoneValidation,
    timezoneController.updateTimezone,
);

timezoneRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    updateTimezoneValidation,
    timezoneController.updateTimezone,
);

/**
 * @openapi
 * /api/v1/timezones/update/{id}/status:
 *   patch:
 *     summary: Update timezone status
 *     tags:
 *       - Timezones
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
timezoneRoutes.patch(
    "/update/status",
    validateContentType("application/json"),
    requireBodyFields("id", "isActive"),
    changeTimezoneStatusValidation,
    timezoneController.changeTimezoneStatus,
);

timezoneRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    requireRouteParam("id"),
    requireBodyFields("isActive"),
    changeTimezoneStatusValidation,
    timezoneController.changeTimezoneStatus,
);

/**
 * @openapi
 * /api/v1/timezones/delete/{id}:
 *   delete:
 *     summary: Delete timezone
 *     tags:
 *       - Timezones
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Timezone deleted.
 */
timezoneRoutes.delete(
    "/delete",
    requireBodyFields("id"),
    deleteTimezoneValidation,
    timezoneController.deleteTimezone,
);

timezoneRoutes.delete(
    "/delete/:id",
    requireRouteParam("id"),
    deleteTimezoneValidation,
    timezoneController.deleteTimezone,
);

export default timezoneRoutes;
