import swaggerJsdoc from "swagger-jsdoc";
import type { Options } from "swagger-jsdoc";
import path from "node:path";

const port = process.env.PORT || 5000;
const appUrl = process.env.APP_URL || `http://localhost:${port}`;

export const swaggerOptions: Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Sticky Ji API Documentation",
            version: "1.0.0",
            description:
                "Complete enterprise REST API documentation for the Sticky Ji productivity & note-taking SaaS platform. Features real-time multi-tenant workspaces, rich sticky notes, attachments via Cloudflare R2, BullMQ-backed OCR processing pipeline, RBAC permissions, audit logging, and subscription billing.",
            contact: {
                name: "Sticky Ji API Support",
                email: "hello@stickyji.com",
                url: "https://stickyji.com",
            },
            license: {
                name: "Proprietary",
                url: "https://stickyji.com/terms",
            },
        },
        servers: [
            {
                url: `http://localhost:${port}`,
                description: "Local Development Server",
            },
            {
                url: appUrl,
                description: "Configured Application URL",
            },
            {
                url: "https://api.stickyji.com",
                description: "Production Server",
            },
        ],
        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description:
                        "Enter your JWT Access Token (without 'Bearer ' prefix). You can obtain one by registering or logging in via /api/v1/auth/login or /api/v1/auth/register.",
                },
            },
            schemas: {
                ApiResponse: {
                    type: "object",
                    required: ["success", "message"],
                    properties: {
                        success: {
                            type: "boolean",
                            example: true,
                            description: "Indicates whether the request was successful.",
                        },
                        message: {
                            type: "string",
                            example: "Operation completed successfully.",
                            description: "Human-readable status or feedback message.",
                        },
                        data: {
                            type: "object",
                            description: "Payload data returned by the API.",
                        },
                    },
                },
                ApiErrorResponse: {
                    type: "object",
                    required: ["success", "message"],
                    properties: {
                        success: {
                            type: "boolean",
                            example: false,
                        },
                        message: {
                            type: "string",
                            example: "An error occurred while processing the request.",
                        },
                        error: {
                            type: "object",
                            nullable: true,
                            description: "Detailed error metadata or internal code.",
                        },
                    },
                },
                ValidationErrorResponse: {
                    type: "object",
                    required: ["success", "message"],
                    properties: {
                        success: {
                            type: "boolean",
                            example: false,
                        },
                        message: {
                            type: "string",
                            example: "Validation error",
                        },
                        error: {
                            type: "object",
                            properties: {
                                fields: {
                                    type: "array",
                                    items: { type: "string" },
                                    example: ["Field 'email' is required.", "Password must be at least 8 characters."],
                                },
                            },
                        },
                    },
                },
                PaginationMeta: {
                    type: "object",
                    required: ["page", "limit", "total", "totalPages"],
                    properties: {
                        page: { type: "integer", example: 1, description: "Current page index (1-based)." },
                        limit: { type: "integer", example: 20, description: "Number of records per page." },
                        total: { type: "integer", example: 145, description: "Total number of matching records." },
                        totalPages: { type: "integer", example: 8, description: "Total number of available pages." },
                    },
                },
                PaginatedResponse: {
                    type: "object",
                    required: ["success", "message", "data", "meta"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Records fetched successfully." },
                        data: {
                            type: "array",
                            items: { type: "object" },
                        },
                        meta: {
                            $ref: "#/components/schemas/PaginationMeta",
                        },
                    },
                },
                User: {
                    type: "object",
                    properties: {
                        id: { type: "string", example: "66e2c39d784a91a9b4d1b821" },
                        email: { type: "string", format: "email", example: "user@example.com" },
                        firstName: { type: "string", example: "Aditya" },
                        lastName: { type: "string", example: "Panchal" },
                        isEmailVerified: { type: "boolean", example: true },
                        status: { type: "string", enum: ["ACTIVE", "INACTIVE", "SUSPENDED"], example: "ACTIVE" },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" },
                    },
                },
            },
        },
        tags: [
            { name: "Authentication", description: "User registration, login, token refresh, password resets, and session management." },
            { name: "User Management", description: "Admin and account-level user creation, retrieval, updates, status toggling, and deletion." },
            { name: "User Profile", description: "User profile details, avatars, and personal information." },
            { name: "User Preference", description: "User-specific theme, notification, and display preferences." },
            { name: "Onboarding", description: "User onboarding flows, workspace bootstrap wizard, and readiness status." },
            { name: "Workspaces", description: "Multi-tenant workspace lifecycle, creation, settings, archiving, and trash/restore." },
            { name: "Workspace Folders", description: "Folders within workspaces to organize notes and resources." },
            { name: "Workspace Members", description: "Workspace team memberships, role assignments, and member management." },
            { name: "Workspace Member Invitations", description: "Workspace invite links, email invitations, acceptance, and revocation." },
            { name: "Sticky Notes", description: "Core sticky notes CRUD, ordering, status transitions, overdue processing, and trashing." },
            { name: "Sticky Note Columns", description: "Kanban columns for organizing notes within workspaces." },
            { name: "Sticky Note Attachments", description: "Cloudflare R2-backed file attachments for sticky notes." },
            { name: "Sticky Note Labels", description: "Colored tags and labels for categorizing sticky notes." },
            { name: "Sticky Note Checklists", description: "Checklists attached to sticky notes." },
            { name: "Sticky Note Checklist Items", description: "Individual checklist todo items with completion states." },
            { name: "Sticky Note Favorites", description: "Starring and favoriting sticky notes for quick access." },
            { name: "Sticky Note Assignees", description: "Assigning workspace team members to specific sticky notes." },
            { name: "Billing & Subscriptions", description: "Razorpay payment integration, subscriptions, invoices, and webhooks." },
            { name: "User Subscriptions", description: "User plan subscription status, plan upgrades, downgrades, and cancellation." },
            { name: "Subscription Usage", description: "Usage tracking and metering (storage, notes, members, OCR quota)." },
            { name: "Subscription Entitlements", description: "Feature gate enforcement and workspace limit entitlement checks." },
            { name: "Plans", description: "Subscription plans catalog, quotas, and tier configurations." },
            { name: "Plan Prices", description: "Pricing tiers, monthly/yearly billing amounts, and currency configurations." },
            { name: "Plan Features", description: "Mapping features and limits to subscription plans." },
            { name: "Features", description: "Platform feature flags and capability definitions." },
            { name: "Roles", description: "Global role definitions and security roles." },
            { name: "Permissions", description: "Granular permissions catalog and module-action matrix." },
            { name: "System Settings", description: "Global platform configuration, flags, and maintenance settings." },
            { name: "Audit Logs", description: "Security audit logs, system events, and mutation tracking." },
            { name: "Media Storage", description: "Presigned direct uploads to Cloudflare R2 and secure media management." },
            { name: "OCR Pipeline", description: "Asynchronous document OCR processing pipeline powered by Tesseract and BullMQ." },
            { name: "Countries", description: "Reference country list and metadata." },
            { name: "Currencies", description: "Reference currencies and exchange symbols." },
            { name: "Languages", description: "Supported user interface languages and locale configurations." },
            { name: "Timezones", description: "Reference world timezones and UTC offsets." },
        ],
    },
    apis: [
        "./src/routes/**/*.ts",
        "./src/modules/**/*.routes.ts",
        "./src/modules/**/*.swagger.ts",
        "./dist/routes/**/*.js",
        "./dist/modules/**/*.routes.js",
        "./dist/modules/**/*.swagger.js",
    ],
};

let cachedSpec: object | null = null;

export function getSwaggerSpec(): object {
    if (!cachedSpec || process.env.NODE_ENV !== "production") {
        cachedSpec = swaggerJsdoc(swaggerOptions);
    }
    return cachedSpec;
}

export const swaggerUiOptions = {
    customSiteTitle: "Sticky Ji API Docs",
    customCss: ".swagger-ui .topbar { display: none }",
    swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        docExpansion: "none",
        filter: true,
        showCommonExtensions: true,
    },
};
