import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/db/sequelize.js';
import type { BaseModel } from '../../types/index.js';
import type { Role } from '../../utils/roles.js';

export interface MySQLUserAttributes extends BaseModel {
    id: number;
    email: string;
    name: string;
    role: Role;
    isActive: boolean;
    lastLoginAt?: Date;
    metadata?: Record<string, any>;
}

interface MySQLUserCreation extends Optional<MySQLUserAttributes, 'id' | 'role' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export class MySQLUser extends Model<MySQLUserAttributes, MySQLUserCreation> implements MySQLUserAttributes {
    declare id: number;
    declare email: string;
    declare name: string;
    declare role: Role;
    declare isActive: boolean;
    declare lastLoginAt?: Date;
    declare metadata?: Record<string, any>;
    declare createdAt: Date;
    declare updatedAt: Date;
}

// Only initialize the model if MySQL is configured
if (sequelize) {
    MySQLUser.init(
        {
            id: {
                type: DataTypes.INTEGER.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
            },
            email: {
                type: DataTypes.STRING(255),
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: true,
                    notEmpty: true,
                },
            },
            name: {
                type: DataTypes.STRING(255),
                allowNull: false,
                validate: {
                    notEmpty: true,
                    len: [2, 255],
                },
            },
            role: {
                type: DataTypes.ENUM('user', 'manager', 'admin'),
                allowNull: false,
                defaultValue: 'user',
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
            lastLoginAt: {
                type: DataTypes.DATE,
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
            modelName: 'MySQLUser',
            tableName: 'users',
            timestamps: true,
            indexes: [
                {
                    fields: ['email'],
                },
                {
                    fields: ['role'],
                },
                {
                    fields: ['isActive'],
                },
            ],
        }
    );
}
