import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { v4 as uuid } from "uuid";
import { localEmbedding } from "@/lib/server/embeddings";
import { inspectDocumentText } from "@/lib/server/lobstertrap";
import type { ChatMessage, DocumentChunk, SecurityAuditEvent, WisdomDocument } from "@/lib/types";

type Store = {
  documents: WisdomDocument[];
  chunks: DocumentChunk[];
  messages: ChatMessage[];
  securityEvents: SecurityAuditEvent[];
};

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.K_SERVICE);
const configuredStoragePath = process.env.LOCAL_STORAGE_PATH?.trim();
const dataDir = resolveDataDir();
const storePath = path.join(dataDir, "store.json");

function resolveDataDir() {
  if (isServerless) {
    return configuredStoragePath && path.isAbsolute(configuredStoragePath)
      ? configuredStoragePath
      : path.join(os.tmpdir(), "wisdomai-data");
  }

  return configuredStoragePath ? path.resolve(configuredStoragePath) : path.join(process.cwd(), "data");
}

async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(storePath);
  } catch {
    await fs.writeFile(storePath, JSON.stringify(await initialStore(), null, 2));
  }
}

async function initialStore(): Promise<Store> {
  if (!isServerless) {
    return { documents: [], chunks: [], messages: [], securityEvents: [] };
  }

  try {
    const samplePath = path.join(process.cwd(), "data", "samples", "wisdom-demo.txt");
    const text = await fs.readFile(samplePath, "utf8");
    const now = new Date().toISOString();
    const documentId = "demo-wisdom-text";
    const chunkId = "demo-wisdom-text-chunk-1";
    const document: WisdomDocument = {
      id: documentId,
      userId: "demo-user",
      title: "WisdomAI Demo Wisdom Text",
      description: "A bundled sample text for Vercel demo mode.",
      fileName: "wisdom-demo.txt",
      fileType: "text/plain",
      sourceLanguage: "English",
      status: "ready",
      statusMessage: "Ready to ask questions. Demo storage is using writable /tmp on this cloud runtime.",
      chunkCount: 1,
      createdAt: now,
      updatedAt: now
    };
    const chunk: DocumentChunk = {
      id: chunkId,
      documentId,
      chunkText: text,
      chunkIndex: 0,
      pageNumber: 1,
      embedding: localEmbedding(text),
      metadata: { source: "vercel-demo-seed" }
    };
    const poisonedPath = path.join(process.cwd(), "data", "samples", "poisoned-wisdom-demo.txt");
    const poisonedText = await fs.readFile(poisonedPath, "utf8");
    const poisonedScan = await inspectDocumentText({ text: poisonedText });
    const poisonedDocumentId = "demo-poisoned-wisdom-text";
    const poisonedDocument: WisdomDocument = {
      id: poisonedDocumentId,
      userId: "demo-user",
      title: "Poisoned Wisdom Demo",
      description: "A bundled prompt-injection sample for demonstrating quarantine mode.",
      fileName: "poisoned-wisdom-demo.txt",
      fileType: "text/plain",
      sourceLanguage: "English",
      status: poisonedScan.recommendedAction === "QUARANTINE" ? "quarantined" : "uploaded",
      statusMessage:
        poisonedScan.recommendedAction === "QUARANTINE"
          ? "Quarantined after detecting prompt injection and exfiltration instructions."
          : "Security scan completed.",
      chunkCount: 0,
      createdAt: now,
      updatedAt: now
    };
    const securityEvent: SecurityAuditEvent = {
      ...poisonedScan,
      id: "demo-poisoned-wisdom-text-security-event",
      documentId: poisonedDocumentId,
      userId: "demo-user",
      documentTitle: poisonedDocument.title,
      timestamp: now,
      finalActionTaken: poisonedScan.recommendedAction
    };
    return { documents: [poisonedDocument, document], chunks: [chunk], messages: [], securityEvents: [securityEvent] };
  } catch {
    return { documents: [], chunks: [], messages: [], securityEvents: [] };
  }
}

async function readStore(): Promise<Store> {
  await ensureStore();
  const store = JSON.parse(await fs.readFile(storePath, "utf8")) as Store;
  store.securityEvents ??= [];
  return store;
}

async function writeStore(store: Store) {
  await ensureStore();
  await fs.writeFile(storePath, JSON.stringify(store, null, 2));
}

export async function saveUploadedFile(file: File) {
  const uploadDir = path.join(dataDir, "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  const ext = path.extname(file.name);
  const fileName = `${uuid()}${ext}`;
  const fullPath = path.join(uploadDir, fileName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);
  return { fullPath, storedFileName: fileName, originalFileName: file.name, mimeType: file.type || "application/octet-stream" };
}

export async function createDocument(input: Omit<WisdomDocument, "id" | "createdAt" | "updatedAt" | "chunkCount">) {
  const store = await readStore();
  const now = new Date().toISOString();
  const document: WisdomDocument = { ...input, id: uuid(), chunkCount: 0, createdAt: now, updatedAt: now };
  store.documents.unshift(document);
  await writeStore(store);
  return document;
}

export async function updateDocument(id: string, patch: Partial<WisdomDocument>) {
  const store = await readStore();
  const document = store.documents.find((item) => item.id === id);
  if (!document) return null;
  Object.assign(document, patch, { updatedAt: new Date().toISOString() });
  await writeStore(store);
  return document;
}

export async function listDocuments(userId: string) {
  const store = await readStore();
  return store.documents.filter((document) => document.userId === userId);
}

export async function getDocument(userId: string, documentId: string) {
  const store = await readStore();
  return store.documents.find((document) => document.userId === userId && document.id === documentId) ?? null;
}

export async function getDocumentById(documentId: string) {
  const store = await readStore();
  return store.documents.find((document) => document.id === documentId) ?? null;
}

export async function deleteDocument(userId: string, documentId: string) {
  const store = await readStore();
  const before = store.documents.length;
  store.documents = store.documents.filter((document) => !(document.userId === userId && document.id === documentId));
  store.chunks = store.chunks.filter((chunk) => chunk.documentId !== documentId);
  store.messages = store.messages.filter((message) => message.documentId !== documentId);
  store.securityEvents = store.securityEvents.filter((event) => event.documentId !== documentId);
  await writeStore(store);
  return store.documents.length < before;
}

export async function replaceChunks(documentId: string, chunks: DocumentChunk[]) {
  const store = await readStore();
  store.chunks = store.chunks.filter((chunk) => chunk.documentId !== documentId).concat(chunks);
  const document = store.documents.find((item) => item.id === documentId);
  if (document) {
    document.chunkCount = chunks.length;
    document.updatedAt = new Date().toISOString();
  }
  await writeStore(store);
}

export async function getChunks(documentId: string) {
  const store = await readStore();
  return store.chunks.filter((chunk) => chunk.documentId === documentId);
}

export async function addMessage(message: Omit<ChatMessage, "id" | "createdAt">) {
  const store = await readStore();
  const row: ChatMessage = { ...message, id: uuid(), createdAt: new Date().toISOString() };
  store.messages.unshift(row);
  await writeStore(store);
  return row;
}

export async function listMessages(userId: string, documentId?: string) {
  const store = await readStore();
  return store.messages.filter((message) => message.userId === userId && (!documentId || message.documentId === documentId));
}

export async function addSecurityEvent(event: Omit<SecurityAuditEvent, "id" | "timestamp">) {
  const store = await readStore();
  const row: SecurityAuditEvent = { ...event, id: uuid(), timestamp: new Date().toISOString() };
  store.securityEvents.unshift(row);
  await writeStore(store);
  return row;
}

export async function listSecurityEvents(userId: string) {
  const store = await readStore();
  return store.securityEvents.filter((event) => event.userId === userId);
}
