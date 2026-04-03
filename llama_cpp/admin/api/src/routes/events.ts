import { FastifyPluginAsync } from 'fastify';

import { requireAdmin } from './auth';
import { adminEvents } from '../lib/events';

export { adminEvents };

export const eventsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/events', { preHandler: requireAdmin }, async (request, reply) => {
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });

    for (const evt of adminEvents.recent(50)) {
      reply.raw.write(`data: ${JSON.stringify(evt)}\n\n`);
    }

    adminEvents.addClient(reply.raw);

    request.raw.on('close', () => {
      adminEvents.removeClient(reply.raw);
    });
  });
};
