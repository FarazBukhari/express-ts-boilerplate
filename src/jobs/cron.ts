import cron from 'node-cron';
import { logger } from '../config/logger.js';

export function startCronJobs() {
    // every minute
    cron.schedule('* * * * *', () => {
        logger.info('Cron: heartbeat');
    });
}
