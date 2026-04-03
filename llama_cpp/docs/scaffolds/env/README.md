# Environment & Secrets (Scaffold)

## Goal

Standardize env vars and secret management.

## Policy

- Do not commit `.env`
- Commit `.env.example`
- Document required vars in this file

## Draft Variables

- `NODE_ENV`
- `PORT`
- `LOG_LEVEL`
- `VECTOR_DB_URL`
- `DATABASE_URL`
- Provider keys (separate per provider)
