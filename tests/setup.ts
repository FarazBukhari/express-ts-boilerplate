// Test setup file
import { jest } from '@jest/globals';

// Mock environment variables for tests
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
process.env.MYSQL_HOST = 'localhost';
process.env.MYSQL_PORT = '3306';
process.env.MYSQL_DB = 'test';
process.env.MYSQL_USER = 'test';
process.env.MYSQL_PASSWORD = 'test';
process.env.AWS_S3_BUCKET = 'test-bucket';

// Increase timeout for database operations
jest.setTimeout(10000);

// Mock external services
jest.mock('../src/services/s3.service.js', () => ({
    uploadStreamToS3: jest.fn(),
    processImageBuffer: jest.fn(),
    initiateMultipart: jest.fn(),
    presignPart: jest.fn(),
    completeMultipart: jest.fn(),
    abortMultipart: jest.fn(),
}));

jest.mock('../src/services/email.service.js', () => ({
    sendEmail: jest.fn(),
}));

jest.mock('../src/services/paypal.service.js', () => ({
    createOrder: jest.fn(),
    captureOrder: jest.fn(),
}));
