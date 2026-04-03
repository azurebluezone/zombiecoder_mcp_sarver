import { FastifyPluginAsync } from 'fastify';
import fs from 'node:fs';

import { verifyJWT } from './auth';

export const matrixRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/summary', { preHandler: verifyJWT }, async () => {
    const vectorDbUrl = process.env.VECTOR_DB_URL || 'http://localhost:3031';
    const modelPath = process.env.LLM_MODEL_PATH || './models/gguf/model.gguf';

    const nodes: any[] = [];

    nodes.push({
      node_id: 'gateway',
      name: 'llm-gateway',
      status: 'healthy',
      service_type: 'Fastify Gateway',
      metrics: { cpu_usage: 0, mem_available: 0, latency_ms: 0, uptime_seconds: process.uptime() },
      last_check: new Date().toISOString(),
    });

    nodes.push({
      node_id: 'llm-engine',
      name: 'llm-engine',
      status: fs.existsSync(modelPath) ? 'healthy' : 'critical',
      service_type: 'LLM Engine (node-llama-cpp)',
      metrics: { cpu_usage: 0, mem_available: 0, latency_ms: 0, uptime_seconds: 0 },
      last_check: new Date().toISOString(),
    });

    let vectorStatus: 'healthy' | 'critical' = 'healthy';
    let latency = 0;
    try {
      const start = Date.now();
      const res = await fetch(`${vectorDbUrl}/health`, { signal: AbortSignal.timeout(3000) });
      latency = Date.now() - start;
      if (!res.ok) vectorStatus = 'critical';
    } catch {
      vectorStatus = 'critical';
      latency = -1;
    }

    nodes.push({
      node_id: 'vector-db',
      name: 'vector-db',
      status: vectorStatus,
      service_type: 'Vector DB Service',
      metrics: { cpu_usage: 0, mem_available: 0, latency_ms: latency, uptime_seconds: 0 },
      last_check: new Date().toISOString(),
    });

    const healthy = nodes.filter((n) => n.status === 'healthy').length;
    const critical = nodes.filter((n) => n.status === 'critical').length;

    return {
      nodes,
      total: nodes.length,
      healthy,
      warning: 0,
      critical,
    };
  });

  fastify.get('/ping', async () => ({ ok: true }));
};
