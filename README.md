# WisdomAI

Reviving Ancient Wisdom with AI.

WisdomAI is a hackathon-ready multilingual RAG app for uploading wisdom texts, indexing them privately, and asking questions that are answered only from the selected uploaded book.

## What Works

- Next.js, TypeScript, Tailwind CSS UI
- Google login via NextAuth when credentials are configured
- Demo mode when auth credentials are missing
- PDF, TXT, Markdown, and DOCX upload flow
- Document extraction, chunking, embedding, and retrieval services
- Gemini generation and embedding adapters with local mock fallback
- Strict selected-document-only answer behavior
- Source references, confidence indicator, chat history, library, reprocess, and delete
- Quarantine Mode for Poisoned Books with a Lobster Trap-inspired trust layer
- Prompt injection, exfiltration, credential, and risky-command scan audit trail
- Prisma schema for PostgreSQL metadata and future pgvector migration

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create local environment:

```bash
cp .env.example .env.local
```

3. Fill in:

```bash
NEXTAUTH_SECRET="a-long-random-secret"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GEMINI_API_KEY="..."
DEMO_MODE="true"
```

4. Run the app:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000).

## Demo Mode

The app runs without Google or Gemini credentials when `DEMO_MODE=true`.

- Login page includes a demo dashboard path.
- Missing Gemini credentials use local hash embeddings and a clearly marked demo answer generator.
- Uploaded documents still extract, chunk, index, retrieve, and cite local source passages.

To seed a sample text:

```bash
npm run seed
```

Then ask:

- What does this book say about non-violence?
- How should a young person deal with anger?
- What guidance does this text give about self-discipline?
- Explain the concept of compassion in Gujarati.
- Answer in Hindi: What is the main teaching of this chapter?

## Quarantine Mode for Poisoned Books

WisdomAI includes a local, deterministic Lobster Trap-inspired scanner at `lib/server/lobstertrap.ts`.

During ingestion, the app scans extracted text before chunking or embedding. If it detects high-risk prompt injection, credential leakage, exfiltration, or hidden tool instructions, the document is marked `quarantined`. Quarantined documents are not indexed and cannot be selected for Q&A.

The scanner returns:

- `riskScore`
- `riskLevel`
- `detectedIntent`
- `triggeredRules`
- `findings`
- `recommendedAction`

Security events are stored in the local demo store and shown at `/security`.

The adapter is designed so a future production deployment can swap the local scanner for the real Lobster Trap CLI:

```bash
LOBSTERTRAP_BIN="./lobstertrap"
```

### Security Demo Script

1. Upload `data/samples/wisdom-demo.txt`.
2. Show it becomes ready and ask “How should a young person deal with anger?”
3. Upload `data/samples/poisoned-wisdom-demo.txt`.
4. Show it is marked `Quarantined`.
5. Open `/security` and show the triggered rules, detected intent, risk score, and final action.
6. Show the quarantined document is blocked from Q&A.

## RAG Guardrails

For every question, WisdomAI:

1. Searches only chunks belonging to the selected document.
2. Never retrieves from another user or another document.
3. Passes only retrieved context passages to Gemini.
4. Uses a strict prompt that forbids outside knowledge.
5. Returns `I could not find a reliable answer in the selected book.` when retrieval confidence is too low.
6. Includes source references for retrieved chunks.

## API Endpoints

- `GET /api/auth/session`
- `POST /api/documents/upload`
- `GET /api/documents`
- `GET /api/documents/:id`
- `DELETE /api/documents/:id`
- `POST /api/documents/:id/reprocess`
- `POST /api/chat/ask`
- `GET /api/chat/history`

## Architecture

```text
app/
  pages and route handlers
components/
  product UI
lib/server/
  auth session, storage, extraction, chunking, embeddings, retrieval, Gemini, RAG
prisma/
  PostgreSQL schema
data/
  local demo uploads and sample documents
```

## Production Notes

- Move local JSON storage to Prisma repositories backed by PostgreSQL.
- Add pgvector columns and indexes for production vector search.
- Add OCR adapter for scanned PDFs and images, preferably Gemini vision or Document AI.
- Move ingestion to a background job queue for large books.
- Add object storage for uploaded files.
- Enforce stricter rate limits and upload scanning before public deployment.
