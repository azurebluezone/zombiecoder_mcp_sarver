# Vector DB Service (Scaffold)

## Goal

Dedicated vector service for documents and semantic search.

## API Contract (draft)

- `GET /health`
- `POST /documents`
- `POST /search`
- `POST /similarity`

## Notes

- Keep vector service isolated from LLM provider.
- Prefer persistence (not in-memory) for production.
