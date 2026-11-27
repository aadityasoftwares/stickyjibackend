import { Redis, type RedisOptions } from "ioredis";
import type { ConnectionOptions } from "bullmq";
import dotenv from "dotenv";
dotenv.config();

export const REDIS_CONFIG = {
    HOST: process.env.REDIS_HOST || "127.0.0.1",
    PORT: Number(process.env.REDIS_PORT) || 6379,
    PASSWORD: process.env.REDIS_PASSWORD || undefined,
    URL: process.env.REDIS_URL || undefined,
} as const;

export function getBullMqConnection(): ConnectionOptions {
    const retryStrategy = (times: number) => {
        // Prevent aggressive polling loop when Redis is offline.
        // Exponential backoff up to 10 seconds.
        return Math.min(times * 1000, 10000);
    };

    if (REDIS_CONFIG.URL) {
        try {
            const parsed = new URL(REDIS_CONFIG.URL);
            return {
                host: parsed.hostname || "127.0.0.1",
                port: Number(parsed.port) || 6379,
                password: parsed.password || undefined,
                username: parsed.username || undefined,
                maxRetriesPerRequest: null,
                enableReadyCheck: false,
                retryStrategy,
            };
        } catch {
            return {
                host: REDIS_CONFIG.HOST,
                port: REDIS_CONFIG.PORT,
                password: REDIS_CONFIG.PASSWORD,
                maxRetriesPerRequest: null,
                enableReadyCheck: false,
                retryStrategy,
            };
        }
    }

    return {
        host: REDIS_CONFIG.HOST,
        port: REDIS_CONFIG.PORT,
        password: REDIS_CONFIG.PASSWORD,
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
        retryStrategy,
    };
}

export function createRedisConnection(): Redis {
    if (REDIS_CONFIG.URL) {
        return new Redis(REDIS_CONFIG.URL, {
            maxRetriesPerRequest: null,
            enableReadyCheck: false,
        });
    }

    return new Redis({
        host: REDIS_CONFIG.HOST,
        port: REDIS_CONFIG.PORT,
        password: REDIS_CONFIG.PASSWORD,
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
    });
}
