// Shared types and interfaces
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface ErrorResponse {
    success: false;
    error: string;
    message: string;
    statusCode: number;
    details?: any;
}

// Database interfaces
export interface BaseModel {
    id: string | number;
    createdAt: Date;
    updatedAt: Date;
}

// Request interfaces
export interface PaginationQuery {
    page?: string;
    limit?: string;
    sort?: string;
    order?: 'asc' | 'desc';
}

// File upload interfaces
export interface FileUploadResponse {
    key: string;
    url?: string;
    size?: number;
    mimetype?: string;
}

export interface MultipartUploadResponse {
    uploadId: string;
    key: string;
}

// Database connection status
export interface DatabaseStatus {
    mongodb: 'connected' | 'disconnected' | 'error';
    mysql: 'connected' | 'disconnected' | 'error';
}

// Health check response
export interface HealthCheckResponse {
    status: 'healthy' | 'unhealthy';
    timestamp: string;
    uptime: number;
    database: DatabaseStatus;
    version: string;
}
