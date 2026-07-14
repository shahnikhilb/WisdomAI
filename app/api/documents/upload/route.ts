import { NextResponse } from "next/server";
import { createDocument, getDocumentById, saveUploadedFile } from "@/lib/server/storage";
import { getCurrentUser } from "@/lib/server/session";
import { ingestDocument } from "@/lib/server/ingestion";
import { getPostHogClient } from "@/lib/posthog-server";

const allowedTypes = new Set([
  "application/pdf",
  "text/plain",
  "text/markdown",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/octet-stream"
]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "A file is required." }, { status: 400 });
  if (file.size > 20 * 1024 * 1024) return NextResponse.json({ error: "File size is limited to 20 MB for the MVP." }, { status: 400 });

  const extensionAllowed = /\.(pdf|txt|md|docx)$/i.test(file.name);
  if (!allowedTypes.has(file.type || "application/octet-stream") && !extensionAllowed) {
    return NextResponse.json({ error: "Unsupported file. Upload PDF, TXT, Markdown, or DOCX." }, { status: 400 });
  }

  const saved = await saveUploadedFile(file);
  const document = await createDocument({
    userId: user.id,
    title: String(form.get("title") || file.name.replace(/\.[^.]+$/, "")),
    description: String(form.get("description") || ""),
    fileName: saved.storedFileName,
    fileType: saved.mimeType,
    sourceLanguage: String(form.get("sourceLanguage") || "Unknown"),
    status: "uploaded",
    statusMessage: "Uploaded. Processing will begin now."
  });

  await ingestDocument(document.id, saved.fullPath, saved.mimeType);
  const finalDocument = (await getDocumentById(document.id)) ?? document;

  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: user.id,
    event: "document_uploaded",
    properties: {
      document_id: finalDocument.id,
      document_status: finalDocument.status,
      file_type: saved.mimeType,
      source_language: String(form.get("sourceLanguage") || "Unknown"),
      chunk_count: finalDocument.chunkCount ?? 0,
    },
  });
  await posthog.flush();

  return NextResponse.json({ document: finalDocument });
}
