import sharp from "sharp";
import { OCR_CONFIG } from "../../../config/ocr.config.js";

export interface PreprocessingOptions {
    maxWidth?: number;
    normalize?: boolean;
    sharpen?: boolean;
    grayscale?: boolean;
}

export class ImagePreprocessorService {
    /**
     * Preprocesses an image buffer with sharp prior to OCR:
     * - Auto-rotates via EXIF metadata
     * - Caps max width at 2000px (without enlargement)
     * - Converts to grayscale
     * - Normalizes contrast
     * - Applies light sharpening
     */
    static async preprocessForOcr(
        inputBuffer: Buffer,
        options: PreprocessingOptions = {},
    ): Promise<Buffer> {
        const maxWidth = options.maxWidth ?? OCR_CONFIG.MAX_IMAGE_WIDTH;

        let pipeline = sharp(inputBuffer).rotate(); // auto-rotate via EXIF

        pipeline = pipeline.resize({
            width: maxWidth,
            withoutEnlargement: true,
        });

        if (options.grayscale !== false) {
            pipeline = pipeline.grayscale().toColourspace("b-w");
        }

        if (options.normalize !== false) {
            pipeline = pipeline.normalize();
        }

        if (options.sharpen !== false) {
            pipeline = pipeline.sharpen();
        }

        return await pipeline.toBuffer();
    }
}
