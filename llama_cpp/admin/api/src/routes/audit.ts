import { FastifyPluginAsync } from 'fastify';

import { requireAdmin } from './auth';
import { getAuditRecent } from '../lib/audit';

export const auditRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/recent', { preHandler: requireAdmin }, async (request) => {
    const query = request.query as { limit?: string };
    const limitRaw = parseInt(query.limit || '50', 10);
    const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(500, limitRaw)) : 50;
    return {
      audit: getAuditRecent(limit),
      limit,
    };
  });
};
