import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import app from "../src/app.ts";
import { getSwaggerSpec } from "../src/config/swagger.config.ts";

test("1. Swagger spec generation compiles and matches OpenAPI 3.0", () => {
    const spec = getSwaggerSpec();
    assert.equal(spec.openapi, "3.0.0");
    assert.equal(spec.info.title, "Sticky Ji API Documentation");
    assert.ok(spec.components?.securitySchemes?.BearerAuth, "BearerAuth security scheme must be present");
    assert.ok(spec.components?.schemas?.ApiResponse, "ApiResponse schema must be present");
    assert.ok(spec.components?.schemas?.ApiErrorResponse, "ApiErrorResponse schema must be present");
    assert.ok(spec.components?.schemas?.ValidationErrorResponse, "ValidationErrorResponse schema must be present");
    assert.ok(spec.components?.schemas?.PaginationMeta, "PaginationMeta schema must be present");
    assert.ok(spec.components?.schemas?.PaginatedResponse, "PaginatedResponse schema must be present");
    assert.ok(spec.components?.schemas?.User, "User schema must be present");
    
    const pathKeys = Object.keys(spec.paths || {});
    assert.ok(pathKeys.length > 200, `Expected over 200 paths, got ${pathKeys.length}`);
    console.log(`✓ Swagger spec successfully validated with ${pathKeys.length} paths documented.`);
});

test("2. Swagger UI and raw OpenAPI JSON endpoints are accessible over HTTP", async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address !== null ? address.port : 5000;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
        // 1. Check raw JSON endpoint
        const jsonRes = await fetch(`${baseUrl}/api-docs.json`);
        assert.equal(jsonRes.status, 200, "GET /api-docs.json should return 200");
        const jsonBody = await jsonRes.json();
        assert.equal(jsonBody.openapi, "3.0.0");
        assert.equal(jsonBody.info.title, "Sticky Ji API Documentation");
        assert.ok(Object.keys(jsonBody.paths).length > 200);
        console.log("✓ GET /api-docs.json returned valid OpenAPI 3.0 JSON specification.");

        // 2. Check Swagger UI endpoint
        const uiRes = await fetch(`${baseUrl}/api-docs/`);
        assert.equal(uiRes.status, 200, "GET /api-docs/ should return 200");
        const uiHtml = await uiRes.text();
        assert.ok(uiHtml.includes("swagger-ui"), "GET /api-docs/ should contain Swagger UI assets");
        console.log("✓ GET /api-docs/ rendered Swagger UI HTML successfully.");

        // 3. Check /docs alias
        const docsRes = await fetch(`${baseUrl}/docs/`);
        assert.equal(docsRes.status, 200, "GET /docs/ should return 200");
        console.log("✓ GET /docs/ rendered Swagger UI alias successfully.");
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});
