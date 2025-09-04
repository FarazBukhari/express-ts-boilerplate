// Swagger/OpenAPI configuration
import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './index.js';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Express TypeScript Boilerplate API',
            version: '1.0.0',
            description: 'A comprehensive Express.js API with TypeScript, authentication, file uploads, and payments',
            contact: {
                name: 'API Support',
                email: 'support@example.com',
            },
        },
        servers: [
            {
                url: env.BASE_URL,
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                ApiResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            description: 'Indicates if the request was successful',
                        },
                        data: {
                            description: 'Response data',
                        },
                        message: {
                            type: 'string',
                            description: 'Optional message',
                        },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: false,
                        },
                        error: {
                            type: 'string',
                            description: 'Error code',
                        },
                        message: {
                            type: 'string',
                            description: 'Error message',
                        },
                        statusCode: {
                            type: 'number',
                            description: 'HTTP status code',
                        },
                        details: {
                            description: 'Additional error details',
                        },
                    },
                },
                PaginatedResponse: {
                    allOf: [
                        { $ref: '#/components/schemas/ApiResponse' },
                        {
                            type: 'object',
                            properties: {
                                pagination: {
                                    type: 'object',
                                    properties: {
                                        page: { type: 'number' },
                                        limit: { type: 'number' },
                                        total: { type: 'number' },
                                        totalPages: { type: 'number' },
                                    },
                                },
                            },
                        },
                    ],
                },
                User: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            description: 'User ID',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'User email address',
                        },
                        name: {
                            type: 'string',
                            description: 'User full name',
                        },
                        role: {
                            type: 'string',
                            enum: ['user', 'manager', 'admin'],
                            description: 'User role',
                        },
                    },
                },
                Payment: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'number',
                            description: 'Payment ID',
                        },
                        paypalOrderId: {
                            type: 'string',
                            description: 'PayPal order ID',
                        },
                        amount: {
                            type: 'number',
                            format: 'decimal',
                            description: 'Payment amount',
                        },
                        currency: {
                            type: 'string',
                            description: 'Payment currency',
                        },
                        status: {
                            type: 'string',
                            enum: ['CREATED', 'APPROVED', 'COMPLETED', 'CANCELLED', 'FAILED'],
                            description: 'Payment status',
                        },
                        description: {
                            type: 'string',
                            description: 'Payment description',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                    },
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
