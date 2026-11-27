import { Router } from "express";
import { CurrencyController } from "../controllers/currency.controller.js";
import { createCurrencyValidation } from "../validations/createCurrency.validation.js";
import { updateCurrencyValidation } from "../validations/updateCurrency.validation.js";
import { getCurrencyValidation } from "../validations/getCurrency.validation.js";
import { changeCurrencyStatusValidation } from "../validations/changeCurrencyStatus.validation.js";
import { deleteCurrencyValidation } from "../validations/deleteCurrency.validation.js";
import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";

const currencyRoutes = Router();
const currencyController = new CurrencyController();

/**
 * @openapi
 * /api/v1/currencies/create:
 *   post:
 *     summary: Create a currency
 *     tags:
 *       - Currencies
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *               - symbol
 *               - numericCode
 *               - decimalPlaces
 *             properties:
 *               name:
 *                 type: string
 *                 example: US Dollar
 *               code:
 *                 type: string
 *                 example: USD
 *               symbol:
 *                 type: string
 *                 example: "$"
 *               numericCode:
 *                 type: string
 *                 example: "840"
 *               decimalPlaces:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       201:
 *         description: Currency created.
 */
currencyRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("name", "code", "symbol", "numericCode", "decimalPlaces"),
    createCurrencyValidation,
    currencyController.createCurrency,
);

/**
 * @openapi
 * /api/v1/currencies/getall:
 *   get:
 *     summary: List all currencies
 *     tags:
 *       - Currencies
 *     responses:
 *       200:
 *         description: Currencies list retrieved.
 */
currencyRoutes.get("/getall", currencyController.getCurrencies);

/**
 * @openapi
 * /api/v1/currencies/get/{id}:
 *   get:
 *     summary: Get currency by ID
 *     tags:
 *       - Currencies
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Currency details.
 */
currencyRoutes.get("/get", getCurrencyValidation, currencyController.getCurrencyById);

currencyRoutes.get(
    "/get/:id",
    requireRouteParam("id"),
    getCurrencyValidation,
    currencyController.getCurrencyById,
);

/**
 * @openapi
 * /api/v1/currencies/get/code/{code}:
 *   get:
 *     summary: Get currency by code
 *     tags:
 *       - Currencies
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Currency details.
 */
currencyRoutes.get("/get/code", getCurrencyValidation, currencyController.getCurrencyByCode);

currencyRoutes.get(
    "/get/code/:code",
    requireRouteParam("code"),
    getCurrencyValidation,
    currencyController.getCurrencyByCode,
);

/**
 * @openapi
 * /api/v1/currencies/update/{id}:
 *   put:
 *     summary: Update currency details
 *     tags:
 *       - Currencies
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
 *               symbol:
 *                 type: string
 *     responses:
 *       200:
 *         description: Currency updated.
 */
currencyRoutes.put(
    "/update",
    validateContentType("application/json"),
    requireBodyFields("id"),
    updateCurrencyValidation,
    currencyController.updateCurrency,
);

currencyRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    updateCurrencyValidation,
    currencyController.updateCurrency,
);

/**
 * @openapi
 * /api/v1/currencies/update/{id}/status:
 *   patch:
 *     summary: Update currency status
 *     tags:
 *       - Currencies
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
currencyRoutes.patch(
    "/update/status",
    validateContentType("application/json"),
    requireBodyFields("id", "isActive"),
    changeCurrencyStatusValidation,
    currencyController.changeCurrencyStatus,
);

currencyRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    requireRouteParam("id"),
    requireBodyFields("isActive"),
    changeCurrencyStatusValidation,
    currencyController.changeCurrencyStatus,
);

/**
 * @openapi
 * /api/v1/currencies/delete/{id}:
 *   delete:
 *     summary: Delete currency
 *     tags:
 *       - Currencies
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Currency deleted.
 */
currencyRoutes.delete(
    "/delete",
    requireBodyFields("id"),
    deleteCurrencyValidation,
    currencyController.deleteCurrency,
);

currencyRoutes.delete(
    "/delete/:id",
    requireRouteParam("id"),
    deleteCurrencyValidation,
    currencyController.deleteCurrency,
);

export default currencyRoutes;
