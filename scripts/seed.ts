import { promises as fs } from "fs";
import path from "path";
import { chunkPages } from "@/lib/server/chunking";
import { createDocument, replaceChunks, updateDocument } from "@/lib/server/storage";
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
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
