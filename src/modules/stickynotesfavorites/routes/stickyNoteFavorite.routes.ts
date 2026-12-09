import { Router } from "express";
import { StickyNoteFavoriteController } from "../controllers/stickyNoteFavorite.controller.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { createStickyNoteFavoriteValidation } from "../validations/createStickyNoteFavorite.validation.js";
import { getStickyNoteFavoriteValidation } from "../validations/getStickyNoteFavorite.validation.js";
import { getStickyNoteFavoritesValidation } from "../validations/getStickyNoteFavorites.validation.js";
import { updateStickyNoteFavoriteStatusValidation } from "../validations/updateStickyNoteFavoriteStatus.validation.js";

const stickyNoteFavoriteRoutes = Router();
const stickyNoteFavoriteController = new StickyNoteFavoriteController();

stickyNoteFavoriteRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/stickynotefavorites/create:
 *   post:
 *     summary: Add a sticky note to user favorites
 *     tags:
 *       - Sticky Note Favorites
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - stickyNoteId
 *             properties:
 *               stickyNoteId:
 *                 type: string
 *                 example: "66e2c39d784a91a9b4d1b821"
 *     responses:
 *       201:
 *         description: Added to favorites.
 *       400:
 *         $ref: '#/components/schemas/ValidationErrorResponse'
 */
stickyNoteFavoriteRoutes.post(
    ["/", "/create"],
    validateContentType("application/json"),
    createStickyNoteFavoriteValidation,
    stickyNoteFavoriteController.createStickyNoteFavorite,
);

/**
 * @openapi
 * /api/v1/stickynotefavorites/get/{id}:
 *   get:
 *     summary: Get favorite entry by ID
 *     tags:
 *       - Sticky Note Favorites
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
 *         description: Favorite details retrieved.
 */
stickyNoteFavoriteRoutes.get(
    "/get/:id",
    getStickyNoteFavoriteValidation,
    stickyNoteFavoriteController.getStickyNoteFavoriteById,
);

/**
 * @openapi
 * /api/v1/stickynotefavorites/check/{stickyNoteId}:
 *   get:
 *     summary: Check if a sticky note is favorited by current user
 *     tags:
 *       - Sticky Note Favorites
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: stickyNoteId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Favorite status retrieved.
 */
stickyNoteFavoriteRoutes.get("/check/:stickyNoteId", stickyNoteFavoriteController.checkStickyNoteFavorite);

/**
 * @openapi
 * /api/v1/stickynotefavorites/getall:
 *   get:
 *     summary: Get all favorited sticky notes
 *     tags:
 *       - Sticky Note Favorites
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
 *     summary: Filter favorited sticky notes
 *     tags:
 *       - Sticky Note Favorites
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *               limit:
 *                 type: integer
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedResponse'
 */
stickyNoteFavoriteRoutes.get(
    ["/", "/getall"],
    getStickyNoteFavoritesValidation,
    stickyNoteFavoriteController.getStickyNoteFavorites,
);

stickyNoteFavoriteRoutes.post(
    ["/", "/getall"],
    validateContentType("application/json"),
    getStickyNoteFavoritesValidation,
    stickyNoteFavoriteController.getStickyNoteFavorites,
);

/**
 * @openapi
 * /api/v1/stickynotefavorites/status/{id}:
 *   put:
 *     summary: Update favorite status
 *     tags:
 *       - Sticky Note Favorites
 *     security:
 *       - BearerAuth: []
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
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *     responses:
 *       200:
 *         description: Favorite status updated.
 */
stickyNoteFavoriteRoutes.put(
    ["/status/:id", "/update/:id"],
    validateContentType("application/json"),
    updateStickyNoteFavoriteStatusValidation,
    stickyNoteFavoriteController.updateStickyNoteFavoriteStatus,
);

/**
 * @openapi
 * /api/v1/stickynotefavorites/trash/{id}:
 *   put:
 *     summary: Move favorite to trash
 *     tags:
 *       - Sticky Note Favorites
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
 *         description: Favorite moved to trash.
 */
stickyNoteFavoriteRoutes.put(
    "/trash/:id",
    getStickyNoteFavoriteValidation,
    stickyNoteFavoriteController.deleteStickyNoteFavorite,
);

/**
 * @openapi
 * /api/v1/stickynotefavorites/delete/{id}:
 *   delete:
 *     summary: Remove favorite permanently
 *     tags:
 *       - Sticky Note Favorites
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
 *         description: Favorite deleted.
 */
stickyNoteFavoriteRoutes.delete(
    "/delete/:id",
    getStickyNoteFavoriteValidation,
    stickyNoteFavoriteController.deleteStickyNoteFavorite,
);

/**
 * @openapi
 * /api/v1/stickynotefavorites/restore/{id}:
 *   put:
 *     summary: Restore favorite from trash
 *     tags:
 *       - Sticky Note Favorites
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
 *         description: Favorite restored.
 */
stickyNoteFavoriteRoutes.put(
    "/restore/:id",
    getStickyNoteFavoriteValidation,
    stickyNoteFavoriteController.restoreStickyNoteFavorite,
);

export default stickyNoteFavoriteRoutes;
