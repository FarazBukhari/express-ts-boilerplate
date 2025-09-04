import type { Response } from 'express';
import multer from 'multer';
import {
    uploadStreamToS3,
    processImageBuffer,
    initiateMultipart,
    presignPart,
    completeMultipart,
    abortMultipart,
} from '../services/s3.service.js';
import crypto from 'crypto';
import { Readable } from 'stream';
import type { AuthRequest } from '../utils/http.js';
import { successResponse } from '../utils/response.js';
import { ValidationError } from '../utils/errors.js';

const upload = multer({
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        // Allow only images
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new ValidationError('Only image files are allowed'));
        }
    },
});

export const uploadImage = [
    upload.single('file'),
    async (req: AuthRequest, res: Response) => {
        if (!req.file) {
            throw new ValidationError('File is required');
        }

        const processed = await processImageBuffer(req.file.buffer, {
            width: 1200,
            format: 'webp',
        });

        const key = `uploads/${crypto.randomUUID()}.webp`;
        await uploadStreamToS3(key, Readable.from(processed), 'image/webp');

        return successResponse(res, { key }, 'Image uploaded successfully');
    },
];

// Multipart (resumable) endpoints for client-side direct upload to S3
export const initiate = async (req: AuthRequest, res: Response) => {
    const { key, contentType } = req.body as { key?: string; contentType?: string };
    const finalKey = key || `uploads/${crypto.randomUUID()}`;
    const result = await initiateMultipart(finalKey, contentType);

    return successResponse(res, result, 'Multipart upload initiated');
};

export const signPart = async (req: AuthRequest, res: Response) => {
    const { key, uploadId, partNumber } = req.query as any;

    if (!key || !uploadId || !partNumber) {
        throw new ValidationError('Key, uploadId, and partNumber are required');
    }

    const url = await presignPart(key, uploadId, Number(partNumber));

    return successResponse(res, { url }, 'Part URL signed successfully');
};

export const complete = async (req: AuthRequest, res: Response) => {
    const { key, uploadId, parts } = req.body as any;

    if (!key || !uploadId || !parts || !Array.isArray(parts)) {
        throw new ValidationError('Key, uploadId, and parts array are required');
    }

    const result = await completeMultipart(key, uploadId, parts);

    return successResponse(res, result, 'Multipart upload completed');
};

export const abort = async (req: AuthRequest, res: Response) => {
    const { key, uploadId } = req.body as any;

    if (!key || !uploadId) {
        throw new ValidationError('Key and uploadId are required');
    }

    const result = await abortMultipart(key, uploadId);

    return successResponse(res, result, 'Multipart upload aborted');
};
