import { FastifyPluginAsync } from 'fastify';

import { requireAdmin } from './auth';
import { adminEvents } from './events';
import { pushAudit } from '../lib/audit';

const GATEWAY_URL = process.env.GATEWAY_URL || 'http://127.0.0.1:5000';

async function proxyGateway(path: string, init: RequestInit) {
  const res = await fetch(`${GATEWAY_URL}${path}`, init);
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { _non_json: true, text };
  }
  return { res, json };
}

export const modelsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/status', { preHandler: requireAdmin }, async (request, reply) => {
    const actor = (request as any).adminUser;
    const { res, json } = await proxyGateway('/v1/system/models/status', {
      method: 'GET',
      headers: { Authorization: request.headers.authorization as string },
    });
    pushAudit({ actor, action: 'auth.allowed', target: 'models:status', success: res.ok });
    return reply.status(res.status).send(json);
  });

  fastify.post('/load', { preHandler: requireAdmin }, async (request, reply) => {
    const actor = (request as any).adminUser;
    const { res, json } = await proxyGateway('/v1/system/models/load', {
      method: 'POST',
      headers: { Authorization: request.headers.authorization as string },
    });

    pushAudit({ actor, action: 'auth.allowed', target: 'models:load', success: res.ok });
    if (res.ok) adminEvents.emit({ type: 'model.loaded', message: 'Model loaded', data: json });
    return reply.status(res.status).send(json);
  });

  fastify.post('/unload', { preHandler: requireAdmin }, async (request, reply) => {
    const actor = (request as any).adminUser;
    const { res, json } = await proxyGateway('/v1/system/models/unload', {
      method: 'POST',
      headers: { Authorization: request.headers.authorization as string },
    });

    pushAudit({ actor, action: 'auth.allowed', target: 'models:unload', success: res.ok });
    if (res.ok) adminEvents.emit({ type: 'model.unloaded', message: 'Model unloaded', data: json });
    return reply.status(res.status).send(json);
  });
};
