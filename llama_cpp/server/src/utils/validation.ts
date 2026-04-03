import { z } from 'zod';

export const IdentitySchema = z.object({
  name: z.string(),
  version: z.string(),
  tagline: z.string(),
  branding: z.object({
    owner: z.string(),
    organization: z.string(),
    address: z.string(),
    location: z.string(),
    contact: z.object({
      phone: z.string(),
      email: z.string().email(),
      website: z.string().url(),
    }),
  }),
  ethical_constraints: z.object({
    no_file_destruction: z.boolean(),
    no_unauthorized_changes: z.boolean(),
    honesty_in_knowledge_gaps: z.boolean(),
    transparency_in_limitations: z.boolean(),
    local_first_processing: z.boolean(),
  }),
  sovereignty: z.object({
    api_header: z.string(),
    immutable_identity: z.boolean(),
    identity_anchoring: z.boolean(),
  }),
});

export type Identity = z.infer<typeof IdentitySchema>;

export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().min(1).max(10000),
});

export const ChatRequestSchema = z.object({
  messages: z.array(ChatMessageSchema).min(1),
  stream: z.boolean().optional().default(true),
  include_sources: z.boolean().optional().default(true),
});

export const DocumentSchema = z.object({
  content: z.string().min(1),
  metadata: z
    .object({
      source: z.string(),
      category: z.string().optional(),
    })
    .passthrough(),
});

export const IngestRequestSchema = z.object({
  documents: z.array(DocumentSchema).min(1),
  collection: z.string().optional().default('default'),
});

export const SystemLogSchema = z.object({
  id: z.string().uuid(),
  timestamp: z.string().datetime(),
  level: z.enum(['info', 'warn', 'error']),
  service: z.string(),
  message: z.string(),
  code: z.string().optional(),
});

export type SystemLog = z.infer<typeof SystemLogSchema>;
