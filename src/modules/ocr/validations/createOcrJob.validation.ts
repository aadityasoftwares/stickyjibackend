import { z } from "zod";

export const createOcrJobSchema = z.object({
    objectKey: z
        .string()
        .min(1, "objectKey is required")
        .max(1024, "objectKey is too long"),
    language: z.string().min(2).max(20).optional().default("eng"),
    tenantId: z.string().optional(),
    deleteSourceOnComplete: z.boolean().optional().default(false),
    includeBlocks: z.boolean().optional().default(false),
});

export type CreateOcrJobDto = z.infer<typeof createOcrJobSchema>;
