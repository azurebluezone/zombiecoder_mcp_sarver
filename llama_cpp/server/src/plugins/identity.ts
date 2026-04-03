import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import fs from 'node:fs';
import path from 'node:path';
import { IdentitySchema, type Identity } from '../utils/validation';

declare module 'fastify' {
  interface FastifyInstance {
    identity: Identity;
  }
}

const identityPluginFn: FastifyPluginAsync = async (fastify) => {
  const identityPath = path.resolve(process.cwd(), process.env.IDENTITY_PATH || 'configs/identity/identity.json');

  let identityData: Identity;
  try {
    const raw = fs.readFileSync(identityPath, 'utf-8');
    identityData = IdentitySchema.parse(JSON.parse(raw));
    fastify.log.info({ identity: identityData.name, version: identityData.version }, 'Identity loaded');
  } catch (err) {
    fastify.log.error({ err, code: 'ERR_IDENTITY_LOAD' }, 'Failed to load identity.json');
    throw new Error('ERR_IDENTITY_001: identity.json is missing or invalid');
  }

  fastify.decorate('identity', identityData);

  fastify.addHook('onSend', async (_request, reply) => {
    reply.header('X-Powered-By', identityData.sovereignty.api_header);
    reply.header('X-System-Version', identityData.version);
    reply.header('X-Owner', identityData.branding.owner);
  });

  if (process.env.IDENTITY_WATCH === 'true') {
    try {
      const watcher = fs.watch(identityPath, (eventType) => {
        if (eventType === 'change') {
          fastify.log.warn({ code: 'IDENTITY_TAMPER', file: identityPath }, 'identity.json has been modified');
        }
      });

      fastify.addHook('onClose', async () => {
        watcher.close();
      });
    } catch (err) {
      fastify.log.warn({ err }, 'Could not start identity file watcher');
    }
  }
};

export const identityPlugin = fp(identityPluginFn, {
  name: 'identity-plugin',
});
