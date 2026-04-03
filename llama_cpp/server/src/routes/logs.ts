import { FastifyPluginAsync } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import { verifyJWT } from './auth';
import type { SystemLog } from '../utils/validation';

const logBuffer: SystemLog[] = [];
const MAX_BUFFER = 500;
const sseClients: Set<any> = new Set();

export function pushSystemLog(log: Omit<SystemLog, 'id' | 'timestamp'>) {
  const entry: SystemLog = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    ...log,
  };

  logBuffer.push(entry);
  if (logBuffer.length > MAX_BUFFER) logBuffer.shift();

  const data = `data: ${JSON.stringify(entry)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(data);
    } catch {
      sseClients.delete(client);
    }
  }
}

export const logsRoutes: FastifyPluginAsync = async (fastify) => {
  pushSystemLog({
    level: 'info',
    service: 'system',
    message: 'ZombieCoder Orchestrator started',
    code: 'SYS_BOOT',
  });

  fastify.get('/logs', { preHandler: verifyJWT }, async (request, reply) => {
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });

    for (const log of logBuffer.slice(-50)) {
      reply.raw.write(`data: ${JSON.stringify(log)}\n\n`);
    }

    sseClients.add(reply.raw);

    request.raw.on('close', () => {
      sseClients.delete(reply.raw);
    });
  });

  fastify.get('/logs/recent', { preHandler: verifyJWT }, async (request) => {
    const query = request.query as { limit?: string; level?: string; service?: string };
    const limit = parseInt(query.limit || '50', 10);

    let filtered = [...logBuffer];
    if (query.level) filtered = filtered.filter((l) => l.level === query.level);
    if (query.service) filtered = filtered.filter((l) => l.service === query.service);

    return {
      logs: filtered.slice(-limit).reverse(),
      total: filtered.length,
    };
  });
};
