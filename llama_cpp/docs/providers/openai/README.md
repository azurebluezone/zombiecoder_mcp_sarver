# Provider: OpenAI (Separated)

This folder exists to keep cloud-provider integration separated from local llama.cpp.

## Configuration (draft)

- `OPENAI_API_KEY`

## Notes

- Keep provider-specific SDK and adapters isolated.
- Avoid mixing with llama.cpp runtime logic.
