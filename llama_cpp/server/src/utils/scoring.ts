export interface ScoringResult {
  similarity_score: number;
  confidence: number;
  is_reliable: boolean;
  disclaimer: string | null;
  sources: string[];
}

const CONFIDENCE_THRESHOLD = parseFloat(process.env.CONFIDENCE_THRESHOLD || '0.8');

export function calculateReliabilityScore(distances: number[], sources: string[]): ScoringResult {
  if (distances.length === 0) {
    return {
      similarity_score: 0,
      confidence: 0,
      is_reliable: false,
      disclaimer: 'আমি এই তথ্যটি নিয়ে নিশ্চিত নই — আমার নলেজ বেসে এই বিষয়ে কোনো তথ্য পাওয়া যায়নি।',
      sources: [],
    };
  }

  const similarities = distances.map((d) => Math.max(0, 1 - d));
  const avgSimilarity = similarities.reduce((a, b) => a + b, 0) / similarities.length;
  const maxSimilarity = Math.max(...similarities);

  const confidence = maxSimilarity * 0.7 + avgSimilarity * 0.3;
  const isReliable = confidence >= CONFIDENCE_THRESHOLD;

  let disclaimer: string | null = null;
  if (!isReliable) {
    disclaimer =
      confidence < 0.4
        ? 'আমি এই তথ্যটি নিয়ে নিশ্চিত নই — এই মুহূর্তে আমার প্রাপ্ত ডেটাবেসের ভিত্তিতে এটি সম্পূর্ণ নিশ্চিত বলা যাচ্ছে না।'
        : 'আমি এই তথ্যটি নিয়ে নিশ্চিত নই, তবে আমার জ্ঞান অনুযায়ী নিম্নলিখিত তথ্য প্রদান করছি।';
  }

  return {
    similarity_score: parseFloat(avgSimilarity.toFixed(4)),
    confidence: parseFloat(confidence.toFixed(4)),
    is_reliable: isReliable,
    disclaimer,
    sources: isReliable ? sources : sources.slice(0, 2),
  };
}

export function formatSourceAttribution(sources: string[]): string {
  if (sources.length === 0) return '';
  const formatted = sources.map((s, i) => `[${i + 1}] ${s}`).join('\n');
  return `\n\n📎 সূত্র:\n${formatted}`;
}
