import type { DocumentChunk } from "@/lib/types";
import { cosineSimilarity, createEmbedding } from "@/lib/server/embeddings";
import { getChunks } from "@/lib/server/storage";

export async function retrieveRelevantChunks(documentId: string, question: string, topK = 6) {
  const chunks = await getChunks(documentId);
  const questionEmbedding = await createEmbedding(question);
  return chunks
    .map((chunk) => ({ chunk, score: hybridScore(chunk, question, questionEmbedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function hybridScore(chunk: DocumentChunk, question: string, questionEmbedding: number[]) {
  const vectorScore = cosineSimilarity(questionEmbedding, chunk.embedding);
  const lexicalScore = lexicalOverlap(question, chunk.chunkText);
  return vectorScore * 0.72 + lexicalScore * 0.28;
}

function lexicalOverlap(question: string, text: string) {
  const q = new Set(question.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
  if (!q.size) return 0;
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  let hits = 0;
  for (const word of words) if (q.has(word)) hits++;
  return Math.min(1, hits / Math.max(4, q.size));
}
