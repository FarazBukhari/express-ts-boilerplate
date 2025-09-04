import { Router } from 'express';
import { asyncAuthHandler } from '../utils/http.js';
import { uploadImage, initiate, signPart, complete, abort } from '../controllers/file.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { initiateMultipartSchema, signPartSchema, completeMultipartSchema, abortMultipartSchema } from '../schemas/file.schemas.js';

const router = Router();

/**
 * @swagger
 * /api/files/upload:
 *   post:
 *     summary: Upload and process an image
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Image file to upload
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     key:
 *                       type: string
 *                       example: "uploads/12345678-1234-1234-1234-123456789012.webp"
 *                 message:
 *                   type: string
 *                   example: "Image uploaded successfully"
 */
router.post('/upload', authenticate, ...uploadImage);

/**
 * @swagger
 * /api/files/multipart/initiate:
 *   post:
 *     summary: Initiate multipart upload
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               key:
 *                 type: string
 *                 description: Optional custom key for the file
 *               contentType:
 *                 type: string
 *                 description: MIME type of the file
 *     responses:
 *       200:
 *         description: Multipart upload initiated
 */
router.post('/multipart/initiate', authenticate, validate(initiateMultipartSchema), asyncAuthHandler(initiate));

/**
 * @swagger
 * /api/files/multipart/sign:
 *   get:
 *     summary: Get presigned URL for multipart upload part
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: uploadId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: partNumber
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Presigned URL generated
 */
router.get('/multipart/sign', authenticate, validate(signPartSchema), asyncAuthHandler(signPart));

/**
 * @swagger
 * /api/files/multipart/complete:
 *   post:
 *     summary: Complete multipart upload
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *               - uploadId
 *               - parts
 *             properties:
 *               key:
 *                 type: string
 *               uploadId:
 *                 type: string
 *               parts:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     ETag:
 *                       type: string
 *                     PartNumber:
 *                       type: number
 *     responses:
 *       200:
 *         description: Multipart upload completed
 */
router.post('/multipart/complete', authenticate, validate(completeMultipartSchema), asyncAuthHandler(complete));

/**
 * @swagger
 * /api/files/multipart/abort:
 *   post:
 *     summary: Abort multipart upload
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *               - uploadId
 *             properties:
 *               key:
 *                 type: string
 *               uploadId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Multipart upload aborted
 */
router.post('/multipart/abort', authenticate, validate(abortMultipartSchema), asyncAuthHandler(abort));

export default router;
