import { promises as fs } from "fs";

export async function extractText(filePath: string, mimeType: string) {
  const lower = filePath.toLowerCase();

  if (mimeType.includes("text") || lower.endsWith(".txt") || lower.endsWith(".md")) {
    return [{ pageNumber: 1, text: await fs.readFile(filePath, "utf8") }];
  }

  if (mimeType.includes("pdf") || lower.endsWith(".pdf")) {
    const pdf = (await import("pdf-parse")).default;
    const data = await pdf(await fs.readFile(filePath));
    return data.text
      .split(/\f|\n\s*\n\s*(?=page\s+\d+)/i)
      .map((text, index) => ({ pageNumber: index + 1, text }))
      .filter((page) => page.text.trim().length > 0);
  }

  if (mimeType.includes("wordprocessingml") || lower.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ path: filePath });
    return [{ pageNumber: 1, text: result.value }];
  }

  throw new Error("Unsupported file type. Please upload a PDF, TXT, Markdown, or DOCX file.");
}

export function cleanText(text: string) {
  return text
    .replace(/\u0000/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
