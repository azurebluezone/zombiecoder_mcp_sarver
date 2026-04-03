# ZombieCoder Admin API

Admin-only HTTP API for operating the gateway and its supporting services.

## Run

From repo root:

- Dev (watch):
  - `./scripts/dev.sh`
- Start (non-watch):
  - `./scripts/start.sh`

Admin API defaults:
- URL: `http://127.0.0.1:5050`
- Health: `GET /health`

## Environment Variables

- `ADMIN_PORT` (default: `5050`)
- `ADMIN_HOST` (default: `127.0.0.1`)
- `GATEWAY_URL` (default: `http://127.0.0.1:5000`)
- `VECTOR_DB_URL` (default: `http://127.0.0.1:3031`)
- `JWT_SECRET` (must match gateway)
- `NODE_ENV` (`development` / `production`)

## Authentication

Admin API **reuses gateway JWT**.

1) Get a JWT from gateway:

```bash
curl -sS -H 'X-API-Key: zombiecoder_api_key_2026' http://127.0.0.1:5000/v1/auth
```

2) Use the returned token:

- `Authorization: Bearer <token>`

Admin endpoints require `role=admin` in JWT.

## Endpoints

### System
- `GET /health`
- `GET /admin/v1/whoami`
- `GET /admin/v1/events` (SSE)

### Users
- `GET /admin/v1/users`
- `GET /admin/v1/users/:id`
- `POST /admin/v1/users`
- `PATCH /admin/v1/users/:id`
- `DELETE /admin/v1/users/:id`

Users are stored in a local JSON file:
- `ADMIN_USERS_DB_PATH` (default `./configs/users.json` relative to `admin/api/`)

### Vector DB (Proxy)
- `GET /admin/v1/vector/health`
- `GET /admin/v1/vector/info`
- `POST /admin/v1/vector/documents`
- `GET /admin/v1/vector/documents/:id`
- `POST /admin/v1/vector/search`
- `DELETE /admin/v1/vector/documents`
- `DELETE /admin/v1/vector/clear`

### Gateway Model Control (Proxy)
- `GET /admin/v1/models/status`
- `POST /admin/v1/models/load`
- `POST /admin/v1/models/unload`

## Quick Test (curl)

```bash
TOKEN=$(curl -sS -H 'X-API-Key: zombiecoder_api_key_2026' http://127.0.0.1:5000/v1/auth | jq -r .token)

curl -sS -H "Authorization: Bearer $TOKEN" http://127.0.0.1:5050/admin/v1/users
curl -sS -H "Authorization: Bearer $TOKEN" http://127.0.0.1:5050/admin/v1/vector/health
curl -sS -H "Authorization: Bearer $TOKEN" http://127.0.0.1:5050/admin/v1/models/status
```
