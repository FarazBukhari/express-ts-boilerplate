// Standardized API response utilities
import type { Response } from 'express';
import type { ApiResponse, PaginatedResponse, ErrorResponse } from '../types/index.js';

export const successResponse = <T>(res: Response, data: T, message?: string, statusCode: number = 200): Response<ApiResponse<T>> => {
    return res.status(statusCode).json({
        success: true,
        data,
        message,
    });
};

export const paginatedResponse = <T>(
    res: Response,
    data: T[],
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    },
    message?: string
): Response<PaginatedResponse<T>> => {
    return res.status(200).json({
        success: true,
        data,
        pagination,
        message,
    });
};

export const errorResponse = (
    res: Response,
    error: string,
    message: string,
    statusCode: number = 500,
    details?: any
): Response<ErrorResponse> => {
    return res.status(statusCode).json({
        success: false,
        error,
        message,
        statusCode,
        ...(details && { details }),
    });
};

export const createdResponse = <T>(res: Response, data: T, message?: string): Response<ApiResponse<T>> => {
    return successResponse(res, data, message, 201);
};

export const noContentResponse = (res: Response): Response => {
    return res.status(204).send();
};
