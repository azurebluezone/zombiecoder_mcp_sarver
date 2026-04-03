import { FastifyPluginAsync } from 'fastify';
import axios from 'axios';

import { verifyJWT } from './auth';

export const knowledgeRoutes: FastifyPluginAsync = async (fastify) => {
  const vectorDbUrl = process.env.VECTOR_DB_URL || 'http://localhost:3031';

  fastify.post('/search', { preHandler: verifyJWT }, async (request, reply) => {
    const body = request.body as { query?: string; n_results?: number; where?: Record<string, unknown> };

    if (!body?.query) {
      return reply.status(400).send({
        error: 'ERR_VAL_001',
        message: 'Query is required.',
      });
    }

    try {
      const response = await axios.post(
        `${vectorDbUrl}/search`,
        { query: body.query, nResults: body.n_results || 5, where: body.where },
        { timeout: 5000 }
      );

      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return reply.status(503).send({
        error: 'ERR_RAG_001',
        message: `Knowledge base query failed: ${message}`,
      });
    }
  });
};
