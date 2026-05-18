# WisdomAI Hackathon Submission

## Basic Information

### Project Title
WisdomAI: Reviving Ancient Wisdom with Gemini

### Short Description
WisdomAI turns wisdom texts into multilingual, source-grounded AI companions so users can ask modern life questions and receive answers only from the selected book.

### Long Description
WisdomAI is a multilingual retrieval-augmented generation app that helps people explore ancient wisdom texts without needing to know the original language or search through long books manually. Users upload a PDF, DOCX, Markdown, or text file; WisdomAI extracts and chunks the document; creates a private retrieval index; and lets the user ask questions in their preferred language. The answer is generated through the Gemini-ready AI layer using only passages retrieved from the selected book, with source references and confidence indicators shown back to the user.

The problem WisdomAI solves is access and trust. Many valuable philosophical, spiritual, and ethical texts are difficult for younger audiences, students, educators, and wellness communities to approach because of language barriers, length, and lack of context. Generic chatbots may answer from outside knowledge, which can distort the original work. WisdomAI instead behaves like a grounded study companion: if the selected text does not support an answer, it refuses gracefully rather than inventing one.

The product has practical value for education, cultural preservation, faith and philosophy communities, coaching, personal development, and multilingual learning. It also demonstrates a responsible AI pattern for document-specific knowledge assistants: private user libraries, selected-document retrieval, citations, confidence scoring, and multilingual responses.

## Technology & Category Tags

- Google Gemini
- Generative AI
- Retrieval-Augmented Generation
- Multilingual AI
- Education
- Knowledge Management
- Cultural Heritage
- Responsible AI
- Next.js
- TypeScript
- Tailwind CSS
- NextAuth
- Prisma
- Vector Search
- Document AI

## Judging Criteria Positioning

### Application of Technology
WisdomAI integrates Gemini through a dedicated generation and embedding adapter, wrapped inside a RAG pipeline that extracts documents, chunks them, retrieves relevant passages, and sends only selected-source context to the answer generator. The app also includes demo fallbacks so the prototype remains usable during judging even without production credentials.

### Presentation
The demo story should show one simple journey: upload a wisdom text, ask a personal or ethical question in a modern language, receive a cited answer, then ask in another language to prove multilingual value. The strongest demo questions are about anger, discipline, compassion, non-violence, purpose, or stress.

### Business Value
WisdomAI can serve schools, universities, libraries, cultural institutions, publishers, spiritual organizations, wellness platforms, and lifelong learners. It turns static books into guided learning experiences while preserving trust through source-grounded answers.

### Originality
Most document chat apps focus on corporate PDFs. WisdomAI applies grounded AI to ancient wisdom and ethical learning, combining cultural preservation, multilingual access, and strict selected-book-only behavior. The originality is not just answering questions, but demonstrating a trustworthy behavior: the AI can say no when the source does not support an answer.

## Cover Image

Recommended upload file after generation:

`submission/assets/wisdomai-cover.png`

## Video Presentation

Recommended length: 3 to 4 minutes, maximum 5 minutes.

Script file:

`submission/VIDEO_SCRIPT.md`

## Slide Presentation

Recommended upload file after generation:

`submission/wisdomai-hackathon-deck.pdf`

Editable/source version:

`submission/wisdomai-hackathon-deck.html`

## App Hosting & Code Repository

### Public GitHub Repository
TODO: Add your public GitHub URL after pushing the repository.

Suggested format:

`https://github.com/<your-username>/wisdom-ai`

### Demo Application Platform
Recommended: Vercel

Reason: the app is a Next.js project and Vercel is the most direct deployment target.

### Application URL
TODO: Add your deployed Vercel URL.

Suggested format:

`https://wisdom-ai-<your-name>.vercel.app`

## Demo Flow For Judges

1. Open the app and choose demo mode or Google sign-in.
2. Upload a sample wisdom text or use the seeded demo text.
3. Ask: "What does this book say about non-violence?"
4. Show the answer with source references and confidence.
5. Ask: "Answer in Hindi: What is the main teaching of this chapter?"
6. Show multilingual response behavior.
7. Ask a question not supported by the book to show graceful refusal.

## Final Submission Checklist

- [ ] Project title entered
- [ ] Short description entered
- [ ] Long description entered
- [ ] Technology/category tags selected
- [ ] Cover image uploaded
- [ ] Video presentation uploaded
- [ ] Slide PDF uploaded
- [ ] Public GitHub repository linked
- [ ] Demo app platform selected
- [ ] Application URL linked
- [ ] README checked for setup instructions
- [ ] `.env.local` excluded from GitHub
- [ ] Demo mode tested
- [ ] Sample prompts tested before recording
