import { FastifyPluginAsync } from 'fastify';
import jwt from 'jsonwebtoken';

declare module 'fastify' {
  interface FastifyRequest {
    adminUser?: { id: string; role: string };
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';

export async function verifyAdminJWT(request: any, reply: any) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return reply.status(401).send({
      error: 'ERR_AUTH_001',
      message: 'Invalid or missing JWT token.',
    });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string };
    request.adminUser = decoded;
  } catch {
    return reply.status(401).send({
      error: 'ERR_AUTH_001',
      message: 'JWT token expired or invalid.',
    });
  }
}

export async function requireAdmin(request: any, reply: any) {
  await verifyAdminJWT(request, reply);
  if (reply.sent) return;
  if (request.adminUser && request.adminUser.role !== 'admin') {
    return reply.status(403).send({
      error: 'ERR_AUTH_002',
      message: 'Admin access required.',
    });
  }
}

export const authPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.get('/whoami', { preHandler: requireAdmin }, async (request) => {
    return {
      user: request.adminUser,
    };
  });
};
