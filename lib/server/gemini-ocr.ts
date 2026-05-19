import { promises as fs } from "fs";

type PageText = { pageNumber?: number; text: string };

type OcrResult = {
  pages: PageText[];
  detectedLanguage?: string;
  usedGemini: boolean;
  note?: string;
};

export async function normalizeExtractedText(input: {
  filePath: string;
  mimeType: string;
  pages: PageText[];
  sourceLanguage?: string;
}): Promise<OcrResult> {
  const detectedLanguage = detectLanguage(input.pages, input.sourceLanguage);
  const shouldUseGemini = shouldRunGeminiOcr(input.mimeType, input.pages, detectedLanguage);

  if (!shouldUseGemini) {
    return {
      pages: input.pages,
      detectedLanguage,
      usedGemini: false,
      note: "Raw text extraction looked usable."
    };
  }

  if (!process.env.GEMINI_API_KEY) {
    return {
      pages: input.pages,
      detectedLanguage,
      usedGemini: false,
      note: "Gemini OCR skipped because GEMINI_API_KEY is not configured."
    };
  }

  try {
    const result = await ocrWithGemini(input.filePath, input.mimeType, detectedLanguage);
    if (result.pages.length) return result;
  } catch (error) {
    console.warn("Gemini OCR unavailable, using raw extracted text.", error);
  }

  return {
    pages: input.pages,
    detectedLanguage,
    usedGemini: false,
    note: "Gemini OCR failed or quota was unavailable; raw extraction was kept."
  };
}

function shouldRunGeminiOcr(mimeType: string, pages: PageText[], detectedLanguage?: string) {
  const isPdf = mimeType.includes("pdf");
  if (!isPdf) return false;
  const text = pages.map((page) => page.text).join(" ");
  return looksGarbled(text) || Boolean(detectedLanguage && detectedLanguage !== "English");
}

function detectLanguage(pages: PageText[], sourceLanguage?: string) {
  const declared = sourceLanguage?.trim();
  if (declared && !/^unknown$/i.test(declared)) return normalizeLanguageName(declared);

  const text = pages.map((page) => page.text).join(" ");
  if (/[\u0A80-\u0AFF]/.test(text)) return "Gujarati";
  if (/[\u0900-\u097F]/.test(text)) return "Hindi/Sanskrit/Marathi";
  if (/[\u0B80-\u0BFF]/.test(text)) return "Tamil";
  if (/[\u0C00-\u0C7F]/.test(text)) return "Telugu";
  if (/[\u0D80-\u0DFF]/.test(text)) return "Sinhala";
  if (/[\u0980-\u09FF]/.test(text)) return "Bengali";
  if (/^[\x00-\x7F\s\p{P}\p{N}]+$/u.test(text.slice(0, 2000))) return "English";
  return undefined;
}

function normalizeLanguageName(language: string) {
  const lower = language.toLowerCase();
  if (lower.includes("guj")) return "Gujarati";
  if (lower.includes("hin")) return "Hindi";
  if (lower.includes("sans")) return "Sanskrit";
  if (lower.includes("eng")) return "English";
  return language.trim();
}

function looksGarbled(text: string) {
  const sample = text.slice(0, 8000);
  if (!sample.trim()) return true;
  const replacementCount = (sample.match(/\uFFFD/g) ?? []).length;
  const mojibakeCount = (sample.match(/[ÃÂÄÅÆÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ]/g) ?? []).length;
  const ellipsisCount = (sample.match(/\.{3,}/g) ?? []).length;
  const ratio = (replacementCount + mojibakeCount + ellipsisCount * 3) / Math.max(1, sample.length);
  return ratio > 0.035;
}

async function ocrWithGemini(filePath: string, mimeType: string, expectedLanguage?: string): Promise<OcrResult> {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const bytes = await fs.readFile(filePath);
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_OCR_MODEL || process.env.GEMINI_MODEL || "gemini-2.0-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: [
              "You are an OCR and document-language extraction engine for WisdomAI.",
              "Extract the readable text from this uploaded book or manuscript.",
              "Preserve the original language and script. Do not summarize. Do not translate.",
              "Detect the document language.",
              "Return strict JSON only in this shape:",
              '{"detectedLanguage":"Gujarati","pages":[{"pageNumber":1,"text":"..."}]}',
              expectedLanguage ? `The uploader declared the source language as ${expectedLanguage}.` : ""
            ].join("\n")
          },
          {
            inlineData: {
              mimeType: mimeType || "application/pdf",
              data: bytes.toString("base64")
            }
          }
        ]
      }
    ],
    config: { temperature: 0 }
  });

  const parsed = parseGeminiJson(response.text ?? "");
  return {
    pages: sanitizePages(parsed.pages),
    detectedLanguage: parsed.detectedLanguage || expectedLanguage,
    usedGemini: true,
    note: "Gemini OCR/language normalization replaced noisy raw extraction."
  };
}

function parseGeminiJson(text: string): { detectedLanguage?: string; pages?: PageText[] } {
  const json = text.match(/\{[\s\S]*\}/)?.[0] ?? text;
  return JSON.parse(json);
}

function sanitizePages(pages?: PageText[]) {
  return (pages ?? [])
    .map((page, index) => ({
      pageNumber: Number(page.pageNumber ?? index + 1),
      text: String(page.text ?? "").trim()
    }))
    .filter((page) => page.text.length > 0);
}
