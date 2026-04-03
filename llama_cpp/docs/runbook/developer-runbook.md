# Developer Runbook (ZombieCoder LLM Gateway)

## Scope

This repository is organized as a **documentation-first** project. The goal is that you can implement the gateway by following the docs and scaffolds.

## Current Status (What we organized)

- New documentation index: `docs/dacumentation.html`
- Main project folders created:
  - `models/`, `server/`, `admin/`, `services/`, `configs/`, `scripts/`, `shared/`, `providers/`
- Documentation folders created:
  - `docs/blueprints/`, `docs/runbook/`, `docs/security/`, `docs/providers/`, `docs/scaffolds/`

## Where to put what

- Models (GGUF): `models/`
- Gateway API server: `server/`
- Admin product: `admin/`
- Supporting services: `services/`
- Tracked configuration templates: `configs/`
- Scripts: `scripts/`
- Shared libs/types: `shared/`

## Provider separation rule (important)

- llama.cpp provider is the default local path.
- Cloud providers (OpenAI/Gemini/Z-AI) stay isolated so they do not complicate llama.cpp runtime.

Docs: `docs/providers/`
Code: `server/src/providers/`

## Next Implementation Tasks

1. Add `.gitignore` entries for `models/` binaries and local secrets.
2. Add `configs/env/.env.example`.
3. Start implementing `server/src/` Fastify bootstrap.
4. Implement llama.cpp adapter.
5. Add vector service under `services/vector-db/`.

