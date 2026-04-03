import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

import { requireAdmin } from './auth';
import { adminEvents } from './events';
import { pushAudit } from '../lib/audit';

const VECTOR_DB_URL = process.env.VECTOR_DB_URL || 'http://127.0.0.1:3031';

const AddDocumentsSchema = z.object({
  documents: z.array(
    z.object({
      id: z.string().min(1),
      content: z.string().min(1),
      metadata: z.record(z.unknown()).optional(),
    })
  ),
});

const SearchSchema = z.object({
  query: z.string().min(1),
  nResults: z.number().min(1).max(100).default(5),
  where: z.record(z.unknown()).optional(),
});

const DeleteSchema = z.object({
  ids: z.array(z.string()).optional(),
  where: z.record(z.unknown()).optional(),
});

async function proxyJson(url: string, init: RequestInit) {
  const res = await fetch(url, init);
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { _non_json: true, text };
  }
  return { res, json };
}

export const vectorRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/health', { preHandler: requireAdmin }, async (request, reply) => {
    const actor = (request as any).adminUser;
    const { res, json } = await proxyJson(`${VECTOR_DB_URL}/health`, { method: 'GET' });
    pushAudit({ actor, action: 'vector.search', target: 'vector:health', success: res.ok });
    return reply.status(res.status).send(json);
  });

  fastify.get('/info', { preHandler: requireAdmin }, async (request, reply) => {
    const { res, json } = await proxyJson(`${VECTOR_DB_URL}/info`, { method: 'GET' });
    return reply.status(res.status).send(json);
  });

  fastify.post('/documents', { preHandler: requireAdmin }, async (request, reply) => {
    const parsed = AddDocumentsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'ERR_VAL_001', message: 'Validation failed', details: parsed.error.issues });
    }

    const actor = (request as any).adminUser;
    const { res, json } = await proxyJson(`${VECTOR_DB_URL}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    });

    pushAudit({
      actor,
      action: 'vector.add',
      target: 'vector:documents',
      success: res.ok,
      metadata: { added: parsed.data.documents.length },
    });

    if (res.ok) {
      adminEvents.emit({
        type: 'vector.documents.added',
        message: `Documents added: ${parsed.data.documents.length}`,
        data: { added: parsed.data.documents.length, ids: json?.ids },
      });
    }

    return reply.status(res.status).send(json);
  });

  fastify.get('/documents/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const id = (request.params as any).id as string;
    const { res, json } = await proxyJson(`${VECTOR_DB_URL}/documents/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
    return reply.status(res.status).send(json);
  });

  fastify.post('/search', { preHandler: requireAdmin }, async (request, reply) => {
    const parsed = SearchSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'ERR_VAL_001', message: 'Validation failed', details: parsed.error.issues });
    }

    const actor = (request as any).adminUser;
    const { res, json } = await proxyJson(`${VECTOR_DB_URL}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    });

    pushAudit({ actor, action: 'vector.search', target: 'vector:search', success: res.ok, metadata: { query: parsed.data.query } });
    return reply.status(res.status).send(json);
  });

  fastify.delete('/documents', { preHandler: requireAdmin }, async (request, reply) => {
    const parsed = DeleteSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'ERR_VAL_001', message: 'Validation failed', details: parsed.error.issues });
    }

    const actor = (request as any).adminUser;
    const { res, json } = await proxyJson(`${VECTOR_DB_URL}/documents`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    });

    pushAudit({ actor, action: 'vector.delete', target: 'vector:documents', success: res.ok });
    if (res.ok) {
      adminEvents.emit({ type: 'vector.documents.deleted', message: 'Documents deleted', data: json });
    }
    return reply.status(res.status).send(json);
  });

  fastify.delete('/clear', { preHandler: requireAdmin }, async (request, reply) => {
    const actor = (request as any).adminUser;
    const { res, json } = await proxyJson(`${VECTOR_DB_URL}/clear`, { method: 'DELETE' });

    pushAudit({ actor, action: 'vector.clear', target: 'vector:clear', success: res.ok });
    if (res.ok) {
      adminEvents.emit({ type: 'vector.cleared', message: 'Vector store cleared', data: json });
    }
    return reply.status(res.status).send(json);
  });
};
