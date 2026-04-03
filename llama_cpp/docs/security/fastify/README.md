# Fastify Security Baseline (Helmet + Rate Limit)

This documentation is extracted from `system-implementation-guide-main/backend/src/server.ts`.

## Helmet

Fastify registers Helmet as a security baseline. In the current implementation:

- `@fastify/helmet` is registered
- `contentSecurityPolicy` is disabled (likely to avoid breaking dev UIs)

```ts
await fastify.register(helmet, {
  contentSecurityPolicy: false,
});
```

**Notes**

- In production, consider a proper CSP policy instead of disabling it.
- Keep other security headers on by default.

## Rate Limiting

`@fastify/rate-limit` is registered:

```ts
await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});
```

**Notes**

- Tune `max` and `timeWindow` per endpoint category (auth vs chat vs health).
- Consider IP allowlist for internal services.

## CORS

```ts
await fastify.register(cors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
  credentials: true,
});
```

**Notes**

- Prefer explicit origins in production.
- Limit allowed headers to what you need.

## Recommendation

- Keep security middleware in a single place (server bootstrap) to avoid drift.
- Add request logging correlation ID.
- Add auth (API key/JWT) before exposing endpoints.
