import {
    S3Client,
    PutObjectCommand,
    CreateMultipartUploadCommand,
    UploadPartCommand,
    CompleteMultipartUploadCommand,
    AbortMultipartUploadCommand,
} from '@aws-sdk/client-s3';
import { env } from '../config/index.js';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import sharp from 'sharp';
import type { Readable } from 'stream';

export const s3 = new S3Client({ region: env.AWS_REGION });

export async function uploadStreamToS3(key: string, body: Readable, contentType?: string) {
    const uploader = new Upload({
        client: s3,
        params: { Bucket: env.AWS_S3_BUCKET, Key: key, Body: body, ContentType: contentType },
    });
    await uploader.done();
    return { key };
}

export async function processImageBuffer(buf: Buffer, opts: { width?: number; height?: number; format?: 'jpeg' | 'png' | 'webp' } = {}) {
    let pipeline = sharp(buf);
    if (opts.width || opts.height) pipeline = pipeline.resize(opts.width, opts.height, { fit: 'inside' });
    switch (opts.format) {
        case 'jpeg':
            pipeline = pipeline.jpeg();
            break;
        case 'png':
            pipeline = pipeline.png();
            break;
        case 'webp':
            pipeline = pipeline.webp();
            break;
    }
    return pipeline.toBuffer();
}

// Multipart (resumable) presigned flow
export async function initiateMultipart(key: string, contentType?: string) {
    const cmd = new CreateMultipartUploadCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
        ContentType: contentType,
    });
    const res = await s3.send(cmd);
    return { uploadId: res.UploadId!, key };
}

export async function presignPart(key: string, uploadId: string, partNumber: number) {
    const cmd = new UploadPartCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
        UploadId: uploadId,
        PartNumber: partNumber,
        Body: new Uint8Array(),
    });
    // Body isn't used for signing, but required in input type
    const url = await getSignedUrl(s3, cmd, { expiresIn: 60 * 10 });
    return url;
}

export async function completeMultipart(key: string, uploadId: string, parts: Array<{ ETag: string; PartNumber: number }>) {
    const cmd = new CompleteMultipartUploadCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
        UploadId: uploadId,
        MultipartUpload: { Parts: parts },
    });
    await s3.send(cmd);
    return { key };
}

export async function abortMultipart(key: string, uploadId: string) {
    const cmd = new AbortMultipartUploadCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
        UploadId: uploadId,
    });
    await s3.send(cmd);
    return { ok: true };
}
