import { env } from './config/index.js';
import { logger } from './config/logger.js';
import { databaseService } from './services/database.service.js';
import app from './app.js';
import { mountAdmin } from './admin/admin.js';
import { startCronJobs } from './jobs/cron.js';

async function main() {
    try {
        // Connect to databases
        await databaseService.connectAll();

        // Initialize model associations
        await import('./models/mysql/associations.js');

        // Mount admin interface
        await mountAdmin(app);

        // Start server
        const server = app.listen(env.PORT, () => {
            logger.info(`🚀 Server listening on http://localhost:${env.PORT}`);
            logger.info(`📚 API Documentation at http://localhost:${env.PORT}/api-docs`);
            logger.info(`⚡ AdminJS at http://localhost:${env.PORT}/admin`);
            logger.info(`🏥 Health check at http://localhost:${env.PORT}/health`);
        });

        // Start background jobs
        startCronJobs();

        // Graceful shutdown
        const gracefulShutdown = async (signal: string) => {
            logger.info(`${signal} received, shutting down gracefully`);
            server.close(async () => {
                logger.info('HTTP server closed');
                try {
                    await databaseService.disconnectAll();
                    logger.info('Database connections closed');
                } catch (error) {
                    logger.error({ error }, 'Error closing database connections');
                }
                logger.info('Process terminated');
                process.exit(0);
            });

            // Force close after 10 seconds
            setTimeout(() => {
                logger.error('Could not close connections in time, forcefully shutting down');
                process.exit(1);
            }, 10000);
        };

        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

        // Handle uncaught exceptions
        process.on('uncaughtException', error => {
            logger.error({ error }, 'Uncaught Exception');
            process.exit(1);
        });

        process.on('unhandledRejection', (reason, promise) => {
            logger.error({ promise, reason }, 'Unhandled Rejection');
            process.exit(1);
        });
    } catch (error) {
        logger.error({ error }, 'Failed to start server');
        process.exit(1);
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
