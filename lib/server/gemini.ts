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
      console.warn("Gemini generation unavailable, using demo answer.", error);
    }
  }

  return demoAnswer(input);
}

function buildPrompt({ question, answerLanguage, answerStyle, context }: GenerateInput) {
  return `You are WisdomAI, an AI assistant that answers questions only from the selected uploaded book. You must not use outside knowledge. Use only the provided context passages. If the answer is not clearly supported by the context, say exactly: "${refusal}" Provide a detailed, thoughtful answer in ${answerLanguage}. Use this answer style: ${answerStyle}. Include references to source passages where possible, using labels like [Chunk 3, Page 12].

Selected book context:
${context}

Question:
${question}`;
}

function demoAnswer({ question, answerLanguage, answerStyle, context }: GenerateInput) {
  const firstPassage = context.split("\n\n").find((line) => line.includes("Passage")) ?? context.slice(0, 700);
  return `[Demo mode: local retrieval answer]\n\nIn ${answerLanguage}, using a ${answerStyle.toLowerCase()}, the selected book appears to address your question through this passage:\n\n${firstPassage}\n\nGrounded answer: the text suggests reflecting on the cited passage directly and applying its guidance with discipline, compassion, and careful self-observation. This response is based only on the retrieved context for: "${question}".`;
}
