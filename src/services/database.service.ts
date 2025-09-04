import mongoose from 'mongoose';
import { connectMongo } from '../config/db/mongoose.js';
import { connectMySQL, closeMySQL, sequelize } from '../config/db/sequelize.js';
import { logger } from '../config/logger.js';
import { env } from '../config/index.js';
import type { DatabaseStatus } from '../types/index.js';

export class DatabaseService {
    private static instance: DatabaseService;
    private mongoConnected = false;
    private mysqlConnected = false;

    private constructor() {}

    static getInstance(): DatabaseService {
        if (!DatabaseService.instance) {
            DatabaseService.instance = new DatabaseService();
        }
        return DatabaseService.instance;
    }

    async connectAll(): Promise<void> {
        logger.info('Connecting to databases...');

        const isMongoConfigured = !!env.MONGODB_URI;
        const isMySQLConfigured = !!(env.MYSQL_HOST && env.MYSQL_DB && env.MYSQL_USER && env.MYSQL_PASSWORD);

        if (!isMongoConfigured && !isMySQLConfigured) {
            throw new Error('No database configuration found. Please configure at least one database (MongoDB or MySQL)');
        }

        // Connect to MongoDB if configured
        if (isMongoConfigured) {
            try {
                await connectMongo();
                this.mongoConnected = true;
                logger.info('MongoDB connected successfully');
            } catch (error) {
                logger.error({ error }, 'MongoDB connection failed');
                this.mongoConnected = false;
            }
        } else {
            logger.info('MongoDB not configured, skipping connection');
        }

        // Connect to MySQL if configured
        if (isMySQLConfigured) {
            try {
                await connectMySQL();
                this.mysqlConnected = true;
                logger.info('MySQL connected successfully');
            } catch (error) {
                logger.error({ error }, 'MySQL connection failed');
                this.mysqlConnected = false;
            }
        } else {
            logger.info('MySQL not configured, skipping connection');
        }

        if (!this.mongoConnected && !this.mysqlConnected) {
            throw new Error('Failed to connect to any configured database');
        }

        logger.info(`Database connections: MongoDB=${this.mongoConnected}, MySQL=${this.mysqlConnected}`);
    }

    async disconnectAll(): Promise<void> {
        logger.info('Disconnecting from databases...');

        if (this.mongoConnected) {
            try {
                await mongoose.disconnect();
                this.mongoConnected = false;
                logger.info('MongoDB disconnected successfully');
            } catch (error) {
                logger.error({ error }, 'MongoDB disconnection failed');
            }
        }

        if (this.mysqlConnected) {
            try {
                await closeMySQL();
                this.mysqlConnected = false;
                logger.info('MySQL disconnected successfully');
            } catch (error) {
                logger.error({ error }, 'MySQL disconnection failed');
            }
        }
    }

    getStatus(): DatabaseStatus {
        return {
            mongodb: this.getMongoDBStatus(),
            mysql: this.getMySQLStatus(),
        };
    }

    private getMongoDBStatus(): 'connected' | 'disconnected' | 'error' {
        const state = mongoose.connection.readyState;
        switch (state) {
            case 1:
                return 'connected';
            case 0:
                return 'disconnected';
            default:
                return 'error';
        }
    }

    private getMySQLStatus(): 'connected' | 'disconnected' | 'error' {
        try {
            // Check if MySQL is configured and connected
            if (!sequelize) return 'disconnected';
            return this.mysqlConnected ? 'connected' : 'disconnected';
        } catch {
            return 'error';
        }
    }

    async healthCheck(): Promise<boolean> {
        const status = this.getStatus();

        // At least one database should be connected for the service to be healthy
        const mongoHealthy = status.mongodb === 'connected';
        const mysqlHealthy = status.mysql === 'connected';

        // Additional health checks
        if (mongoHealthy) {
            try {
                // Ping MongoDB
                await mongoose.connection.db?.admin().ping();
            } catch (error) {
                logger.warn({ error }, 'MongoDB ping failed');
                return mysqlHealthy; // Fall back to MySQL if available
            }
        }

        if (mysqlHealthy && sequelize) {
            try {
                // Test MySQL connection
                await sequelize.authenticate();
            } catch (error) {
                logger.warn({ error }, 'MySQL authentication failed');
                return mongoHealthy; // Fall back to MongoDB if available
            }
        }

        return mongoHealthy || mysqlHealthy;
    }

    // Utility methods for checking individual database connections
    isMongoConnected(): boolean {
        return this.mongoConnected && mongoose.connection.readyState === 1;
    }

    isMySQLConnected(): boolean {
        return this.mysqlConnected;
    }

    // Get database instances for direct access if needed
    getMongoConnection() {
        return mongoose.connection;
    }

    getSequelizeInstance() {
        return sequelize;
    }

    // Helper methods to check if databases are configured
    isMongoConfigured(): boolean {
        return !!env.MONGODB_URI;
    }

    isMySQLConfigured(): boolean {
        return !!(env.MYSQL_HOST && env.MYSQL_DB && env.MYSQL_USER && env.MYSQL_PASSWORD);
    }
}

export const databaseService = DatabaseService.getInstance();
