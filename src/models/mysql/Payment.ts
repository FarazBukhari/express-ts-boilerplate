import { DataTypes, Model, Optional, Association } from 'sequelize';
import { sequelize } from '../../config/db/sequelize.js';
import type { BaseModel } from '../../types/index.js';

export interface PaymentAttributes extends BaseModel {
    id: number;
    userId?: number;
    paypalOrderId: string;
    amount: number;
    currency: string;
    status: 'CREATED' | 'APPROVED' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
    description?: string;
    metadata?: Record<string, any>;
}

interface PaymentCreation extends Optional<PaymentAttributes, 'id' | 'status' | 'createdAt' | 'updatedAt'> {}

export class Payment extends Model<PaymentAttributes, PaymentCreation> implements PaymentAttributes {
    declare id: number;
    declare userId?: number;
    declare paypalOrderId: string;
    declare amount: number;
    declare currency: string;
    declare status: 'CREATED' | 'APPROVED' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
    declare description?: string;
    declare metadata?: Record<string, any>;
    declare createdAt: Date;
    declare updatedAt: Date;

    // Associations
    declare static associations: {
        // Define associations here when we add User model
    };
}

// Only initialize the model if MySQL is configured
if (sequelize) {
    Payment.init(
        {
            id: {
                type: DataTypes.INTEGER.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
            },
            userId: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: true,
                references: {
                    model: 'users',
                    key: 'id',
                },
            },
            paypalOrderId: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true,
                validate: {
                    notEmpty: true,
                },
            },
            amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                validate: {
                    min: 0.01,
                },
            },
            currency: {
                type: DataTypes.STRING(3),
                allowNull: false,
                defaultValue: 'USD',
                validate: {
                    isIn: [['USD', 'EUR', 'GBP', 'CAD']],
                },
            },
            status: {
                type: DataTypes.ENUM('CREATED', 'APPROVED', 'COMPLETED', 'CANCELLED', 'FAILED'),
                allowNull: false,
                defaultValue: 'CREATED',
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            metadata: {
                type: DataTypes.JSON,
                allowNull: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
            },
        },
        {
            sequelize,
            modelName: 'Payment',
            tableName: 'payments',
            timestamps: true,
            indexes: [
                {
                    fields: ['paypalOrderId'],
                },
                {
                    fields: ['userId'],
                },
                {
                    fields: ['status'],
                },
                {
                    fields: ['createdAt'],
                },
            ],
        }
    );
}
