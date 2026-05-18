const dimensions = 384;

export async function createEmbedding(text: string): Promise<number[]> {
  if (process.env.GEMINI_API_KEY) {
    try {
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.embedContent({
        model: "text-embedding-004",
        contents: text.slice(0, 8000)
      });
      const values = response.embeddings?.[0]?.values;
      if (values?.length) return normalize(values);
    } catch (error) {
      console.warn("Gemini embeddings unavailable, falling back to local hash embedding.", error);
    }
  }

  return localEmbedding(text);
}

export function localEmbedding(text: string) {
  const vector = Array.from({ length: dimensions }, () => 0);
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  for (const token of tokens) {
    let hash = 2166136261;
    for (let index = 0; index < token.length; index++) {
      hash ^= token.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    vector[Math.abs(hash) % dimensions] += 1;
  }
  return normalize(vector);
}

export function cosineSimilarity(a: number[], b: number[]) {
  const length = Math.min(a.length, b.length);
  let score = 0;
  for (let index = 0; index < length; index++) score += a[index] * b[index];
  return score;
}

function normalize(vector: number[]) {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}
