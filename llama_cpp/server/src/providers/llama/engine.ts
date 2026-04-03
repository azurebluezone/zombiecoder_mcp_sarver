import path from 'node:path';
import fs from 'node:fs';

type LlamaModule = typeof import('node-llama-cpp');

let llamaMod: LlamaModule | null = null;
let llamaInstance: any = null;
let loadedModel: any = null;
let loadedContext: any = null;
let loadedSequence: any = null;
let sequenceLock: Promise<void> = Promise.resolve();

function resolveModelPath(modelPath: string) {
  if (path.isAbsolute(modelPath)) {
    return { resolved: modelPath, tried: [modelPath] };
  }

  const fromCwd = path.resolve(process.cwd(), modelPath);
  const fromParent = path.resolve(process.cwd(), '..', modelPath);
  return {
    resolved: fs.existsSync(fromCwd) ? fromCwd : fromParent,
    tried: [fromCwd, fromParent],
  };
}

export function getModelStatus() {
  const modelPath = process.env.LLM_MODEL_PATH || '../models/gguf/model.gguf';
  const { resolved, tried } = resolveModelPath(modelPath);

  return {
    configured_model_path: modelPath,
    resolved_model_path: resolved,
    tried_paths: tried,
    exists: fs.existsSync(resolved),
    loaded: Boolean(loadedModel && loadedContext),
    context_size: parseInt(process.env.LLM_CONTEXT_SIZE || '4096', 10),
    threads: parseInt(process.env.LLM_THREADS || '4', 10),
    gpu_layers: parseInt(process.env.LLM_GPU_LAYERS || '0', 10),
  };
}

async function getLlamaModule(): Promise<LlamaModule> {
  if (!llamaMod) {
    llamaMod = (await import('node-llama-cpp')) as LlamaModule;
  }
  return llamaMod;
}

export type ChatChunkHandler = (chunk: string) => void;

export interface GenerateOptions {
  systemPrompt: string;
  userMessage: string;
  stream: boolean;
  onChunk?: ChatChunkHandler;
}

export async function ensureModelLoaded() {
  const modelPath = process.env.LLM_MODEL_PATH || '../models/gguf/model.gguf';
  const { resolved, tried } = resolveModelPath(modelPath);

  if (!fs.existsSync(resolved)) {
    throw new Error(
      `ERR_SYS_002: LLM model file not found. Configured=${modelPath} Tried=${tried.join(', ')}`
    );
  }

  if (loadedModel && loadedContext) {
    return { model: loadedModel, context: loadedContext };
  }

  const { getLlama } = await getLlamaModule();

  if (!llamaInstance) {
    llamaInstance = await getLlama();
  }

  loadedModel = await llamaInstance.loadModel({ modelPath: resolved });
  loadedContext = await loadedModel.createContext({
    contextSize: parseInt(process.env.LLM_CONTEXT_SIZE || '4096', 10),
  });
  loadedSequence = loadedContext.getSequence();

  return { model: loadedModel, context: loadedContext };
}

export async function unloadModel() {
  loadedContext = null;
  loadedSequence = null;
  loadedModel = null;
  llamaInstance = null;
  // node-llama-cpp uses GC/native cleanup; explicit close is version dependent.
}

async function withSequenceLock<T>(fn: () => Promise<T>): Promise<T> {
  const prev = sequenceLock;
  let release!: () => void;
  sequenceLock = new Promise<void>((resolve) => {
    release = resolve;
  });

  await prev;
  try {
    return await fn();
  } finally {
    release();
  }
}

export async function generateChatCompletion(opts: GenerateOptions): Promise<string> {
  const { systemPrompt, userMessage, stream, onChunk } = opts;

  await ensureModelLoaded();
  const { LlamaChatSession } = await getLlamaModule();

  return withSequenceLock(async () => {
    const session = new LlamaChatSession({
      contextSequence: loadedSequence,
      systemPrompt,
    });

    if (stream) {
      let full = '';
      await session.prompt(userMessage, {
        onTextChunk: (text: string) => {
          full += text;
          onChunk?.(text);
        },
      });
      return full;
    }

    const result = await session.prompt(userMessage);
    return result;
  });
}
