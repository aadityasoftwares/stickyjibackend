import { Router } from "express";

import { CountryController } from "../controllers/country.controller.js";

import { createCountryValidation } from "../validations/createCountry.validation.js";
import { updateCountryValidation } from "../validations/updateCountry.validation.js";
import { getCountryValidation } from "../validations/getCountry.validation.js";
import { changeCountryStatusValidation } from "../validations/changeCountryStatus.validation.js";
import { deleteCountryValidation } from "../validations/deleteCountry.validation.js";

import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";

const countryRoutes = Router();

const countryController = new CountryController();

/**
 * @openapi
 * /api/v1/countries/create:
 *   post:
 *     summary: Create a country
 *     tags:
 *       - Countries
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *               - alpha3Code
 *               - numericCode
 *               - dialCode
 *               - continent
 *               - currencyCode
 *             properties:
 *               name:
 *                 type: string
 *                 example: India
 *               code:
 *                 type: string
 *                 example: IN
 *               alpha3Code:
 *                 type: string
 *                 example: IND
 *               numericCode:
 *                 type: string
 *                 example: "356"
 *               dialCode:
 *                 type: string
 *                 example: "+91"
 *               continent:
 *                 type: string
 *                 example: AS
 *               currencyCode:
 *                 type: string
 *                 example: INR
 *     responses:
 *       201:
 *         description: Country created.
 */
countryRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("name", "code", "alpha3Code", "numericCode", "dialCode", "continent", "currencyCode"),
    createCountryValidation,
    countryController.createCountry,
);

/**
 * @openapi
 * /api/v1/countries/getall:
 *   get:
 *     summary: List all countries
 *     tags:
 *       - Countries
 *     responses:
 *       200:
 *         description: Countries list retrieved.
 */
countryRoutes.get("/getall", countryController.getCountries);

/**
 * @openapi
 * /api/v1/countries/get/{id}:
 *   get:
 *     summary: Get country by ID
 *     tags:
 *       - Countries
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Country details.
 */
countryRoutes.get("/get", getCountryValidation, countryController.getCountryById);

countryRoutes.get(
    "/get/:id",
    requireRouteParam("id"),
    getCountryValidation,
    countryController.getCountryById,
);

/**
 * @openapi
 * /api/v1/countries/get/code/{code}:
 *   get:
 *     summary: Get country by 2-letter ISO code
 *     tags:
 *       - Countries
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Country details.
 */
countryRoutes.get("/get/code", getCountryValidation, countryController.getCountryByCode);

countryRoutes.get(
    "/get/code/:code",
    requireRouteParam("code"),
    getCountryValidation,
    countryController.getCountryByCode,
);

/**
 * @openapi
 * /api/v1/countries/update/{id}:
 *   put:
 *     summary: Update country details
 *     tags:
 *       - Countries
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
 *         description: Country updated.
 */
countryRoutes.put(
    "/update",
    validateContentType("application/json"),
    requireBodyFields("id"),
    updateCountryValidation,
    countryController.updateCountry,
);

countryRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    updateCountryValidation,
    countryController.updateCountry,
);

/**
 * @openapi
 * /api/v1/countries/update/{id}/status:
 *   patch:
 *     summary: Update country active status
 *     tags:
 *       - Countries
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
countryRoutes.patch(
    "/update/status",
    validateContentType("application/json"),
    requireBodyFields("id", "isActive"),
    changeCountryStatusValidation,
    countryController.changeCountryStatus,
);

countryRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    requireRouteParam("id"),
    requireBodyFields("isActive"),
    changeCountryStatusValidation,
    countryController.changeCountryStatus,
);

/**
 * @openapi
 * /api/v1/countries/delete/{id}:
 *   delete:
 *     summary: Delete country
 *     tags:
 *       - Countries
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Country deleted.
 */
countryRoutes.delete(
    "/delete",
    requireBodyFields("id"),
    deleteCountryValidation,
    countryController.deleteCountry,
);

countryRoutes.delete(
    "/delete/:id",
    requireRouteParam("id"),
    deleteCountryValidation,
    countryController.deleteCountry,
);

export default countryRoutes;
