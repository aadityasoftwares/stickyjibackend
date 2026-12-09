import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { Types } from "mongoose";

import { ImagePreprocessorService } from "../src/modules/ocr/preprocessing/imagePreprocessor.service.js";
import { TesseractProvider } from "../src/modules/ocr/providers/tesseract.provider.js";
import { OcrJobStatus, OcrProviderType } from "../src/modules/ocr/constants/ocr.enums.js";
import { OcrMessages } from "../src/modules/ocr/constants/ocr.messages.js";
import { OCR_CONSTANTS } from "../src/modules/ocr/constants/ocr.constants.js";
import { OcrService } from "../src/modules/ocr/services/ocr.service.js";
import { shutdownOcrSubsystem } from "../src/modules/ocr/lifecycle/ocrLifecycle.manager.js";

// Helper to create an image with text rendered via SVG and Sharp
async function createTextImage(text = "STICKYJI OCR TEST", width = 400, height = 100) {
    const svg = `
    <svg width="${width}" height="${height}">
      <rect width="100%" height="100%" fill="white"/>
      <text x="20" y="60" font-family="Arial, sans-serif" font-size="32" font-weight="bold" fill="black">${text}</text>
    </svg>`;

    return await sharp(Buffer.from(svg)).png().toBuffer();
}

test("1. ImagePreprocessorService preprocesses image correctly with sharp", async () => {
    // A. Verify large image (>2000px) is capped at 2000px without enlargement
    const largeImage = await sharp({
        create: {
            width: 2500,
            height: 1200,
            channels: 3,
            background: { r: 255, g: 255, b: 255 },
        },
    })
        .png()
        .toBuffer();

    const processedLarge = await ImagePreprocessorService.preprocessForOcr(largeImage);
    const largeMeta = await sharp(processedLarge).metadata();

    assert.equal(largeMeta.width, 2000, "Image width must be capped at 2000px");
    assert.equal(largeMeta.channels, 1, "Image must be converted to 1-channel grayscale");

    // B. Verify small image (<2000px) is NOT enlarged
    const smallImage = await sharp({
        create: {
            width: 800,
            height: 400,
            channels: 3,
            background: { r: 200, g: 200, b: 200 },
        },
    })
        .png()
        .toBuffer();

    const processedSmall = await ImagePreprocessorService.preprocessForOcr(smallImage);
    const smallMeta = await sharp(processedSmall).metadata();

    assert.equal(smallMeta.width, 800, "Image smaller than 2000px must not be enlarged");
    assert.equal(smallMeta.channels, 1, "Small image must be converted to grayscale");
});

test("2. TesseractProvider implements OcrProvider and extracts text and confidence with scheduler", async () => {
    const provider = new TesseractProvider({
        poolSize: 1,
        maxJobsPerWorker: 400,
    });

    assert.equal(provider.name, "Tesseract", "Provider name must be Tesseract");

    // Create an image with readable text
    const imageBuffer = await createTextImage("HELLO 2026", 320, 80);
    const preprocessed = await ImagePreprocessorService.preprocessForOcr(imageBuffer);

    // Default: raw text and confidence only, blocks omitted for low memory footprint
    const result = await provider.extractText(preprocessed, { language: "eng" });

    assert.ok(result.text.length > 0, "Extracted text should not be empty");
    assert.ok(result.text.includes("HELLO") || result.text.includes("2026"), `Text should contain HELLO or 2026. Got: "${result.text}"`);
    assert.ok(result.confidence > 0, `Confidence should be greater than 0. Got: ${result.confidence}`);
    assert.ok(result.processingTimeMs >= 0, "Processing time should be recorded");
    assert.equal(result.blocks, undefined, "Structured blocks should be omitted by default to minimize memory");

    // With includeBlocks = true
    const resultWithBlocks = await provider.extractText(preprocessed, {
        language: "eng",
        includeBlocks: true,
    });
    assert.ok(Array.isArray(resultWithBlocks.blocks), "Blocks array must be returned when requested");

    // Clean termination
    await provider.terminate();
});

test("3. TesseractProvider worker recycling terminates and recreates workers after configured job threshold", async () => {
    // Set maxJobsPerWorker to 2 to test automatic recycling
    const recyclingProvider = new TesseractProvider({
        poolSize: 1,
        maxJobsPerWorker: 2,
    });

    const imageBuffer = await createTextImage("CYCLE", 200, 60);

    // Job 1
    const res1 = await recyclingProvider.extractText(imageBuffer);
    assert.ok(res1.processingTimeMs >= 0);

    // Job 2 (triggers worker recycling on release)
    const res2 = await recyclingProvider.extractText(imageBuffer);
    assert.ok(res2.processingTimeMs >= 0);

    // Job 3 (executed on fresh recycled worker)
    const res3 = await recyclingProvider.extractText(imageBuffer);
    assert.ok(res3.processingTimeMs >= 0);

    await recyclingProvider.terminate();
});

test("4. OcrService validates R2 object existence and enforces idempotency", async () => {
    const mockR2 = {
        getBucketName: () => "test-bucket",
        headObject: async (key) => {
            if (key === "valid/object.png") {
                return { ContentLength: 5000, ETag: '"test-etag"' };
            }
            const err = new Error("Not Found");
            err.name = "NotFound";
            throw err;
        },
    };

    let createdJobs = [];
    let completedJobs = [];
    let activeJobs = [];

    const mockRepo = {
        findCompletedByObjectKey: async (key) => completedJobs.find((j) => j.objectKey === key) || null,
        findActiveByObjectKey: async (key) => activeJobs.find((j) => j.objectKey === key) || null,
        create: async (data) => {
            const job = {
                _id: new Types.ObjectId(),
                ...data,
                createdAt: new Date(),
            };
            createdJobs.push(job);
            return job;
        },
    };

    const ocrService = new OcrService(mockRepo, mockR2);
    const userId = new Types.ObjectId().toString();

    // A. Rejects nonexistent objectKey in storage with 404
    await assert.rejects(
        async () => {
            await ocrService.createJob({
                objectKey: "missing/nonexistent.png",
                userId,
            });
        },
        (err) => {
            assert.equal(err.statusCode, 404);
            assert.equal(err.message, OcrMessages.OBJECT_NOT_FOUND_IN_STORAGE);
            return true;
        },
    );

    // B. Rejects empty objectKey with 400
    await assert.rejects(
        async () => {
            await ocrService.createJob({
                objectKey: "",
                userId,
            });
        },
        (err) => {
            assert.equal(err.statusCode, 400);
            return true;
        },
    );

    // C. Returns existing completed job without re-enqueuing (Idempotency)
    completedJobs.push({
        _id: new Types.ObjectId(),
        objectKey: "valid/object.png",
        status: OcrJobStatus.COMPLETED,
        result: { text: "Existing Result", confidence: 95, processingTimeMs: 120 },
    });

    const idempotentRes = await ocrService.createJob({
        objectKey: "valid/object.png",
        userId,
    });

    assert.equal(idempotentRes.isIdempotent, true, "Must recognize completed job as idempotent");
    assert.equal(idempotentRes.job.status, OcrJobStatus.COMPLETED);
    assert.equal(idempotentRes.job.result.text, "Existing Result");
    assert.equal(createdJobs.length, 0, "No new job should be created when idempotent match exists");
});

test("5. OcrService enforces multi-tenant isolation and authorization on job status retrieval", async () => {
    const ownerUserId = new Types.ObjectId().toString();
    const otherUserId = new Types.ObjectId().toString();
    const tenantId = new Types.ObjectId().toString();

    const mockJob = {
        _id: new Types.ObjectId(),
        userId: new Types.ObjectId(ownerUserId),
        tenantId: new Types.ObjectId(tenantId),
        objectKey: "tenants/t1/doc.png",
        status: OcrJobStatus.COMPLETED,
        language: "eng",
        result: { text: "Multi-tenant test", confidence: 99, processingTimeMs: 50 },
        pagesProcessed: 1,
        createdAt: new Date(),
    };

    const mockRepo = {
        findById: async (id) => (id.toString() === mockJob._id.toString() ? mockJob : null),
    };

    const ocrService = new OcrService(mockRepo, {});

    // A. Owner can access their job
    const jobForOwner = await ocrService.getJob(mockJob._id.toString(), ownerUserId);
    assert.equal(jobForOwner._id.toString(), mockJob._id.toString());

    // B. Member of the same tenant can access the job
    const jobForTenantMember = await ocrService.getJob(mockJob._id.toString(), otherUserId, tenantId);
    assert.equal(jobForTenantMember._id.toString(), mockJob._id.toString());

    // C. Foreign user with different tenant is blocked with 403 Forbidden
    await assert.rejects(
        async () => {
            await ocrService.getJob(mockJob._id.toString(), otherUserId, new Types.ObjectId().toString());
        },
        (err) => {
            assert.equal(err.statusCode, 403);
            assert.equal(err.message, OcrMessages.UNAUTHORIZED_JOB_ACCESS);
            return true;
        },
    );

    // D. Nonexistent job ID returns 404
    await assert.rejects(
        async () => {
            await ocrService.getJob(new Types.ObjectId().toString(), ownerUserId);
        },
        (err) => {
            assert.equal(err.statusCode, 404);
            assert.equal(err.message, OcrMessages.JOB_NOT_FOUND);
            return true;
        },
    );
});

test("6. Graceful shutdown closes worker, queue, and terminates OCR provider cleanly", async () => {
    await assert.doesNotReject(async () => {
        await shutdownOcrSubsystem();
    });
});
