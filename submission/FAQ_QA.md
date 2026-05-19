# Judge Q&A Prep

## What is the project?
WisdomAI is a multilingual RAG app that turns uploaded wisdom texts into source-grounded AI companions.

## What Google technology does it use?
The project includes a Gemini-ready adapter for answer generation and embeddings. Gemini receives only the retrieved passages from the selected document, which keeps answers grounded in the uploaded source.

## Why is this not just a PDF chatbot?
WisdomAI focuses on ancient wisdom, cultural access, multilingual learning, and strict selected-book-only behavior. It is designed around trust, citations, confidence, and refusal when evidence is missing.

## Who is the target user?
Students, teachers, libraries, cultural institutions, spiritual communities, wellness platforms, publishers, and lifelong learners.

## What is the business value?
WisdomAI can become a learning product for schools and universities, a digital companion for publishers, a cultural preservation tool for institutions, or a premium study assistant for wisdom and personal growth communities.

## What is the strongest demo moment?
Ask a practical life question such as "How should a young person deal with anger?" and show a cited answer from the selected book. Then ask for the answer in Hindi or Gujarati. Finally, ask an unsupported question and show the graceful refusal.

## What are the current limitations?
The prototype uses local demo storage and mock fallbacks when credentials are missing. Production should add PostgreSQL/pgvector, object storage, OCR for scanned books, background processing, rate limits, and upload scanning.

## What would you build next?
Classroom collections, teacher dashboards, scanned manuscript OCR, side-by-side source translation, shareable study guides, and institutional libraries.
