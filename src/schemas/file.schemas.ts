import { z } from 'zod';

export const initiateMultipartSchema = z.object({
    body: z.object({
        fileName: z.string().min(1, 'File name is required'),
        fileType: z.string().min(1, 'File type is required'),
        fileSize: z.number().positive('File size must be positive'),
    }),
});

export const signPartSchema = z.object({
    body: z.object({
        uploadId: z.string().min(1, 'Upload ID is required'),
        partNumber: z.number().int().min(1).max(10000, 'Part number must be between 1 and 10000'),
    }),
    params: z.object({
        key: z.string().min(1, 'Key is required'),
    }),
});

export const completeMultipartSchema = z.object({
    body: z.object({
        uploadId: z.string().min(1, 'Upload ID is required'),
        parts: z
            .array(
                z.object({
                    ETag: z.string().min(1, 'ETag is required'),
                    PartNumber: z.number().int().min(1),
                })
            )
            .min(1, 'At least one part is required'),
    }),
    params: z.object({
        key: z.string().min(1, 'Key is required'),
    }),
});

export const abortMultipartSchema = z.object({
    body: z.object({
        uploadId: z.string().min(1, 'Upload ID is required'),
    }),
    params: z.object({
        key: z.string().min(1, 'Key is required'),
    }),
});

export const uploadImageSchema = z.object({
    file: z
        .object({
            mimetype: z.string().refine(type => type.startsWith('image/'), 'Only image files are allowed'),
            size: z.number().max(10 * 1024 * 1024, 'File size must be less than 10MB'),
        })
        .optional(),
});
