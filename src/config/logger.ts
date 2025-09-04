import pino from 'pino';
import { isProd, env } from './index.js';

export const logger = pino({
    level: env.LOG_LEVEL || 'info',
    transport: isProd
        ? undefined
        : {
              target: 'pino-pretty',
              options: {
                  colorize: true,
                  translateTime: 'SYS:standard',
                  singleLine: false,
                  ignore: 'pid,hostname',
              },
          },
});
