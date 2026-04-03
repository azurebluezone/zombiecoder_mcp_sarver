# Server

## Purpose

This folder will contain the **LLM Gateway server** implementation (HTTP API, SSE streaming, auth, rate limits, audit logging).

## Recommended Subfolders

- `server/src/` - application code
- `server/src/routes/` - route handlers
- `server/src/plugins/` - fastify plugins (helmet, rate-limit, cors, logger)
- `server/src/providers/` - provider adapters (llama.cpp local + cloud providers separated)
- `server/src/rag/` - retrieval + scoring
- `server/src/guardrails/` - safety checks
- `server/test/` - unit/integration tests

## Notes

- Keep provider logic isolated.
- Keep env variable definitions documented in `configs/` + `docs/scaffolds/env/`.
