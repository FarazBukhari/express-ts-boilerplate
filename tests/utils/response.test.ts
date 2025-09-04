import { Response } from 'express';
import { successResponse, errorResponse, paginatedResponse, createdResponse, noContentResponse } from '../../src/utils/response.js';

// Mock Express Response
const mockResponse = () => {
    const res = {} as Response;
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    res.req = { originalUrl: '/test' } as any;
    return res;
};

describe('Response Utils', () => {
    describe('successResponse', () => {
        it('should return success response with default status 200', () => {
            const res = mockResponse();
            const data = { id: 1, name: 'Test' };

            successResponse(res, data, 'Success message');

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                data,
                message: 'Success message',
            });
        });

        it('should return success response with custom status code', () => {
            const res = mockResponse();
            const data = { id: 1 };

            successResponse(res, data, 'Created', 201);

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                data,
                message: 'Created',
            });
        });
    });

    describe('errorResponse', () => {
        it('should return error response with default status 500', () => {
            const res = mockResponse();

            errorResponse(res, 'Internal error', 'Something went wrong');

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: 'Internal error',
                message: 'Something went wrong',
                statusCode: 500,
                timestamp: expect.any(String),
                path: '/test',
            });
        });

        it('should return error response with custom status code', () => {
            const res = mockResponse();

            errorResponse(res, 'Not found', 'Resource not found', 404);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: 'Not found',
                message: 'Resource not found',
                statusCode: 404,
                timestamp: expect.any(String),
                path: '/test',
            });
        });
    });

    describe('paginatedResponse', () => {
        it('should return paginated response', () => {
            const res = mockResponse();
            const data = [{ id: 1 }, { id: 2 }];
            const pagination = {
                page: 1,
                limit: 10,
                total: 25,
                totalPages: 3,
            };

            paginatedResponse(res, data, pagination, 'Data retrieved');

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                data,
                pagination,
                message: 'Data retrieved',
            });
        });
    });

    describe('createdResponse', () => {
        it('should return created response with 201 status', () => {
            const res = mockResponse();
            const data = { id: 1, name: 'New Item' };

            createdResponse(res, data, 'Item created');

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                success: true,
                data,
                message: 'Item created',
            });
        });
    });

    describe('noContentResponse', () => {
        it('should return 204 no content response', () => {
            const res = mockResponse();

            noContentResponse(res);

            expect(res.status).toHaveBeenCalledWith(204);
            expect(res.send).toHaveBeenCalled();
        });
    });
});
