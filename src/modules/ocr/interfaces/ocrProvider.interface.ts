export interface OcrOptions {
    language?: string;
    includeBlocks?: boolean;
    jobId?: string;
    [key: string]: unknown;
}

export interface OcrBlock {
    text: string;
    confidence: number;
    bbox?: {
        x0: number;
        y0: number;
        x1: number;
        y1: number;
    };
}

export interface OcrResult {
    text: string;
    confidence: number;
    processingTimeMs: number;
    blocks?: OcrBlock[];
}

export interface OcrProvider {
    readonly name: string;
    initialize(): Promise<void>;
    extractText(buffer: Buffer, options?: OcrOptions): Promise<OcrResult>;
    terminate(): Promise<void>;
}
