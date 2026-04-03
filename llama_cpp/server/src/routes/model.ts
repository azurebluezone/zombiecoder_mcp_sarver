import { FastifyPluginAsync } from 'fastify';

import { requireAdmin } from './auth';
import { ensureModelLoaded, unloadModel, getModelStatus } from '../providers/llama/engine';

export const modelRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/models/status', { preHandler: requireAdmin }, async () => {
    return getModelStatus();
  });

  fastify.post('/models/load', { preHandler: requireAdmin }, async (_request, reply) => {
    try {
      await ensureModelLoaded();
      return reply.status(200).send({ success: true, status: getModelStatus() });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return reply.status(503).send({ error: 'ERR_SYS_002', message });
    }
  });

  fastify.post('/models/unload', { preHandler: requireAdmin }, async () => {
    await unloadModel();
    return { success: true, status: getModelStatus() };
  });
};
