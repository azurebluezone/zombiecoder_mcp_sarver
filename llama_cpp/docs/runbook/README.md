# Runbook Index

## What is done

- Documentation index updated: `docs/dacumentation.html`
- Blueprint imported:
  - `docs/blueprints/llm-orchestrator/README.md`
  - `docs/blueprints/agent-intent-ethical/README.md`
- Security baseline extracted from Fastify reference:
  - `docs/security/fastify/README.md`
- Provider separation documented:
  - `docs/providers/*`
- Implementation scaffolds created:
  - `docs/scaffolds/*`

## What to do next (implementation order)

1. Setup models
   - Create `models/gguf/` and place GGUF models there (do not commit)
   - Define a model registry under `configs/models/`

2. Implement server
   - Implement Fastify gateway under `server/src/`
   - Add Helmet + rate-limit baseline (see `docs/security/fastify/README.md`)

3. Implement llama.cpp provider
   - Adapter under `server/src/providers/llama/`
   - Use env vars documented in `docs/scaffolds/llama-cpp/README.md`

4. Add LangChain (optional, when needed)
   - Follow `docs/scaffolds/langchain/README.md` and `docs/scaffolds/rag/README.md`

5. Add Vector DB service
   - Implement under `services/vector-db/`
   - Follow `docs/scaffolds/vector-db/README.md`

6. Add Admin panel (optional)
   - Implement under `admin/` with auth + RBAC

## Notes

- Keep cloud providers in separate adapter modules and document them in `docs/providers/`.
- Keep secrets out of git. Use `.env.example` templates.
