# WisdomAI

Reviving Ancient Wisdom with AI.

WisdomAI is a hackathon-ready multilingual RAG app for uploading wisdom texts, indexing them privately, and asking questions that are answered only from the selected uploaded book.

## What Works

- Next.js, TypeScript, Tailwind CSS UI
- Google login via NextAuth when credentials are configured
- Demo mode when auth credentials are missing
- PDF, TXT, Markdown, and DOCX upload flow
- Gemini OCR/language normalization for multilingual PDFs when raw extraction is noisy
- Document extraction, chunking, embedding, and retrieval services
- Gemini generation and embedding adapters with local mock fallback
- Strict selected-document-only answer behavior
- Source references, confidence indicator, chat history, library, reprocess, and delete
- Pricing page with a $5/month Starter Research plan covering up to 10 PDFs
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
NEXTAUTH_URL="http://localhost:3001"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GEMINI_API_KEY="..."
GEMINI_OCR_MODEL="gemini-2.0-flash"
DEMO_MODE="true"
```

4. Run the app:

```bash
npm run dev
```

5. Open [http://localhost:3001](http://localhost:3001).

## Deploying to Vercel

WisdomAI is a Next.js app, so Vercel is the recommended cloud frontend host. For the split cloud deployment, deploy the backend to Google Cloud Run first, then point Vercel frontend API traffic to that Cloud Run URL.

### 1. Deploy Backend to Google Cloud Run

Install and authenticate the Google Cloud CLI, then run:

```bash
gcloud auth login
gcloud config set project YOUR_GOOGLE_CLOUD_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
gcloud run deploy wisdomai-backend --source . --region us-central1 --allow-unauthenticated
```

Set Cloud Run environment variables:

```bash
NEXTAUTH_SECRET="a-long-random-secret"
NEXTAUTH_URL="https://YOUR_CLOUD_RUN_URL"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GEMINI_API_KEY="..."
GEMINI_MODEL="gemini-2.0-flash"
GEMINI_OCR_MODEL="gemini-2.0-flash"
DEMO_MODE="true"
```

Copy the Cloud Run service URL, for example:

```bash
https://wisdomai-backend-xxxxx-uc.a.run.app
```

### 2. Deploy Frontend to Vercel

1. Push this project to GitHub.
2. Import the repo in Vercel.
3. Set these environment variables in Vercel:

```bash
NEXTAUTH_SECRET="a-long-random-secret"
NEXTAUTH_URL="https://your-vercel-domain.vercel.app"
BACKEND_API_URL="https://YOUR_CLOUD_RUN_URL"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GEMINI_API_KEY="..."
GEMINI_MODEL="gemini-2.0-flash"
GEMINI_OCR_MODEL="gemini-2.0-flash"
DEMO_MODE="true"
```

4. Deploy with the default Next.js settings.

When `BACKEND_API_URL` is set, Vercel rewrites `/api/*` requests to the Google Cloud Run backend. Locally, leave `BACKEND_API_URL` blank and the app continues to run frontend and backend together on `localhost:3001`.

Note: the current MVP uses local JSON/file storage for uploads, chunks, and vectors. That is perfect for local demos, but Cloud Run and Vercel serverless storage are not durable by default. For production cloud upload/RAG, connect hosted PostgreSQL + pgvector and Google Cloud Storage.

For Vercel demo mode, leave `LOCAL_STORAGE_PATH` empty. The app automatically uses writable `/tmp/wisdomai-data` instead of read-only `/var/task/data`.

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
