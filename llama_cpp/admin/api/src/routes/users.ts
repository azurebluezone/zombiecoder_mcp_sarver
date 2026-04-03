import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

import { requireAdmin } from './auth';
import { createUser, deleteUser, loadDb, updateUser } from '../lib/users-store';
import { adminEvents } from './events';
import { pushAudit } from '../lib/audit';

const CreateUserSchema = z.object({
  username: z.string().min(2).max(64),
  display_name: z.string().min(1).max(128).optional(),
  role: z.enum(['admin', 'editor', 'viewer']).default('viewer'),
});

const PatchUserSchema = z.object({
  display_name: z.string().min(1).max(128).optional(),
  role: z.enum(['admin', 'editor', 'viewer']).optional(),
  disabled: z.boolean().optional(),
});

export const usersRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', { preHandler: requireAdmin }, async () => {
    const db = loadDb();
    return { users: db.users, total: db.users.length };
  });

  fastify.get('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const id = (request.params as any).id as string;
    const db = loadDb();
    const user = db.users.find((u) => u.id === id);
    if (!user) return reply.status(404).send({ error: 'ERR_USER_404', message: 'User not found' });
    return user;
  });

  fastify.post('/', { preHandler: requireAdmin }, async (request, reply) => {
    const parsed = CreateUserSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'ERR_VAL_001', message: 'Validation failed', details: parsed.error.issues });
    }

    const actor = (request as any).adminUser;

    try {
      const user = createUser(parsed.data);
      pushAudit({
        actor,
        action: 'user.create',
        target: `user:${user.id}`,
        success: true,
        metadata: { username: user.username, role: user.role },
      });
      adminEvents.emit({
        type: 'user.created',
        message: `User created: ${user.username}`,
        data: { user_id: user.id },
      });
      return reply.status(201).send(user);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      pushAudit({ actor, action: 'user.create', success: false, message });
      return reply.status(409).send({ error: 'ERR_USER_001', message });
    }
  });

  fastify.patch('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const id = (request.params as any).id as string;
    const parsed = PatchUserSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'ERR_VAL_001', message: 'Validation failed', details: parsed.error.issues });
    }

    const actor = (request as any).adminUser;

    try {
      const user = updateUser(id, parsed.data);
      pushAudit({ actor, action: 'user.update', target: `user:${id}`, success: true });
      adminEvents.emit({ type: 'user.updated', message: `User updated: ${id}`, data: { user_id: id } });
      return user;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      pushAudit({ actor, action: 'user.update', target: `user:${id}`, success: false, message });
      return reply.status(404).send({ error: 'ERR_USER_404', message });
    }
  });

  fastify.delete('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const id = (request.params as any).id as string;
    const actor = (request as any).adminUser;

    const deleted = deleteUser(id);
    if (deleted <= 0) {
      pushAudit({ actor, action: 'user.delete', target: `user:${id}`, success: false, message: 'User not found' });
      return reply.status(404).send({ error: 'ERR_USER_404', message: 'User not found' });
    }

    pushAudit({ actor, action: 'user.delete', target: `user:${id}`, success: true });
    adminEvents.emit({ type: 'user.deleted', message: `User deleted: ${id}`, data: { user_id: id } });
    return { success: true, deleted };
  });
};
