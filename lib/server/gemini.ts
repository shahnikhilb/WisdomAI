type GenerateInput = {
  question: string;
  answerLanguage: string;
  answerStyle: string;
  context: string;
};

const refusal = "I could not find a reliable answer in the selected book.";

export async function generateAnswer(input: GenerateInput) {
  if (process.env.GEMINI_API_KEY) {
    try {
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
        contents: [
          {
            role: "user",
            parts: [{ text: buildPrompt(input) }]
          }
        ],
        config: { temperature: 0.2 }
      });
      return response.text?.trim() || refusal;
    } catch (error) {
      console.warn("Gemini generation unavailable, using local RAG answer.", error);
    }
  }

  return localRagAnswer(input);
}

function buildPrompt({ question, answerLanguage, answerStyle, context }: GenerateInput) {
  return `You are WisdomAI, an AI assistant that answers questions only from the selected uploaded book. You must not use outside knowledge. Use only the provided context passages. If the answer is not clearly supported by the context, say exactly: "${refusal}" Provide a detailed, thoughtful answer in ${answerLanguage}. Use this answer style: ${answerStyle}. Include references to source passages where possible, using labels like [Chunk 3, Page 12].
The source passages may be in another language or script. Your final answer must still be written in ${answerLanguage}. Do not copy garbled OCR text into the main answer. Explain the meaning in ${answerLanguage}, then cite the source passages separately.

Selected book context:
${context}

Question:
${question}`;
}

function localRagAnswer({ question, answerLanguage, answerStyle, context }: GenerateInput) {
  const passages = parsePassages(context).map((passage) => ({
    ...passage,
    text: cleanRetrievedText(passage.text)
  }));
  const joinedText = passages.map((passage) => passage.text).join(" ");
  const keyTerms = extractKeyTerms(joinedText);
  const isEnglish = /^english$/i.test(answerLanguage.trim());
  const sourceIsTooNoisy = looksLikeBrokenExtraction(joinedText);
  const passageSummaries = passages.slice(0, 4).map((passage) => ({
    label: passage.label,
    summary: isEnglish && !sourceIsTooNoisy ? englishExplanationFromPassage(passage.text, question) : extractBestSentence(passage.text)
  }));

  if (isEnglish && sourceIsTooNoisy) {
    return [
      `[Demo mode: local RAG answer from retrieved passages]`,
      ``,
      `Answer language requested: English`,
      `Answer style requested: ${answerStyle}`,
      ``,
      `Grounded answer:`,
      `I found passages from the selected book for your question, but the current index contains unreadable custom-font or OCR text. Because WisdomAI must answer only from the selected book, I cannot safely convert this broken extraction into a reliable English explanation.`,
      ``,
      `Next step: reprocess or re-upload this book so the new Gemini OCR ingestion step can detect Gujarati and create a clean text index. After that, WisdomAI can answer in English even though the source book is Gujarati.`,
      ``,
      `Question: "${question}"`,
      ``,
      `Source references from the current selected-book index:`,
      ...passages.slice(0, 3).map((passage) => `- ${passage.label}: ${passage.text.slice(0, 360)}`)
    ].join("\n");
  }

  return [
    `[Demo mode: local RAG answer from retrieved passages]`,
    ``,
    `Answer language requested: ${answerLanguage}`,
    `Answer style requested: ${answerStyle}`,
    ``,
    `Grounded answer:`,
    isEnglish
      ? englishGroundedSummary(keyTerms)
      : `The selected book passages repeatedly mention: ${keyTerms.length ? keyTerms.join(", ") : "the retrieved source passages"}.`,
    ...passageSummaries.map((passage) => `- ${passage.label}: ${passage.summary}`),
    ``,
    `For your question, "${question}", WisdomAI is using only the passages retrieved from the selected book. If the text looks garbled, the uploaded PDF likely uses custom font encoding; re-uploading an OCR-readable PDF or TXT version will improve answer quality.`,
    ``,
    `Citations:`,
    ...passages.slice(0, 3).map((passage) => `- ${passage.label}: ${passage.text.slice(0, 520)}`)
  ].join("\n");
}

function parsePassages(context: string) {
  return context
    .split(/\n\n(?=Passage\s+\d+)/)
    .map((block) => {
      const [header, ...rest] = block.split("\n");
      return {
        label: header?.trim() || "Retrieved passage",
        text: rest.join(" ").trim()
      };
    })
    .filter((passage) => passage.text.length > 0);
}

function cleanRetrievedText(text: string) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\.{3,}/g, "...")
    .trim();
}

function extractBestSentence(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();
  const sentences = normalized.split(/(?<=[.!?])\s+/).filter((sentence) => sentence.length > 40);
  return (sentences[0] ?? normalized).slice(0, 420);
}

function englishGroundedSummary(keyTerms: string[]) {
  if (!keyTerms.length) {
    return "The selected book passages were retrieved, but the PDF text extraction is noisy. WisdomAI is therefore giving a cautious English explanation based only on recurring readable terms and cited passages.";
  }

  return `In English: the selected book passages appear to discuss ${humanizeList(keyTerms.slice(0, 7))}. The answer is intentionally cautious because the source PDF extraction may contain OCR or font-encoding noise.`;
}

function englishExplanationFromPassage(text: string, question: string) {
  const lower = text.toLowerCase();
  const clues: string[] = [];
  const add = (pattern: RegExp, sentence: string) => {
    if (pattern.test(lower) && !clues.includes(sentence)) clues.push(sentence);
  };

  add(/nitisara|kamandakiya|vijigisu|mandala|monarch|king|enemy|dominions|policy|sloka/, "This passage appears to discuss political strategy, kingship, enemies, allies, dominions, and policy.");
  add(/liberality|character|prowess|patience|truth|constancy|gentleness|honesty|kindness/, "It emphasizes qualities such as good character, patience, truthfulness, gentleness, honesty, and kindness.");
  add(/dharm|kuruk|kshetra|dhrit|sanjay|pandav|kaurav|duryodhan|bhish|krishna|arjun|guna|karma/, "This passage appears to discuss the Gita's battlefield setting, duty, action, and the moral struggle of human tendencies.");
  add(/compassion|anger|discipline|purpose|non-violence/, "It discusses practical ethical guidance for conduct, self-discipline, compassion, and purpose.");

  if (clues.length) return clues.join(" ");
  const best = extractBestSentence(text);
  return hasMostlyReadableEnglish(best)
    ? best
    : `This retrieved passage supports the answer, but the text extraction is noisy. Relevant readable terms include: ${humanizeList(extractKeyTerms(text).slice(0, 6))}.`;
}

function hasMostlyReadableEnglish(text: string) {
  const letters = text.match(/[A-Za-z]/g)?.length ?? 0;
  const noisy = text.match(/[ÃÂÄÅÆÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ]/g)?.length ?? 0;
  return letters > 30 && noisy / Math.max(1, text.length) < 0.04;
}

function looksLikeBrokenExtraction(text: string) {
  const sample = text.slice(0, 5000);
  let suspiciousNonAscii = 0;
  for (const char of sample) {
    const code = char.codePointAt(0) ?? 0;
    const isAscii = code <= 0x007f;
    const isIndic =
      (code >= 0x0900 && code <= 0x097f) ||
      (code >= 0x0980 && code <= 0x09ff) ||
      (code >= 0x0a80 && code <= 0x0aff) ||
      (code >= 0x0b80 && code <= 0x0bff) ||
      (code >= 0x0c00 && code <= 0x0c7f) ||
      (code >= 0x0d80 && code <= 0x0dff);
    if (!isAscii && !isIndic) suspiciousNonAscii++;
  }
  const asciiWords = sample.match(/[A-Za-z]{4,}/g) ?? [];
  const meaningfulWords = asciiWords.filter((word) => /[aeiou]/i.test(word) && !/[{}~]/.test(word));
  return suspiciousNonAscii / Math.max(1, sample.length) > 0.08 && meaningfulWords.length < 30;
}

function humanizeList(items: string[]) {
  if (!items.length) return "the retrieved ideas";
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function extractKeyTerms(text: string) {
  const stop = new Set([
    "from",
    "that",
    "this",
    "with",
    "which",
    "there",
    "their",
    "shall",
    "would",
    "could",
    "about",
    "answer",
    "passage",
    "selected",
    "book",
    "page",
    "chunk"
  ]);
  const counts = new Map<string, number>();
  const words = text.match(/[A-Za-z][A-Za-z-]{4,}/g) ?? [];
  for (const raw of words) {
    const word = raw.toLowerCase();
    if (stop.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);
}
