# Vector DB Service

- Runtime: Node.js (tsx)
- HTTP framework: Hono
- Storage: In-memory (lightweight dev/default)

## Endpoints

- GET `/health`
- GET `/info`
- POST `/documents`
- POST `/search`
- GET `/documents/:id`
- DELETE `/documents`
- DELETE `/clear`
- POST `/similarity`

## Notes

- This is intentionally lightweight and fast.
- The gateway (`server/`) talks to this service via `VECTOR_DB_URL`.
