import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { createCorsOptions } from "./config/cors.config.js";
import { getSwaggerSpec, swaggerUiOptions } from "./config/swagger.config.js";

import appRoutes from "./routes/app.routes.js";
import ocrRoutes from "./modules/ocr/routes/ocr.routes.js";
import { errorMiddleware } from "./middlewares/error/error.middleware.js";
import { savePerformanceMiddleware } from "./utils/savePerformance.util.js";

const app = express();
app.use(savePerformanceMiddleware);

/**
 * Security
 */
app.use(
    helmet({
        contentSecurityPolicy: false,
    }),
);
app.use(cookieParser());

app.use(cors(createCorsOptions()));

/**
 * Performance
 */
app.use(compression());

/**
 * Body parsing
 */
app.use(
    express.json({
        verify: (req: any, _res, buf) => {
            req.rawBody = buf;
        },
    }),
);
app.use(express.urlencoded({ extended: true }));

/**
 * Swagger API Documentation
 */
app.get("/api-docs.json", (_req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(getSwaggerSpec());
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(getSwaggerSpec(), swaggerUiOptions));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(getSwaggerSpec(), swaggerUiOptions));

/**
 * Routes
 */
app.use("/api/v1", appRoutes);
app.use("/api/ocr", ocrRoutes);
app.use(errorMiddleware);

export default app;
