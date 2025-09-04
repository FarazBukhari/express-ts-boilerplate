import { Sequelize } from 'sequelize';
import { env, isProd } from '../index.js';
import { logger } from '../logger.js';

// Check if MySQL environment variables are configured
const isMySQLConfigured = env.MYSQL_HOST && env.MYSQL_DB && env.MYSQL_USER && env.MYSQL_PASSWORD;

export const sequelize = isMySQLConfigured
    ? new Sequelize(env.MYSQL_DB!, env.MYSQL_USER!, env.MYSQL_PASSWORD!, {
          host: env.MYSQL_HOST!,
          port: env.MYSQL_PORT,
          dialect: 'mysql',
          logging: isProd ? false : (sql: string) => logger.debug({ sql }, 'SQL Query'),
          pool: {
              max: 10,
              min: 0,
              acquire: 30000,
              idle: 10000,
          },
          define: {
              timestamps: true,
              underscored: true,
              freezeTableName: true,
          },
          dialectOptions: {
              charset: 'utf8mb4',
              collate: 'utf8mb4_unicode_ci',
          },
      })
    : null;

export async function connectMySQL() {
    if (!sequelize) {
        throw new Error('MySQL environment variables are not configured');
    }

    try {
        await sequelize.authenticate();
        logger.info('MySQL connection established successfully');

        // Sync models in development, but be careful in production
        if (!isProd) {
            await sequelize.sync({ alter: true });
            logger.info('MySQL models synchronized');
        }
    } catch (err) {
        logger.error({ err }, 'Failed to connect to MySQL');
        throw err;
    }
}

export async function closeMySQL() {
    if (!sequelize) {
        logger.info('MySQL was not configured, skipping close');
        return;
    }

    try {
        await sequelize.close();
        logger.info('MySQL connection closed');
    } catch (err) {
        logger.error({ err }, 'Error closing MySQL connection');
    }
}
