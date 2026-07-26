import * as BullMQ from 'bullmq';
import '../../config/env.js';

const {
    Queue,
    QueueEvents,
    QueueScheduler,
} = BullMQ;

const getConnection = () => {
    if (process.env.REDIS_URL) {
        const redisUrl = new URL(process.env.REDIS_URL);

        return {
            host: redisUrl.hostname,
            port: Number(redisUrl.port || 6379),
            username: redisUrl.username || undefined,
            password: redisUrl.password || undefined,
            db: Number(redisUrl.pathname.replace('/', '') || 0),
            tls: redisUrl.protocol === 'rediss:' ? {} : undefined,
            maxRetriesPerRequest: null,
        };
    }

    return {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT || 6379),
        password: process.env.REDIS_PASSWORD || undefined,
        maxRetriesPerRequest: null,
    };
};

const Connection = getConnection();

export {
    Queue,
    QueueScheduler,
    QueueEvents,
    Connection,
};
