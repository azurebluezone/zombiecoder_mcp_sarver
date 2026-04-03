import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import { serve } from '@hono/node-server';

interface Document {
  id: string;
  content: string;
  metadata: Record<string, unknown>;
  embedding: number[];
  createdAt: Date;
}

interface SearchResult {
  id: string;
  content: string;
  metadata: Record<string, unknown>;
  distance: number;
  similarity: number;
}

const PORT = parseInt(process.env.VECTOR_DB_PORT || '3031', 10);
const EMBEDDING_DIMENSION = 384;

class VectorStore {
  private documents: Map<string, Document> = new Map();

  generateEmbedding(text: string): number[] {
    const embedding: number[] = new Array(EMBEDDING_DIMENSION).fill(0);
    const words = text.toLowerCase().split(/\s+/);

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      for (let j = 0; j < word.length && j < embedding.length; j++) {
        const charCode = word.charCodeAt(j) || 0;
        const idx = (i * word.length + j) % embedding.length;
        embedding[idx] = (embedding[idx] + charCode / 255) / 2;
      }
    }

    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map((val) => val / (magnitude || 1));
  }

  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      magnitudeA += a[i] * a[i];
      magnitudeB += b[i] * b[i];
    }

    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);

    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (magnitudeA * magnitudeB);
  }

  add(id: string, content: string, metadata: Record<string, unknown> = {}): void {
    const embedding = this.generateEmbedding(content);
    this.documents.set(id, {
      id,
      content,
      metadata: { ...metadata, createdAt: new Date().toISOString() },
      embedding,
      createdAt: new Date(),
    });
  }

  get(id: string): Document | undefined {
    return this.documents.get(id);
  }

  delete(id: string): boolean {
    return this.documents.delete(id);
  }

  deleteMany(ids?: string[], where?: Record<string, unknown>): number {
    if (ids) {
      let count = 0;
      for (const id of ids) {
        if (this.documents.delete(id)) count++;
      }
      return count;
    }

    if (where) {
      let count = 0;
      for (const [id, doc] of this.documents) {
        let matches = true;
        for (const [key, value] of Object.entries(where)) {
          if ((doc.metadata as any)[key] !== value) {
            matches = false;
            break;
          }
        }
        if (matches) {
          this.documents.delete(id);
          count++;
        }
      }
      return count;
    }

    return 0;
  }

  clear(): number {
    const count = this.documents.size;
    this.documents.clear();
    return count;
  }

  search(query: string, nResults: number = 5, where?: Record<string, unknown>): SearchResult[] {
    const queryEmbedding = this.generateEmbedding(query);
    const results: SearchResult[] = [];

    for (const doc of this.documents.values()) {
      if (where) {
        let matches = true;
        for (const [key, value] of Object.entries(where)) {
          if ((doc.metadata as any)[key] !== value) {
            matches = false;
            break;
          }
        }
        if (!matches) continue;
      }

      const similarity = this.cosineSimilarity(queryEmbedding, doc.embedding);
      const distance = 1 - similarity;

      results.push({
        id: doc.id,
        content: doc.content,
        metadata: doc.metadata,
        distance,
        similarity: Math.round(similarity * 1000) / 1000,
      });
    }

    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, nResults);
  }

  count(): number {
    return this.documents.size;
  }
}

const store = new VectorStore();

const AddDocumentSchema = z.object({
  documents: z.array(
    z.object({
      id: z.string(),
      content: z.string().min(1),
      metadata: z.record(z.unknown()).optional(),
    })
  ),
});

const SearchSchema = z.object({
  query: z.string().min(1),
  nResults: z.number().min(1).max(100).default(5),
  where: z.record(z.unknown()).optional(),
});

const DeleteSchema = z.object({
  ids: z.array(z.string()).optional(),
  where: z.record(z.unknown()).optional(),
});

const app = new Hono();

app.use(
  '*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
);

app.get('/health', (c) =>
  c.json({
    status: 'healthy',
    service: 'vector-db-service',
    store: 'in-memory',
    documentCount: store.count(),
    timestamp: new Date().toISOString(),
  })
);

app.get('/info', (c) =>
  c.json({
    collection: 'zombiecoder_knowledge',
    documentCount: store.count(),
    status: 'ready',
    metadata: {
      description: 'ZombieCoder Knowledge Base',
      owner: 'Sahon Srabon',
      organization: 'Developer Zone',
    },
  })
);

app.post('/documents', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = AddDocumentSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Invalid request', details: parsed.error.issues }, 400);

  const { documents } = parsed.data;
  const ids: string[] = [];

  for (const doc of documents) {
    store.add(doc.id, doc.content, doc.metadata);
    ids.push(doc.id);
  }

  return c.json({ success: true, added: documents.length, ids });
});

app.post('/search', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = SearchSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Invalid request', details: parsed.error.issues }, 400);

  const { query, nResults, where } = parsed.data;
  const results = store.search(query, nResults, where);
  return c.json({ query, results, totalFound: results.length });
});

app.get('/documents/:id', (c) => {
  const id = c.req.param('id');
  const doc = store.get(id);
  if (!doc) return c.json({ error: 'Document not found' }, 404);

  return c.json({
    id: doc.id,
    content: doc.content,
    metadata: doc.metadata,
    createdAt: doc.createdAt,
  });
});

app.delete('/documents', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = DeleteSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Invalid request', details: parsed.error.issues }, 400);

  const { ids, where } = parsed.data;
  if (!ids && !where) return c.json({ error: 'Must provide ids or where filter' }, 400);

  const deleted = store.deleteMany(ids, where);
  return c.json({ success: true, deleted });
});

app.delete('/clear', (c) => {
  const deleted = store.clear();
  return c.json({ success: true, deleted });
});

app.post('/similarity', async (c) => {
  const body = (await c.req.json().catch(() => null)) as any;
  if (!body?.text1 || !body?.text2) return c.json({ error: 'Both text1 and text2 are required' }, 400);

  const emb1 = store.generateEmbedding(body.text1);
  const emb2 = store.generateEmbedding(body.text2);
  const similarity = store.cosineSimilarity(emb1, emb2);

  return c.json({
    similarity: Math.round(similarity * 1000) / 1000,
    threshold: 0.8,
    isAboveThreshold: similarity >= 0.8,
  });
});

serve({ port: PORT, fetch: app.fetch });
console.log(`[VectorDB] Service running at http://localhost:${PORT}`);
