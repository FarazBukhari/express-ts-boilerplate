import mongoose from 'mongoose';
import { env } from '../index.js';
import { logger } from '../logger.js';

export async function connectMongo() {
    if (!env.MONGODB_URI) {
        throw new Error('MONGODB_URI environment variable is not configured');
    }
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.MONGODB_URI);
    logger.info('Connected to MongoDB');
}
