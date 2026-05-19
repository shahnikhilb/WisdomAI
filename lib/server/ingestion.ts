import { chunkPages } from "@/lib/server/chunking";
import { extractText } from "@/lib/server/text-extraction";
import { normalizeExtractedText } from "@/lib/server/gemini-ocr";
import { inspectDocumentText } from "@/lib/server/lobstertrap";
import { addSecurityEvent, getDocumentById, replaceChunks, updateDocument } from "@/lib/server/storage";

export async function ingestDocument(documentId: string, filePath: string, mimeType: string) {
  try {
    await updateDocument(documentId, { status: "extracting", statusMessage: "Extracting text from the uploaded book." });
    const rawPages = await extractText(filePath, mimeType);
    const document = await getDocumentById(documentId);
    await updateDocument(documentId, { status: "normalizing", statusMessage: "Detecting language and improving OCR quality with Gemini when needed." });
    const normalized = await normalizeExtractedText({
      filePath,
      mimeType,
      pages: rawPages,
      sourceLanguage: document?.sourceLanguage
    });
    const pages = normalized.pages;
    if (document && normalized.detectedLanguage) {
      await updateDocument(documentId, {
        sourceLanguage: normalized.detectedLanguage,
        statusMessage: normalized.usedGemini
          ? `Gemini OCR detected ${normalized.detectedLanguage} and normalized extracted text.`
          : `Detected ${normalized.detectedLanguage}. ${normalized.note ?? ""}`.trim()
      });
    }
    const extractedText = pages.map((page) => page.text).join("\n\n");
    const scan = await inspectDocumentText({ text: extractedText });
    const finalActionTaken = scan.recommendedAction === "QUARANTINE" || scan.recommendedAction === "DENY" ? scan.recommendedAction : "ALLOW";

    if (document) {
      await addSecurityEvent({
        ...scan,
        documentId,
        userId: document.userId,
        documentTitle: document.title,
        finalActionTaken
      });
    }

    if (scan.recommendedAction === "QUARANTINE" || scan.recommendedAction === "DENY") {
      await updateDocument(documentId, {
        status: "quarantined",
        chunkCount: 0,
        statusMessage: `Quarantined by WisdomAI Trust Layer. Risk ${scan.riskScore}/100: ${scan.detectedIntent}.`
      });
      await replaceChunks(documentId, []);
      return;
    }

    await updateDocument(documentId, {
      status: "indexing",
      statusMessage: normalized.usedGemini
        ? "Creating private knowledge index from Gemini-normalized OCR text."
        : "Creating private knowledge index."
    });
    const chunks = await chunkPages(documentId, pages);
    if (!chunks.length) throw new Error("No readable text was found in this file.");

    await replaceChunks(documentId, chunks);
    await updateDocument(documentId, {
      status: "ready",
      chunkCount: chunks.length,
      statusMessage: "Ready to ask questions."
    });
  } catch (error) {
    await updateDocument(documentId, {
      status: "failed",
      statusMessage: error instanceof Error ? error.message : "Document ingestion failed."
    });
  }
}
