import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import dotenv from 'dotenv';

import { loggerPlugin } from './plugins/logger';
import { identityPlugin } from './plugins/identity';
import { guardrailsPlugin } from './plugins/guardrails';

import { authRoutes } from './routes/auth';
import { matrixRoutes } from './routes/matrix';
import { chatRoutes } from './routes/chat';
import { knowledgeRoutes } from './routes/knowledge';
import { logsRoutes } from './routes/logs';
import { modelRoutes } from './routes/model.ts';

dotenv.config();

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';

export async function buildServer() {
  const fastify = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport:
        process.env.NODE_ENV !== 'production'
          ? { target: 'pino-pretty', options: { colorize: true } }
          : undefined,
    },
  });

  await fastify.register(cors, {
    origin: (origin, cb) => {
      // In browsers, file:// pages commonly send `Origin: null`.
      // Allow this only in development; keep production strict.
      const isProd = process.env.NODE_ENV === 'production';
      if (!isProd && (origin === 'null' || origin == null)) {
        cb(null, true);
        return;
      }
      if (isProd && (origin === 'null' || origin == null)) {
        cb(null, false);
        return;
      }
      cb(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-HelloZombie-Status'],
    credentials: true,
  });

  fastify.addHook('onSend', async (request, reply, payload) => {
    const isProd = process.env.NODE_ENV === 'production';
    const origin = request.headers.origin;
    if (!isProd && (origin === 'null' || origin == null)) {
      // Ensure the CORS headers are present even on error responses.
      // Browsers treat `null` as a real origin value for file:// pages.
      reply.header('Access-Control-Allow-Origin', 'null');
      reply.header('Vary', 'Origin');
      if (reply.getHeader('Access-Control-Allow-Credentials') == null) {
        reply.header('Access-Control-Allow-Credentials', 'true');
      }
    }
    return payload;
  });

  await fastify.register(helmet, {
    contentSecurityPolicy: false,
  });

  await fastify.register(rateLimit, {
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    timeWindow: process.env.RATE_LIMIT_WINDOW || '1 minute',
  });

  await fastify.register(loggerPlugin);
  await fastify.register(identityPlugin);
  await fastify.register(guardrailsPlugin);

  await fastify.register(authRoutes, { prefix: '/v1' });
  await fastify.register(matrixRoutes, { prefix: '/v1/matrix' });
  await fastify.register(chatRoutes, { prefix: '/v1/chat' });
  await fastify.register(knowledgeRoutes, { prefix: '/v1/knowledge' });
  await fastify.register(logsRoutes, { prefix: '/v1/system' });
  await fastify.register(modelRoutes, { prefix: '/v1/system' });

  fastify.get('/health', async () => ({
    status: 'ok',
    service: 'ZombieCoder LLM Orchestrator',
    version: process.env.APP_VERSION || '1.0.0',
    timestamp: new Date().toISOString(),
  }));

  return fastify;
}

export async function start() {
  const server = await buildServer();
  await server.listen({ port: PORT, host: HOST });
  server.log.info(`ZombieCoder Orchestrator running on http://${HOST}:${PORT}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  start().catch((err) => {
    console.error('ERR_SYS_001: Server startup failed', err);
    process.exit(1);
  });
}
