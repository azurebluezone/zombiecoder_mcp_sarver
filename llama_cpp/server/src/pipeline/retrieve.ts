import axios from 'axios';

export interface RetrievedContext {
  documents: string[];
  distances: number[];
  sources: string[];
}

export async function retrieveContext(query: string): Promise<RetrievedContext> {
  const vectorDbUrl = process.env.VECTOR_DB_URL || 'http://localhost:3031';

  try {
    const response = await axios.post(
      `${vectorDbUrl}/search`,
      { query, nResults: 5 },
      { timeout: 5000 }
    );

    const results = response.data?.results || [];
    const documents = results.map((r: any) => r.content).filter(Boolean);

    // Our lightweight vector service returns similarity (0..1). Convert to distance for scoring (lower is better)
    const distances = results
      .map((r: any) => (typeof r.similarity === 'number' ? 1 - r.similarity : undefined))
      .filter((d: any) => typeof d === 'number');

    const sources = results
      .map((r: any) => r.metadata?.source)
      .filter((s: any) => typeof s === 'string');

    return { documents, distances, sources };
  } catch {
    return { documents: [], distances: [], sources: [] };
  }
}
