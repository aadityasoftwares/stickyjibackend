import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { registerValidation } from "../validations/register.validation.js";
import { loginValidation } from "../validations/login.validation.js";
import { refreshTokenValidation } from "../validations/refreshToken.validation.js";
import { verifyEmailValidation } from "../validations/verifyEmail.validation.js";
import { resendVerificationValidation } from "../validations/resendVerification.validation.js";
import { forgotPasswordValidation } from "../validations/forgotPassword.validation.js";
import { resetPasswordValidation } from "../validations/resetPassword.validation.js";
import { changePasswordValidation } from "../validations/changePassword.validation.js";
import { requireBodyFields } from "../../../utils/validations/validateBody.validation.js";
import { validateContentType } from "../../../utils/validations/validateContentType.js";
import { authMiddleware, logoutAuthMiddleware } from "../../../middlewares/authmiddleware/auth.middleware.js";

const authRoutes = Router();
const authController = new AuthController();

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new user account
 *     description: Creates a new user profile with credentials, assigns default workspace and free tier subscription, sets refresh token cookie, and sends welcome email.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 example: SecureP@ssw0rd!
 *               phone:
 *                 type: string
 *                 example: "+1234567890"
 *               termsAccepted:
 *                 type: boolean
 *                 default: true
 *               privacyPolicyAccepted:
 *                 type: boolean
 *                 default: true
 *               deviceId:
 *                 type: string
 *                 example: dev_ios_abc123
 *               deviceName:
 *                 type: string
 *                 example: iPhone 15 Pro
 *               sessionType:
 *                 type: string
 *                 enum: [WEB, MOBILE, TABLET, DESKTOP]
 *                 default: WEB
 *     responses:
 *       201:
 *         description: User registered successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Validation error or email already in use.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 */
authRoutes.post(
    "/register",
    validateContentType("application/json"),
    requireBodyFields("email", "password"),
    registerValidation,
    authController.register,
);

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     summary: User login authentication
 *     description: Authenticates user credentials, creates an active session, issues a JWT access token, and sets a secure HTTP-only refresh token cookie.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: SecureP@ssw0rd!
 *               deviceId:
 *                 type: string
 *                 example: dev_web_xyz
 *               deviceName:
 *                 type: string
 *                 example: Chrome on Windows
 *               sessionType:
 *                 type: string
 *                 enum: [WEB, MOBILE, TABLET, DESKTOP]
 *                 default: WEB
 *     responses:
 *       200:
 *         description: Login successful.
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
 *                   example: Login successful.
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid credentials or missing required fields.
 *       401:
 *         description: Incorrect email or password.
 */
authRoutes.post(
    "/login",
    validateContentType("application/json"),
    requireBodyFields("email", "password"),
    loginValidation,
    authController.login,
);

/**
 * @openapi
 * /api/v1/auth/refreshtoken:
 *   post:
 *     summary: Refresh JWT access token
 *     description: Rotates and exchanges the refresh token stored in the HTTP-only cookie for a fresh access token.
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: Token refreshed successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Invalid or expired refresh token.
 */
authRoutes.post("/refreshtoken", authController.refreshToken);

/**
 * @openapi
 * /api/v1/auth/verifyemail:
 *   post:
 *     summary: Verify email address
 *     description: Validates email verification token sent to user upon registration.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 example: 4a2b9c8d-e0f1-4234-5678-9abcdef01234
 *     responses:
 *       200:
 *         description: Email verified successfully.
 *       400:
 *         description: Invalid or expired verification token.
 */
authRoutes.post(
    "/verifyemail",
    validateContentType("application/json"),
    requireBodyFields("token"),
    verifyEmailValidation,
    authController.verifyEmail,
);

/**
 * @openapi
 * /api/v1/auth/resendverification:
 *   post:
 *     summary: Resend email verification link
 *     description: Generates a new verification token and sends it to the specified email address if unverified.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: Verification email sent.
 *       400:
 *         description: Email already verified or invalid.
 */
authRoutes.post(
    "/resendverification",
    validateContentType("application/json"),
    requireBodyFields("email"),
    resendVerificationValidation,
    authController.resendVerificationEmail,
);

/**
 * @openapi
 * /api/v1/auth/forgotpassword:
 *   post:
 *     summary: Request password reset link
 *     description: Sends a secure password reset link to user's registered email address.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: Password reset email sent.
 *       400:
 *         description: Invalid email format.
 */
authRoutes.post(
    "/forgotpassword",
    validateContentType("application/json"),
    requireBodyFields("email"),
    forgotPasswordValidation,
    authController.forgotPassword,
);

/**
 * @openapi
 * /api/v1/auth/resetpassword:
 *   post:
 *     summary: Reset password with token
 *     description: Updates password using the token received in the reset email.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - password
 *             properties:
 *               token:
 *                 type: string
 *                 example: 9a8b7c6d-5e4f-3210-fedc-ba9876543210
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 example: NewSecureP@ssw0rd!
 *     responses:
 *       200:
 *         description: Password reset successfully.
 *       400:
 *         description: Invalid token or password format.
 */
authRoutes.post(
    "/resetpassword",
    validateContentType("application/json"),
    requireBodyFields("token", "password"),
    resetPasswordValidation,
    authController.resetPassword,
);

/**
 * @openapi
 * /api/v1/auth/changepassword:
 *   post:
 *     summary: Change user password
 *     description: Allows authenticated user to update their account password by verifying current password.
 *     tags:
 *       - Authentication
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 format: password
 *                 example: OldP@ssw0rd!
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 example: NewP@ssw0rd123!
 *     responses:
 *       200:
 *         description: Password changed successfully.
 *       400:
 *         description: Incorrect current password or invalid new password.
 *       401:
 *         description: Unauthorized.
 */
authRoutes.post(
    "/changepassword",
    authMiddleware,
    validateContentType("application/json"),
    requireBodyFields("currentPassword", "newPassword"),
    changePasswordValidation,
    authController.changePassword,
);

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     summary: Logout current session (POST)
 *     description: Invalidates active session and clears refresh token cookie.
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: Logged out successfully.
 *   get:
 *     summary: Logout current session (GET)
 *     description: Invalidates active session and clears refresh token cookie.
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: Logged out successfully.
 */
authRoutes.post("/logout", logoutAuthMiddleware, authController.logout);
authRoutes.get("/logout", logoutAuthMiddleware, authController.logout);

/**
 * @openapi
 * /api/v1/auth/logoutall:
 *   post:
 *     summary: Terminate all active sessions
 *     description: Revokes all sessions for the authenticated user across all devices.
 *     tags:
 *       - Authentication
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All sessions logged out successfully.
 *       401:
 *         description: Unauthorized.
 */
authRoutes.post("/logoutall", authMiddleware, authController.logoutAll);

/**
 * @openapi
 * /api/v1/auth/sessions:
 *   get:
 *     summary: Get all active login sessions
 *     description: Retrieves list of active sessions with device and IP metadata for authenticated user.
 *     tags:
 *       - Authentication
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Active sessions retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Unauthorized.
 */
authRoutes.get("/sessions", authMiddleware, authController.getSessions);

export default authRoutes;
