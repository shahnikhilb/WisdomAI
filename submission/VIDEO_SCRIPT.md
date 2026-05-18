# WisdomAI Video Presentation Script

Target length: 3 to 4 minutes.

## 0:00-0:20 Opening

Hi, I am presenting WisdomAI: Reviving Ancient Wisdom with Gemini.

Ancient wisdom texts contain guidance about anger, discipline, compassion, purpose, and non-violence, but they are often difficult to access because of language, length, and context. WisdomAI turns these books into multilingual AI companions that answer only from the selected text.

## 0:20-0:55 Problem

The problem is not only search. The real problem is trustworthy interpretation.

If a student or young reader asks a generic chatbot about a philosophical text, the answer may blend outside knowledge with the original source. That can be useful, but it can also distort the teaching. WisdomAI is built for a stricter behavior: it grounds every answer in the uploaded book, shows sources, and refuses when the selected book does not support the answer.

## 0:55-1:40 Solution And Demo Setup

In WisdomAI, a user can upload a PDF, DOCX, Markdown, or text file. The app extracts the text, breaks it into chunks, creates embeddings, and builds a private retrieval index for that document.

Now I will show the demo. I open the app, choose demo mode or Google sign-in, and upload or select a wisdom text. Then I ask: "What does this book say about non-violence?"

WisdomAI retrieves relevant passages from only this selected book and generates an answer with source references and a confidence indicator.

## 1:40-2:25 Gemini And Technology

The AI layer is Gemini-ready. WisdomAI uses a dedicated Gemini adapter for answer generation and embeddings, and the RAG pipeline controls what context the model receives.

The key technical behavior is selected-document-only retrieval. The app does not search every user document, and it does not rely on open-ended outside knowledge. It sends only retrieved passages from the selected text into the answer prompt.

The stack is Next.js, TypeScript, Tailwind CSS, NextAuth, Prisma, document extraction, chunking, embeddings, retrieval, and Gemini generation.

## 2:25-3:05 Multilingual Value

Now I ask: "Answer in Hindi: What is the main teaching of this chapter?"

This demonstrates why the product matters. A reader can approach a difficult text in the language that is most comfortable for them, while still staying grounded in the original uploaded book. This makes WisdomAI useful for students, teachers, cultural institutions, libraries, spiritual communities, and lifelong learners.

## 3:05-3:35 Trust Behavior

The originality of WisdomAI is not just that it answers questions. It demonstrates responsible behavior. If the selected book does not contain enough evidence, WisdomAI says: "I could not find a reliable answer in the selected book."

That refusal is important because it protects authenticity.

## 3:35-4:00 Closing

WisdomAI brings together Gemini, multilingual AI, and retrieval-augmented generation to make ancient wisdom more accessible, more trustworthy, and more useful for modern life.

The future roadmap includes production vector search, OCR for scanned texts, classroom collections, teacher dashboards, and publisher or cultural institution partnerships.

Thank you.
