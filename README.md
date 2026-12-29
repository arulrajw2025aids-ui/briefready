# BriefReady — AI-Powered Project Brief Review Platform

BriefReady helps freelancers, software developers, startups, and small product teams transform raw, unstructured client requests into verified, actionable project briefs before writing code.

---

## Problem Statement

Clients commonly send initial project requests via email, WhatsApp, or chat with incomplete specifications, subjective adjectives (*"modern"*, *"attractive"*, *"fast"*), and urgent but undefined timelines (*"ASAP"*). When developers treat unverified assumptions as confirmed scope, projects suffer from rework, missed expectations, and scope creep.

## Solution

BriefReady analyzes the client's original message with **Google Gemini Flash** and enforces a **server-side verbatim evidence verification layer**. It strictly separates:

- **Confirmed Requirements** — backed by exact quotes from the client's text.
- **Unclear Requirements** — statements needing concrete specification.
- **Missing Information** — project-relevant decisions omitted from the request.
- **Vague Words & Ambiguous Statements** — subjective phrases paired with targeted clarification questions.
- **Editable Project Brief** — marking unresolved fields explicitly as `"To be confirmed"`.
- **Deliverables Checklist** — derived exclusively from confirmed deliverables.
- **Prioritized Client Questions** — High / Medium / Low priority questions ready to copy and send.

---

## Features

- **Landing Page**: Overview, workflow breakdown, interactive example audit, and direct entry into the analyzer.
- **Live-Data Dashboard**: Real-time KPI totals (total briefs, confirmed, unclear, missing counts) computed directly from `localStorage`.
- **New Project Analysis**: Validated input area with character counter, clear action, one-click Example Request, loading states, and detailed API error handling.
- **Two-Column Analysis Workspace**:
  - **Left Panel**: Preserves the original client wording verbatim and highlights exact source phrases when any requirement or vague term is clicked.
  - **Right Panel**: Tabbed workspace for **Requirements & Gaps**, **Editable Project Brief** (Edit, Save, Copy, PDF Export, Reset), **Deliverables Checklist** (Check, Edit, Add, Remove, Progress %), and **Client Questions** (Copy individual/all, Edit, Add, Remove).
- **Saved Projects**: Searchable, sortable local project history persisted in browser `localStorage`.
- **Settings**: Theme switcher, live backend AI configuration health status (never exposing API keys), local history reset, and platform disclosures.

---

## Technology Stack & Third-Party Disclosures

### Frontend
- **React 19** & **React Router DOM** — UI & client routing
- **Vite** — Fast dev server & production bundler
- **TypeScript** — End-to-end static typing
- **Tailwind CSS v4** — Design system & responsive styling
- **Lucide React** — Iconography
- **Framer Motion** — Subtle UI transitions
- **jsPDF** — Client-side PDF brief export

### Backend & Database
- **Node.js** & **Express.js** — REST API server
- **MongoDB Atlas** & **Mongoose** — Cloud database persistence (`users` and `projects` collections)
- **TypeScript** & **tsx** — Type-safe backend runtime and build
- **Zod** — Request payload & structured AI JSON schema validation
- **Helmet** — Security headers
- **CORS** & **express-rate-limit** — Origin protection and IP rate limiting

### AI & External Services
- **Google Gemini Flash API (`gemini-3.5-flash-lite`)** via the official **`@google/genai`** SDK
- Structured JSON output (`responseMimeType: "application/json"` + `responseSchema`)
- Browser **`localStorage`** used only for UI theme preferences and signed JWT session state

---

## Architecture

```text
briefready/
├── frontend/
│   └── src/
│       ├── components/     # HighlightedRequestPanel, RequirementsPanel, ProjectBriefPanel, Checklist, Questions, Toast, Logo, StatusBadge
│       ├── hooks/          # ProjectsProvider & useProjects (localStorage state)
│       ├── layouts/        # AppLayout (Dark navy sidebar + mobile drawer)
│       ├── pages/          # LandingPage, DashboardPage, AnalyzePage, BriefWorkspacePage, SavedProjectsPage, SettingsPage
│       ├── services/       # api.ts (/api/analyze, /api/health) & storage.ts
│       ├── types/          # TypeScript domain models
│       └── utils/          # sampleData.ts & briefHelpers.ts (Markdown, Clipboard, jsPDF export)
├── backend/
│   └── src/
│       ├── config/         # env.ts (dotenv config & AI configuration check)
│       ├── controllers/    # analyzeController.ts
│       ├── middleware/     # rateLimiter.ts & errorHandler.ts
│       ├── routes/         # analyzeRoutes.ts
│       ├── schemas/        # analysisSchema.ts (Zod validation)
│       ├── services/       # geminiService.ts & evidenceVerifier.ts
│       ├── types/          # analysis.ts
│       └── index.ts        # Express server entry point
├── .env.example
└── .gitignore
```

---

## Installation & Setup

### 1. Prerequisites
- **Node.js** v20+ (tested on Node v24.18.0)
- **npm** v10+
- A **Google Gemini API Key**

### 2. Obtain & Configure a Gemini API Key
1. Visit [Google AI Studio](https://aistudio.google.com/apikey) and sign in with your Google account.
2. Click **Create API key** and copy the generated key.
3. Create `backend/.env` from `backend/.env.example`:
   ```bash
   cp backend/.env.example backend/.env
   ```
4. Set your key inside `backend/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   CORS_ORIGIN=http://localhost:5173
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=30
   AUTH_SECRET=change_this_to_a_long_random_secret_string
   AUTH_TOKEN_TTL_SECONDS=604800
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/briefready?retryWrites=true&w=majority
   MONGODB_DB_NAME=briefready
   ```
   > **Security Note:** Never put your `GEMINI_API_KEY` inside `frontend/` or commit `.env` files to version control.

### 3. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Run Backend and Frontend
Open two terminals:

**Terminal 1 — Start Backend API:**
```bash
cd backend
npm run dev
```
The API server starts on `http://localhost:5000`.

**Terminal 2 — Start Frontend App:**
```bash
cd frontend
npm run dev
```
The Vite dev server starts on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

---

## API Documentation

### Authentication Endpoints

- `POST /api/auth/register` — Creates a new user account in MongoDB Atlas (`users` collection, `scrypt`-hashed password) and returns `{ token, user }`.
- `POST /api/auth/login` — Verifies credentials (`email`, `password`) against MongoDB Atlas and returns `{ token, user }`.
- `POST /api/auth/demo` — Signs in or provisions the demo workspace account and returns `{ token, user }`.
- `GET /api/auth/me` — Requires `Authorization: Bearer <token>`; returns `{ user }`.

### Project Brief Endpoints (MongoDB Atlas `projects` collection)

All `/api/projects` routes require `Authorization: Bearer <token>` and are scoped to the authenticated user:
- `GET /api/projects` — List saved briefs ordered by latest update.
- `POST /api/projects` — Save a newly analyzed brief, editable brief, checklist, and questions.
- `GET /api/projects/:id` — Fetch a single brief by ID.
- `PUT /api/projects/:id` — Update editable brief, deliverables checklist, or client questions.
- `DELETE /api/projects/:id` — Delete a single brief.
- `DELETE /api/projects` — Clear all saved briefs for the signed-in user.

### `GET /api/health`
Returns service health and whether `GEMINI_API_KEY` is configured on the server (never exposes the key).

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "BriefReady API",
  "provider": "Google Gemini",
  "model": "gemini-3.5-flash-lite",
  "aiConfigured": true,
  "rateLimit": {
    "windowMs": 900000,
    "maxRequests": 30
  },
  "timestamp": "2026-12-29T07:35:00.000Z"
}
```

### `POST /api/analyze`
Analyzes a raw client project request, validates structured JSON via Zod, and verifies verbatim evidence substrings against the input text.

**Request Body:**
```json
{
  "projectRequest": "I need an e-commerce website for my clothing business. It should have product listings, user login, shopping cart and online payment. The design should be modern and attractive. I need it completed ASAP. I will provide product images."
}
```

**Success Response (`200 OK`):**
Returns validated JSON containing `projectTitle`, `projectOverview`, `confirmedObjectives`, `confirmedRequirements`, `unclearRequirements`, `missingInformation`, `vagueTerms`, `deliverables`, `clientQuestions`, `constraints`, `timeline`, `responsibilities`, `acceptanceCriteria`, and `verificationMeta`.

**Error Responses:**
- `400 Bad Request` (`VALIDATION_ERROR` / `MALFORMED_JSON`) — Empty, too short (<15 chars), >15,000 chars, or invalid JSON.
- `429 Too Many Requests` (`RATE_LIMIT_EXCEEDED` / `GEMINI_RATE_LIMIT`) — Rate limit exceeded.
- `503 Service Unavailable` (`AI_NOT_CONFIGURED`) — `GEMINI_API_KEY` missing in `backend/.env`.
- `502 Bad Gateway` (`GEMINI_UPSTREAM_ERROR` / `AI_SCHEMA_MISMATCH`) — Upstream AI or schema failure.

---

## Security Considerations

- **API Key Isolation**: `GEMINI_API_KEY` resides exclusively in `backend/.env`.
- **XSS-Safe Rendering**: Client-provided text and highlighted evidence are rendered via React text nodes without `dangerouslySetInnerHTML`.
- **Request Limits**: Express JSON body size is capped at `50kb`; input text is capped at `15,000` characters via Zod.
- **Rate Limiting & Headers**: `express-rate-limit` protects `/api/analyze`, and `helmet` adds standard HTTP security headers.

## Known Limitations

- **Browser-Local Storage**: Saved briefs persist in browser `localStorage`; clearing site data removes saved history, and briefs do not sync across devices.
- **Evidence Matching**: Server-side verification checks verbatim substrings (with case-insensitive and whitespace-normalized fallback); paraphrased AI quotes are intentionally rejected to avoid ungrounded claims.
- **Gemini API Dependency**: Live analysis requires a valid `GEMINI_API_KEY` and outbound network connectivity from the backend server.
