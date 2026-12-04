# NEXORA — How to Run, Deliverables and Optional Keys

> Full step-by-step handbook (download, local run, optional integrations, free hosting, unlimited AI):
> **[LOCAL_SETUP_AND_HOSTING.md](./LOCAL_SETUP_AND_HOSTING.md)**

**Project:** NEXORA — The All-in-One Business Operating System
**Team:** DDG Synergy — Gaurav Singh (`12500123071`, Team Leader), Devjoyti Ball (`12500123067`), Deepmanshu Raj (`12500123066`)
**Guide:** Mrs. Puja Chakraborty, Assistant Professor, Department of CSE, BCET Durgapur
**Session:** B.Tech Final Year, Semester VII, 2026–2027

---

## 1. Deliverables in this folder

| File | What it is |
|---|---|
| `NEXORA_Final_Year_Project_Presentation_DDG_Synergy.pptx` | 18-slide presentation in the BCET CSE outline (teal `#0F4C5C` academic style, real screenshots + generated diagrams) |
| `NEXORA_Final_Year_Project_Presentation_DDG_Synergy.pdf` | Same deck as PDF (safe fallback for the seminar room) |
| `NEXORA_Project_Synopsis_DDG_Synergy.docx` | 40-page synopsis in the exact prescribed format |
| `NEXORA_Project_Synopsis_DDG_Synergy.pdf` | Rendered PDF of the synopsis |
| `server/` | Express + Mongoose + Socket.IO backend (33 models, 10-role RBAC, NEXORA AI, PDF/Excel export) |
| `client/` | React 18 + Vite + Tailwind frontend (16 public routes + 17 app routes) |
| `infrastructure/` | Dockerfiles, docker-compose, cloud setup guide |
| `.github/workflows/ci-cd.yml` | CI/CD pipeline (build, test, image publish) |
| `docs/diagrams/` | The 7 technical figures used in both documents |
| `docs/screenshots/` | 10 real application screenshots |
| `docs/generate_*.py`, `docs/finalize_docx.py` | Scripts that regenerate the diagrams, deck and synopsis |

### Synopsis structure (verified page counts)

| Part | Pages |
|---|---|
| Cover (unnumbered) + Certificate, Declaration, Acknowledgement, Abstract (252 words, 6 keywords), TOC, List of Figures, List of Tables & Abbreviations | 9 (Roman i–viii) |
| Ch 1 Introduction · Ch 2 Literature Survey · Ch 3 Problem Definition & Objectives | 4 · 5 · 3 |
| Ch 4 Proposed Methodology · Ch 5 System Design & Architecture · Ch 6 System Requirements | 5 · 4 · 2 |
| Ch 7 Implementation & Work Plan · Ch 8 Results & Evaluation · Ch 9 Conclusion & Future Scope · References (20, IEEE) | 3 · 2 · 1 · 2 |
| **Total** | **40 pages** (within the required 30–40) |

Format as prescribed: A4, Times New Roman, body 12 pt / chapter 16 pt / section 14 pt, 1.5 spacing, justified, margins Left 1.5 in and 1 in elsewhere, Roman numerals for preliminaries and Arabic from Chapter 1.

---

## 2. Run the platform in this workspace (already running)

| Service | URL |
|---|---|
| **App preview (single port)** | port `8080` — production build + API proxy (open this) |
| Frontend dev server | port `5173` (`VITE v5.4.21`) |
| Backend API | port `5000` → `/api/health`, `/api/docs` (Swagger, admin only) |

> Client-facing note: the product UI is deliberately free of internal implementation detail. The public site and the signed-in app no longer mention databases, frameworks, token libraries, cloud providers, API-key fields, Swagger links or CRUD/tenant jargon. Those details live only in the technical documents, the README and `/api/docs`, which is where an examiner or developer expects them.

Demo login: **`admin@nexora.io`** / **`Nexora@2026`** (Organisation 1). A second organisation is seeded for the isolation demo — use the organisation switcher in the top bar.

### Run it on your own machine

```bash
# 1. Backend
cd server
npm install
npm start            # http://localhost:5000  (auto-seeds the demo data + embedded MongoDB)

# 2. Frontend (second terminal)
cd client
npm install
npm run dev          # http://localhost:5173

# 3. Automated checks
cd server && npm test        # 40-check E2E suite
cd client && npm run build   # production build
```

### Docker

```bash
cd infrastructure/docker
docker compose up --build     # client + server + mongo
```

### Single-port production preview (what the live preview uses)

```bash
cd client && npm run build && cd ..
rm -rf dist && cp -r client/dist dist
node preview-server.js        # serves dist/ and proxies /api to :5000 on port 8080
```

### Reset the demonstration data

```bash
cd server && npm run reseed    # rebuilds the demo dataset snapshot
```

---

## 3. Verification results (as delivered)

- `npm test` → **ALL 40 AUTOMATED E2E VERIFICATION CHECKS PASSED** (auth, 401 on bad password, dashboard arithmetic, all 14 module endpoints, customer create/update/soft-delete, Org-1 vs Org-2 isolation, AI chat & report synthesis, PDFKit invoice binary, ExcelJS workbook binary, zero-emoji source scan).
- Headless Chromium walk of **all 31 routes**: 0 uncaught exceptions, 0 console errors.
- `npm run build`: clean production build (0 errors).
- Zero emoji anywhere in the application, as required; icons are Lucide React + inline SVG brand marks.

---

## 4. Optional keys you can add later (the app works fully without them)

Everything below is optional — the platform ships with an embedded MongoDB engine, deterministic AI analytics and test-mode billing, so all features are demonstrable out of the box.

Create `server/.env` (start from `server/.env.example`):

```env
PORT=5000
NODE_ENV=production

# 1) Persistent cloud database (recommended before real use)
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/nexora?retryWrites=true&w=majority

# 2) Hardened auth secrets (use long random strings)
JWT_SECRET=<64-char random string>
JWT_REFRESH_SECRET=<another 64-char random string>

# 3) LLM narration for NEXORA AI (optional - figures are always computed in the backend)
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...

# 4) Billing (test keys are enough for the demo)
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# 5) Public origin used in links/emails
CLIENT_URL=https://your-domain.example
```

Client (`client/.env`): `VITE_API_URL=https://your-api-domain.example/api/v1` — omit it to use the local dev proxy.

Notes:
- Without `MONGO_URI` the server uses its embedded MongoDB and re-seeds the demo data on first start.
- Without `OPENAI_API_KEY`/`GEMINI_API_KEY`, NEXORA AI answers from the deterministic analytical engine (same numbers, no network call).
- Without Razorpay/Stripe keys, checkout runs in test mode and plan upgrades still complete locally.
- Deployment walkthrough: `infrastructure/deployment/CLOUD_SETUP_GUIDE.md`.
- Demonstration metrics and testimonials in the UI are labelled as demonstration data; no real customer, certification or partnership is claimed.
