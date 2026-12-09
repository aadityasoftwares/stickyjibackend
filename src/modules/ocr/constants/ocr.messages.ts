export const OcrMessages = {
    JOB_ACCEPTED: "OCR job accepted and scheduled for processing.",
    JOB_ALREADY_COMPLETED: "OCR result retrieved from existing completed job.",
    JOB_ALREADY_IN_PROGRESS: "OCR job is already in progress.",
    JOB_FETCHED: "OCR job status fetched successfully.",
    JOB_NOT_FOUND: "OCR job not found.",
    OBJECT_KEY_REQUIRED: "objectKey is required.",
    OBJECT_NOT_FOUND_IN_STORAGE: "The specified object does not exist in Cloudflare R2 storage.",
    UNAUTHORIZED_JOB_ACCESS: "You are not authorized to view this OCR job.",
    INVALID_JOB_ID: "Invalid OCR job ID format.",
} as const;
