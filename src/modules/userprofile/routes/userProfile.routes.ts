import { Router } from "express";

import { UserProfileController } from "../controllers/userProfile.controller.js";
import { createUserProfileValidation } from "../validations/createUserProfile.validation.js";
import { updateUserProfileValidation } from "../validations/updateUserProfile.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { getUserProfileValidation } from "../validations/getUserProfile.validation.js";
import {
    setProfileImageValidation,
    requestProfileImageUploadValidation,
} from "../validations/profileImage.validation.js";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";

const userProfileRoutes = Router();
const userProfileController = new UserProfileController();

/**
 * @openapi
 * /api/v1/userprofile/create:
 *   post:
 *     summary: Create user profile
 *     description: Creates personal profile information for authenticated user.
 *     tags:
 *       - User Profile
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: Aditya
 *               lastName:
 *                 type: string
 *                 example: Panchal
 *               bio:
 *                 type: string
 *                 example: Product engineer & founder
 *               timezone:
 *                 type: string
 *                 example: Asia/Kolkata
 *               language:
 *                 type: string
 *                 example: en
 *     responses:
 *       201:
 *         description: Profile created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
userProfileRoutes.post(
    "/create",
    authMiddleware,
    validateContentType("application/json"),
    createUserProfileValidation,
    userProfileController.createProfile,
);

/**
 * @openapi
 * /api/v1/userprofile/me:
 *   get:
 *     summary: Get current authenticated user's profile
 *     tags:
 *       - User Profile
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile fetched successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
userProfileRoutes.get("/me", authMiddleware, getUserProfileValidation, userProfileController.getMyProfile);

/**
 * @openapi
 * /api/v1/userprofile/image:
 *   get:
 *     summary: Get current user's profile image
 *     tags:
 *       - User Profile
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile image URL retrieved.
 *   post:
 *     summary: Set profile image directly
 *     tags:
 *       - User Profile
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mediaId
 *             properties:
 *               mediaId:
 *                 type: string
 *                 example: 66e2c39d784a91a9b4d1b821
 *     responses:
 *       200:
 *         description: Profile image updated.
 *   delete:
 *     summary: Remove profile image
 *     tags:
 *       - User Profile
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile image removed.
 */
userProfileRoutes.get("/image", authMiddleware, userProfileController.getMyProfileImage);
userProfileRoutes.post(
    "/image",
    authMiddleware,
    validateContentType("application/json"),
    setProfileImageValidation,
    userProfileController.setProfileImage,
);

/**
 * @openapi
 * /api/v1/userprofile/image/upload-request:
 *   post:
 *     summary: Request presigned URL to upload profile avatar
 *     description: Returns a presigned Cloudflare R2 upload URL and storage key for uploading profile image.
 *     tags:
 *       - User Profile
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fileName
 *               - mimeType
 *               - size
 *             properties:
 *               fileName:
 *                 type: string
 *                 example: avatar.png
 *               mimeType:
 *                 type: string
 *                 example: image/png
 *               size:
 *                 type: integer
 *                 example: 1048576
 *     responses:
 *       201:
 *         description: Presigned upload URL generated.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
userProfileRoutes.post(
    "/image/upload-request",
    authMiddleware,
    validateContentType("application/json"),
    requestProfileImageUploadValidation,
    userProfileController.requestProfileImageUpload,
);

userProfileRoutes.delete("/image", authMiddleware, userProfileController.removeProfileImage);
userProfileRoutes.delete("/image/:id", authMiddleware, userProfileController.removeProfileImage);

/**
 * @openapi
 * /api/v1/userprofile/update:
 *   put:
 *     summary: Update current user's profile
 *     tags:
 *       - User Profile
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               bio:
 *                 type: string
 *               timezone:
 *                 type: string
 *               language:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully.
 */
userProfileRoutes.put(
    "/update",
    authMiddleware,
    validateContentType("application/json"),
    updateUserProfileValidation,
    userProfileController.updateMyProfile,
);

/**
 * @openapi
 * /api/v1/userprofile/get/{id}:
 *   get:
 *     summary: Get profile by user ID
 *     tags:
 *       - User Profile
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
 *         description: Profile retrieved.
 *       404:
 *         description: Profile not found.
 */
userProfileRoutes.get(
    "/get/:id",
    authMiddleware,
    getUserProfileValidation,
    userProfileController.getProfileById,
);

/**
 * @openapi
 * /api/v1/userprofile/update/{id}:
 *   put:
 *     summary: Update user profile by ID (Admin)
 *     tags:
 *       - User Profile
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
 *     responses:
 *       200:
 *         description: Profile updated.
 */
userProfileRoutes.put(
    "/update/:id",
    authMiddleware,
    validateContentType("application/json"),
    updateUserProfileValidation,
    userProfileController.updateProfile,
);

/**
 * @openapi
 * /api/v1/userprofile/getall:
 *   get:
 *     summary: List all user profiles
 *     tags:
 *       - User Profile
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
 *         description: Profiles list retrieved.
 */
userProfileRoutes.get("/getall", authMiddleware, userProfileController.getProfiles);

export default userProfileRoutes;
