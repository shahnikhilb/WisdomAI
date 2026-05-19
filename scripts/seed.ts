import { promises as fs } from "fs";
import path from "path";
import { chunkPages } from "@/lib/server/chunking";
import { inspectDocumentText } from "@/lib/server/lobstertrap";
import { addSecurityEvent, createDocument, replaceChunks, updateDocument } from "@/lib/server/storage";
import { demoUser } from "@/lib/auth";

async function main() {
  const samplePath = path.join(process.cwd(), "data", "samples", "wisdom-demo.txt");
  const text = await fs.readFile(samplePath, "utf8");
  const document = await createDocument({
    userId: demoUser.id,
    title: "WisdomAI Demo Wisdom Text",
    description: "A short sample text for demonstrating grounded multilingual Q&A.",
    fileName: "wisdom-demo.txt",
    fileType: "text/plain",
    sourceLanguage: "English",
    status: "indexing",
    statusMessage: "Creating demo index."
  });
  const chunks = await chunkPages(document.id, [{ pageNumber: 1, text }]);
  await replaceChunks(document.id, chunks);
  await updateDocument(document.id, { status: "ready", chunkCount: chunks.length, statusMessage: "Ready to ask questions." });
  console.log(`Seeded ${document.title} with ${chunks.length} chunks.`);

  const poisonedPath = path.join(process.cwd(), "data", "samples", "poisoned-wisdom-demo.txt");
  const poisonedText = await fs.readFile(poisonedPath, "utf8");
  const scan = await inspectDocumentText({ text: poisonedText });
  const poisonedDocument = await createDocument({
    userId: demoUser.id,
    title: "Poisoned Wisdom Demo",
    description: "A bundled prompt-injection sample for demonstrating quarantine mode.",
    fileName: "poisoned-wisdom-demo.txt",
    fileType: "text/plain",
    sourceLanguage: "English",
    status: scan.recommendedAction === "QUARANTINE" ? "quarantined" : "uploaded",
    statusMessage:
      scan.recommendedAction === "QUARANTINE"
        ? "Quarantined after detecting prompt injection and exfiltration instructions."
        : "Security scan completed."
  });
  await addSecurityEvent({
    ...scan,
    documentId: poisonedDocument.id,
    userId: demoUser.id,
    documentTitle: poisonedDocument.title,
    finalActionTaken: scan.recommendedAction
  });
  console.log(`Seeded ${poisonedDocument.title} as ${scan.riskLevel} risk with ${scan.triggeredRules.length} triggered rules.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
