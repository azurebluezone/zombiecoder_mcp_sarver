# Provider: Z-AI (Separated)

This folder exists to keep Z-AI integration separated from local llama.cpp.

## Evidence

The upstream `new/` project includes `z-ai-web-dev-sdk` dependency.

## Configuration (draft)

- `ZAI_API_KEY` (or provider-specific)

## Notes

- Keep provider adapters isolated.
- Ensure a fallback path to llama.cpp.
