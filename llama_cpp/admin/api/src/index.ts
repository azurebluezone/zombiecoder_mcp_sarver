import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import dotenv from 'dotenv';

import { authPlugin } from './routes/auth';
import { usersRoutes } from './routes/users';
import { vectorRoutes } from './routes/vector';
import { eventsRoutes, adminEvents } from './routes/events';
import { modelsRoutes } from './routes/models';
import { auditRoutes } from './routes/audit';

dotenv.config();

const PORT = parseInt(process.env.ADMIN_PORT || '5050', 10);
const HOST = process.env.ADMIN_HOST || '127.0.0.1';

export async function buildAdminServer() {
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
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
    credentials: true,
  });

  await fastify.register(helmet, {
    contentSecurityPolicy: false,
  });

  await fastify.register(rateLimit, {
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    timeWindow: process.env.RATE_LIMIT_WINDOW || '1 minute',
  });

  fastify.get('/health', async () => ({
    status: 'ok',
    service: 'zombiecoder-admin-api',
    version: process.env.APP_VERSION || '1.0.0',
    timestamp: new Date().toISOString(),
  }));

  await fastify.register(authPlugin, { prefix: '/admin/v1' });
  await fastify.register(usersRoutes, { prefix: '/admin/v1/users' });
  await fastify.register(vectorRoutes, { prefix: '/admin/v1/vector' });
  await fastify.register(modelsRoutes, { prefix: '/admin/v1/models' });
  await fastify.register(eventsRoutes, { prefix: '/admin/v1' });
  await fastify.register(auditRoutes, { prefix: '/admin/v1/audit' });

  // Emit boot event
  adminEvents.emit({
    type: 'system.boot',
    message: 'Admin API started',
    data: { pid: process.pid },
  });

  return fastify;
}

export async function start() {
  const server = await buildAdminServer();
  await server.listen({ port: PORT, host: HOST });
  server.log.info(`Admin API running on http://${HOST}:${PORT}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  start().catch((err) => {
    console.error('ERR_ADMIN_001: Admin API startup failed', err);
    process.exit(1);
  });
}
