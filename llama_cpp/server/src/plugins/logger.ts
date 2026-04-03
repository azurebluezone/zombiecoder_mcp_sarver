import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import pino from 'pino';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'node:crypto';

declare module 'fastify' {
  interface FastifyRequest {
    requestId: string;
    auditHash: string;
  }
}

const loggerPluginFn: FastifyPluginAsync = async (fastify) => {
  const auditLogger = pino({
    level: process.env.LOG_LEVEL || 'info',
    transport:
      process.env.NODE_ENV !== 'production'
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined,
  });

  fastify.addHook('onRequest', async (request) => {
    request.requestId = uuidv4();
    const auditData = `${request.requestId}:${request.method}:${request.url}:${Date.now()}`;
    request.auditHash = crypto.createHash('sha256').update(auditData).digest('hex');
  });

  fastify.addHook('onResponse', async (request, reply) => {
    auditLogger.info(
      {
        requestId: request.requestId,
        auditHash: request.auditHash,
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        responseTime: reply.elapsedTime,
        ip: request.ip,
        userAgent: request.headers['user-agent'],
      },
      `${request.method} ${request.url} → ${reply.statusCode}`
    );
  });
};

export const loggerPlugin = fp(loggerPluginFn, {
  name: 'logger-plugin',
});
