import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate, validateBody, validateQuery } from '../../src/middleware/validation.js';
import { ValidationError } from '../../src/utils/errors.js';

const mockRequest = (body = {}, query = {}, params = {}) =>
    ({
        body,
        query,
        params,
    }) as Request;

const mockResponse = () => ({}) as Response;

const mockNext = jest.fn() as NextFunction;

describe('Validation Middleware', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('validate', () => {
        const schema = z.object({
            body: z.object({
                name: z.string().min(1),
                email: z.string().email(),
            }),
            query: z.object({
                page: z.string().optional(),
            }),
        });

        it('should pass validation with valid data', () => {
            const req = mockRequest({ name: 'John', email: 'john@example.com' }, { page: '1' });
            const res = mockResponse();

            const middleware = validate(schema);
            middleware(req, res, mockNext);

            expect(mockNext).toHaveBeenCalledWith();
        });

        it('should fail validation with invalid data', () => {
            const req = mockRequest({ name: '', email: 'invalid-email' }, {});
            const res = mockResponse();

            const middleware = validate(schema);
            middleware(req, res, mockNext);

            expect(mockNext).toHaveBeenCalledWith(expect.any(ValidationError));
        });
    });

    describe('validateBody', () => {
        const schema = z.object({
            name: z.string().min(1),
            age: z.number().min(0),
        });

        it('should validate and transform body data', () => {
            const req = mockRequest({ name: 'John', age: 25 });
            const res = mockResponse();

            const middleware = validateBody(schema);
            middleware(req, res, mockNext);

            expect(req.body).toEqual({ name: 'John', age: 25 });
            expect(mockNext).toHaveBeenCalledWith();
        });

        it('should fail with invalid body data', () => {
            const req = mockRequest({ name: '', age: -1 });
            const res = mockResponse();

            const middleware = validateBody(schema);
            middleware(req, res, mockNext);

            expect(mockNext).toHaveBeenCalledWith(expect.any(ValidationError));
        });
    });

    describe('validateQuery', () => {
        const schema = z.object({
            page: z.string().regex(/^\d+$/),
            limit: z.string().optional(),
        });

        it('should validate query parameters', () => {
            const req = mockRequest({}, { page: '1', limit: '10' });
            const res = mockResponse();

            const middleware = validateQuery(schema);
            middleware(req, res, mockNext);

            expect(req.query).toEqual({ page: '1', limit: '10' });
            expect(mockNext).toHaveBeenCalledWith();
        });

        it('should fail with invalid query parameters', () => {
            const req = mockRequest({}, { page: 'invalid' });
            const res = mockResponse();

            const middleware = validateQuery(schema);
            middleware(req, res, mockNext);

            expect(mockNext).toHaveBeenCalledWith(expect.any(ValidationError));
        });
    });
});
