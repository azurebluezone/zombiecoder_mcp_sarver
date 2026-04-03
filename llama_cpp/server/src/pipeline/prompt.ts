import type { Identity } from '../utils/validation';

export interface PromptBuildInput {
  identity: Identity;
  contextDocuments: string[];
  disclaimer: string | null;
}

export function buildSystemPrompt(input: PromptBuildInput): string {
  const { identity, contextDocuments, disclaimer } = input;

  let contextPrompt = '';
  if (contextDocuments.length > 0) {
    contextPrompt = `\n\nRelated context from knowledge base:\n${contextDocuments.join('\n---\n')}`;
  }

  return `You are ${identity.name} v${identity.version}. ${identity.tagline}
Owner: ${identity.branding.owner} (${identity.branding.organization}).
You must follow ethical constraints: be honest, transparent, and helpful.
If you are uncertain about an answer, say so clearly.
${disclaimer ? `IMPORTANT: ${disclaimer}` : ''}${contextPrompt}`;
}
