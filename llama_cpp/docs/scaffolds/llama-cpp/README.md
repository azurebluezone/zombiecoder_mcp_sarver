# llama.cpp (Scaffold)

## Goal

Local-first inference provider using GGUF models.

## To Implement

- Model directory layout
- Model registry/config
- GPU/CPU runtime selection
- Health check + warmup

## Suggested Structure

- `models/` (ignored)
- `configs/models/` (tracked)

## Required Environment Variables (draft)

- `LLAMA_MODEL_PATH`
- `LLAMA_CONTEXT_SIZE`
- `LLAMA_THREADS`
- `LLAMA_GPU_LAYERS`
