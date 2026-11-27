import { Router } from "express";
import { LanguageController } from "../controllers/language.controller.js";
import { createLanguageValidation } from "../validations/createLanguage.validation.js";
import { updateLanguageValidation } from "../validations/updateLanguage.validation.js";
import { getLanguageValidation } from "../validations/getLanguage.validation.js";
import { changeLanguageStatusValidation } from "../validations/changeLanguageStatus.validation.js";
import { deleteLanguageValidation } from "../validations/deleteLanguage.validation.js";

import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { requireRouteParam } from "../../../utils/validations/validateParam.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";

const languageRoutes = Router();

const languageController = new LanguageController();

/**
 * @openapi
 * /api/v1/languages/create:
 *   post:
 *     summary: Create a language
 *     tags:
 *       - Languages
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - nativeName
 *               - code
 *               - locale
 *             properties:
 *               name:
 *                 type: string
 *                 example: English
 *               nativeName:
 *                 type: string
 *                 example: English
 *               code:
 *                 type: string
 *                 example: en
 *               locale:
 *                 type: string
 *                 example: en-US
 *     responses:
 *       201:
 *         description: Language created.
 */
languageRoutes.post(
    "/create",
    validateContentType("application/json"),
    requireBodyFields("name", "nativeName", "code", "locale"),
    createLanguageValidation,
    languageController.createLanguage,
);

/**
 * @openapi
 * /api/v1/languages/getall:
 *   get:
 *     summary: List all languages
 *     tags:
 *       - Languages
 *     responses:
 *       200:
 *         description: Languages list retrieved.
 */
languageRoutes.get("/getall", languageController.getLanguages);

/**
 * @openapi
 * /api/v1/languages/get/{id}:
 *   get:
 *     summary: Get language by ID
 *     tags:
 *       - Languages
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Language details.
 */
languageRoutes.get("/get", getLanguageValidation, languageController.getLanguageById);

languageRoutes.get(
    "/get/:id",
    requireRouteParam("id"),
    getLanguageValidation,
    languageController.getLanguageById,
);

/**
 * @openapi
 * /api/v1/languages/get/code/{code}:
 *   get:
 *     summary: Get language by code
 *     tags:
 *       - Languages
 *     parameters:
 *       - name: code
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Language details.
 */
languageRoutes.get("/get/code", getLanguageValidation, languageController.getLanguageByCode);

languageRoutes.get(
    "/get/code/:code",
    requireRouteParam("code"),
    getLanguageValidation,
    languageController.getLanguageByCode,
);

/**
 * @openapi
 * /api/v1/languages/update/{id}:
 *   put:
 *     summary: Update language
 *     tags:
 *       - Languages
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
 *         description: Language updated.
 */
languageRoutes.put(
    "/update",
    validateContentType("application/json"),
    requireBodyFields("id"),
    updateLanguageValidation,
    languageController.updateLanguage,
);

languageRoutes.put(
    "/update/:id",
    validateContentType("application/json"),
    requireRouteParam("id"),
    updateLanguageValidation,
    languageController.updateLanguage,
);

/**
 * @openapi
 * /api/v1/languages/update/{id}/status:
 *   patch:
 *     summary: Update language status
 *     tags:
 *       - Languages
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
languageRoutes.patch(
    "/update/status",
    validateContentType("application/json"),
    requireBodyFields("id", "isActive"),
    changeLanguageStatusValidation,
    languageController.changeLanguageStatus,
);

languageRoutes.patch(
    "/update/:id/status",
    validateContentType("application/json"),
    requireRouteParam("id"),
    requireBodyFields("isActive"),
    changeLanguageStatusValidation,
    languageController.changeLanguageStatus,
);

/**
 * @openapi
 * /api/v1/languages/delete/{id}:
 *   delete:
 *     summary: Delete language
 *     tags:
 *       - Languages
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Language deleted.
 */
languageRoutes.delete(
    "/delete",
    requireBodyFields("id"),
    deleteLanguageValidation,
    languageController.deleteLanguage,
);

languageRoutes.delete(
    "/delete/:id",
    requireRouteParam("id"),
    deleteLanguageValidation,
    languageController.deleteLanguage,
);

export default languageRoutes;
