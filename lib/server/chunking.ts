import { v4 as uuid } from "uuid";
import type { DocumentChunk } from "@/lib/types";
import { cleanText } from "@/lib/server/text-extraction";
import { createEmbedding } from "@/lib/server/embeddings";

type PageText = { pageNumber?: number; text: string };

export async function chunkPages(documentId: string, pages: PageText[]) {
  const chunks: DocumentChunk[] = [];
  let chunkIndex = 0;
  const maxWords = 850;
  const overlapWords = 120;

  for (const page of pages) {
    const words = cleanText(page.text).split(/\s+/).filter(Boolean);
    for (let start = 0; start < words.length; start += maxWords - overlapWords) {
      const slice = words.slice(start, start + maxWords);
      if (slice.length < 20) continue;
      const chunkText = slice.join(" ");
      chunks.push({
        id: uuid(),
        documentId,
        chunkText,
        chunkIndex: chunkIndex++,
        pageNumber: page.pageNumber,
        embedding: await createEmbedding(chunkText),
        metadata: { source: "upload", wordStart: start, wordCount: slice.length }
      });
    }
  }

  return chunks;
}
