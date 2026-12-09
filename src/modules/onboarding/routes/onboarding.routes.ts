import { Router } from "express";
import { authMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { OnboardingController } from "../controllers/onboarding.controller.js";
import { initialSetupValidation } from "../validations/initialSetup.schema.js";

const onboardingRoutes = Router();
const onboardingController = new OnboardingController();

onboardingRoutes.use(authMiddleware);

/**
 * @openapi
 * /api/v1/onboarding/status:
 *   get:
 *     summary: Check user onboarding status
 *     description: Checks if the authenticated user has workspaces, folders, or needs initial onboarding setup.
 *     tags:
 *       - Onboarding
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Onboarding status retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Onboarding status retrieved successfully.
 *                 data:
 *                   type: object
 *                   properties:
 *                     hasWorkspaces:
 *                       type: boolean
 *                       example: true
 *                     hasFolders:
 *                       type: boolean
 *                       example: true
 *                     requiresOnboarding:
 *                       type: boolean
 *                       example: false
 */
onboardingRoutes.get(["/status", "/check"], onboardingController.getOnboardingStatus);

/**
 * @openapi
 * /api/v1/onboarding/initial-setup:
 *   post:
 *     summary: Complete initial workspace setup wizard
 *     description: Bootstraps initial workspace, folder, and sample notes for a new user.
 *     tags:
 *       - Onboarding
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - workspaceName
 *             properties:
 *               workspaceName:
 *                 type: string
 *                 example: My Personal Space
 *               folderName:
 *                 type: string
 *                 example: General
 *     responses:
 *       201:
 *         description: Initial onboarding completed successfully.
 */
onboardingRoutes.post(
    ["/initial-setup", "/initialize"],
    validateContentType("application/json"),
    initialSetupValidation,
    onboardingController.initialSetup,
);

export default onboardingRoutes;
