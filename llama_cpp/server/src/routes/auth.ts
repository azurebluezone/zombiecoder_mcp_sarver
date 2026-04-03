import { FastifyPluginAsync } from 'fastify';
import jwt from 'jsonwebtoken';

declare module 'fastify' {
  interface FastifyRequest {
    user?: { id: string; role: string };
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';

export async function verifyJWT(request: any, reply: any) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return reply.status(401).send({
      error: 'ERR_AUTH_001',
      message: 'Invalid or missing JWT token. Use /api/v1/auth to obtain one.',
    });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string };
    request.user = decoded;
  } catch {
    return reply.status(401).send({
      error: 'ERR_AUTH_001',
      message: 'JWT token expired or invalid.',
    });
  }
}

export async function requireAdmin(request: any, reply: any) {
  await verifyJWT(request, reply);
  if (reply.sent) return;
  if (request.user && request.user.role !== 'admin') {
    return reply.status(403).send({
      error: 'ERR_AUTH_002',
      message: 'Insufficient role permissions. Admin access required.',
    });
  }
}

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/auth', async (request, reply) => {
    const apiKey = request.headers['x-api-key'] as string;
    const expectedKey = process.env.API_KEY;

    if (!apiKey || !expectedKey || apiKey !== expectedKey) {
      return reply.status(401).send({
        error: 'ERR_AUTH_001',
        message: 'Invalid API key.',
      });
    }

    const expiry = parseInt(process.env.JWT_EXPIRY || '3600', 10);

    const token = jwt.sign({ id: 'admin-user', role: 'admin' }, JWT_SECRET, {
      expiresIn: expiry,
    });

    return {
      token,
      expires_in: expiry,
      user: {
        id: 'admin-user',
        role: 'admin',
      },
    };
  });

  // Also support POST for compatibility
  fastify.post('/auth', async (request, reply) => {
    const apiKey = request.headers['x-api-key'] as string;
    const expectedKey = process.env.API_KEY;

    if (!apiKey || !expectedKey || apiKey !== expectedKey) {
      return reply.status(401).send({
        error: 'ERR_AUTH_001',
        message: 'Invalid API key.',
      });
    }

    const expiry = parseInt(process.env.JWT_EXPIRY || '3600', 10);

    const token = jwt.sign({ id: 'admin-user', role: 'admin' }, JWT_SECRET, {
      expiresIn: expiry,
    });

    return {
      token,
      expires_in: expiry,
      user: {
        id: 'admin-user',
        role: 'admin',
      },
    };
  });
};
