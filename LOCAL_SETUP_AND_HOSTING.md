# NEXORA — Complete Local Setup, Free Hosting and Unlimited AI Guide

This is the practical handbook: download the project, run it on your own machine, make every optional feature live, host it for free, and choose an AI setup that never runs out of tokens.

---

## Part 0 — What you need

| Requirement | Version | Check |
|---|---|---|
| Node.js | 20 LTS or newer | `node -v` |
| npm | 10 or newer | `npm -v` |
| Git | any | `git --version` |
| Code editor | VS Code recommended | — |
| Browser | Chrome / Edge / Firefox / Safari | — |

The project runs with **no database install** (it ships an embedded MongoDB engine and a pre-seeded demo dataset) and **no AI key** (built-in deterministic engine). Everything below is optional hardening.

---

## Part 1 — Download the project to your machine

### Option A — as a ZIP (no Git needed)
1. In this workspace, download the folder `/home/user/NEXORA` as a ZIP (or copy it out through your file browser).
2. Extract it somewhere without spaces, e.g. `C:\Projects\NEXORA` (Windows) or `~/Projects/NEXORA` (macOS/Linux).

### Option B — from your own Git remote
```bash
git clone <your-repo-url> NEXORA
cd NEXORA
```

### Verify the layout
```
NEXORA/
  server/      Express API, models, services, seed data
  client/      React + Vite front end
  docs/        diagrams, screenshots, document generators
  infrastructure/  Dockerfiles, compose, cloud setup guide
  preview-server.js   single-port production preview server
  README.md  HOW_TO_RUN.md  LOCAL_SETUP_AND_HOSTING.md
```

---

## Part 2 — Run it locally (5 minutes)

Open **two terminals** in the `NEXORA` folder.

### Terminal 1 — backend
```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm start
```
Expected output:
```
[NEXORA DB] Connected to Embedded MongoDB Engine (Zero-Config Local Mode)
[NEXORA Seed] Seeding multi-tenant demonstration organizations & all 14 ERP modules...
[NEXORA Server] Listening on http://0.0.0.0:5000 (DB Mode: embedded)
```

### Terminal 2 — frontend
```bash
cd client
npm install
npm run dev
```
Open **http://localhost:5173**

### Sign in
| Field | Value |
|---|---|
| Email | `admin@nexora.io` |
| Password | `Nexora@2026` |

A second organisation is seeded — use the organisation switcher in the top bar to prove data isolation.

### Sanity checks
```bash
cd server && npm test        # 40 automated end-to-end checks, all should pass
cd client && npm run build   # production build, should finish with "built in ..."
```

### Single-port production preview (optional, closest to real hosting)
```bash
cd client && npm run build && cd ..
rm -rf dist && cp -r client/dist dist      # Windows: rmdir /s dist & xcopy client\dist dist /E /I
node preview-server.js                     # http://localhost:8080  (serves UI + proxies /api)
```

### Useful commands
```bash
cd server && npm run reseed   # rebuild the demonstration dataset from scratch
cd server && npm run dev      # backend with auto-restart on file change
```

---

## Part 3 — Step-by-step "make it fully operational"

Each step is independent. Do them in order; each one is optional but recommended for a real deployment.

### Step 1 — Real database (MongoDB Atlas free tier)
1. Sign up at `https://www.mongodb.com/cloud/atlas/register` → create a **free M0** cluster.
2. **Database Access** → *Add New Database User* (password auth) → note the username/password.
3. **Network Access** → *Add IP Address* → `0.0.0.0/0` for testing (restrict later).
4. **Clusters → Connect → Drivers** → copy the string:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/nexora?retryWrites=true&w=majority`
5. In `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/nexora?retryWrites=true&w=majority
   ```
6. Restart the server. It logs `Connected to MongoDB Atlas` and seeds the demo data once.

### Step 2 — Production-grade secrets
Generate two long random strings and put them in `server/.env`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
```env
JWT_ACCESS_SECRET=<paste first>
JWT_REFRESH_SECRET=<paste second>
JWT_ACCESS_EXPIRES_IN=8h
JWT_REFRESH_EXPIRES_IN=7d
```

### Step 3 — AI provider (pick ONE, see Part 5 for the unlimited options)
```env
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=sk-or-v1-...
```
Leave `AI_PROVIDER=auto` if you want NEXORA to use whatever key it finds.

### Step 4 — Payments
**Razorpay (India):** Dashboard → Settings → API Keys → Generate → test keys.
```env
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
RAZORPAY_WEBHOOK_SECRET=...      # Settings → Webhooks → add https://your-api/api/v1/webhooks/razorpay
```
**Stripe (international):** Dashboard → Developers → API keys.
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...  # stripe listen --forward-to localhost:5000/api/v1/webhooks/stripe
```

### Step 5 — Document storage (optional)
Local uploads already work (`server/uploads`). For cloud:
```env
STORAGE_PROVIDER=s3
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-south-1
AWS_S3_BUCKET=nexora-docs
```
or Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).

### Step 6 — Email notifications (optional)
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=you@gmail.com
SMTP_PASS=<Gmail App Password, not your login password>
SMTP_FROM="NEXORA <you@gmail.com>"
```

### Step 7 — Production run on your own machine
```bash
cd client && npm run build && cd ..
NODE_ENV=production node server/index.js
```
Serve `client/dist` with Nginx/Caddy in front, or simply keep using `preview-server.js` on port 8080 for a single-port demo.

### Step 8 — Docker (whole stack in one command)
```bash
cd infrastructure/docker
docker compose up --build      # client + server + mongo
```

### Step 9 — Pre-demo checklist
- [ ] `npm test` → 40/40 pass
- [ ] Login works, dashboard shows live figures
- [ ] Organisation switcher shows different data
- [ ] NEXORA AI answers "Summarise this month's revenue"
- [ ] Sales → invoice → **PDF** downloads
- [ ] Analytics → **Export Excel** downloads
- [ ] No emoji anywhere; light/dark toggle works
- [ ] Mobile width (375 px) still usable

---

## Part 4 — Host it for free

Everything below has a genuinely free tier (no card for the free plans). Pick one path.

### Path A — Render (recommended, one dashboard for both halves)

**A1. Database:** MongoDB Atlas M0 (Step 1 above).

**A2. Backend web service**
1. Push the project to GitHub.
2. Render → *New → Web Service* → connect the repo.
3. Settings:
   - Root directory: `server`
   - Runtime: Node
   - Build command: `npm install`
   - Start command: `node index.js`
   - Instance type: Free
4. Environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL=https://nexora-web.onrender.com`, plus any AI key.
5. Deploy → note the URL, e.g. `https://nexora-api.onrender.com`. Check `/api/health`.

**A3. Frontend static site**
1. Render → *New → Static Site* → same repo.
2. Root directory: `client` · Build command: `npm install && npm run build` · Publish directory: `dist`
3. Environment variable: `VITE_API_URL=https://nexora-api.onrender.com/api/v1`
4. (SPA routing) Add a rewrite rule: `/*` → `/index.html`.
5. Deploy → open `https://nexora-web.onrender.com`.

> Free Render services sleep after ~15 minutes idle; the first request afterwards takes ~30–60 s. Upgrade or use a ping service before a live demo.

### Path B — Vercel (frontend) + Render (backend)
```bash
npm i -g vercel
cd client
vercel                # framework: Vite, build: npm run build, output: dist
vercel --prod
```
Add `VITE_API_URL` in Vercel → Project → Settings → Environment Variables, then redeploy. Backend stays on Render (Path A2).

### Path C — Netlify (frontend)
- Build command `npm run build`, publish directory `client/dist`, base `client`.
- Add `client/public/_redirects` containing `/*  /index.html  200` (SPA fallback).
- Set `VITE_API_URL` in Site settings → Environment variables.

### Path D — Railway / Fly.io (backend + Atlas)
- Railway → *New Project → Deploy from GitHub* → root `server` → add the same env vars → generate a public domain.
- Set `VITE_API_URL` on your frontend host to that domain + `/api/v1`.

### Path E — Everything on one free VPS (Oracle Cloud Always Free)
1. Create an *Always Free* Ubuntu VM.
2. `sudo apt update && sudo apt install -y nginx nodejs npm git`
3. Clone the repo, `cd server && npm install`, create `.env`, run with `pm2`:
   `npm i -g pm2 && pm2 start index.js --name nexora-api && pm2 startup && pm2 save`
4. `cd client && npm install && npm run build`
5. Nginx: serve `client/dist` as root and proxy `/api` to `127.0.0.1:5000`, then `sudo certbot --nginx` for free HTTPS.

### CORS, cookies and gotchas
- The API accepts any origin (`cors({ origin: true })`), so a separately hosted frontend works — but always set `CLIENT_URL` to your real frontend URL for links and emails.
- `VITE_*` variables are baked in at build time: after changing `VITE_API_URL`, **rebuild/redeploy** the frontend.
- Free tiers often sleep. For a viva/demo, warm the API by opening `/api/health` a minute before you present.
- Never commit `server/.env`. It is already in `.gitignore`.

---

## Part 5 — AI with "unlimited" tokens

Important distinction first:

1. **NEXORA's built-in analytical engine needs no key and has no token limit at all.** Every figure is computed on your server from your own records (revenue, expenses, low stock, anomalies, forecasts, document search). It cannot run out of credits. This is what runs when no API key is present.
2. **An external LLM only rewrites those computed facts into prose.** So even a small/free model is enough. Choose accordingly.

### Option 1 — Truly unlimited: Ollama on your own machine (recommended)
Runs a real LLM locally. No key, no quota, no cost, works offline.

1. Install: `https://ollama.com/download` (Windows/macOS) or `curl -fsSL https://ollama.com/install.sh | sh` (Linux).
2. Pull a model (pick by your RAM):
   ```bash
   ollama pull llama3.2        # ~2 GB, 8 GB RAM
   ollama pull qwen2.5:7b      # ~4.7 GB, 16 GB RAM
   ollama pull llama3.1:8b     # ~4.9 GB, 16 GB RAM
   ```
3. `server/.env`:
   ```env
   AI_PROVIDER=ollama
   OLLAMA_BASE_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=llama3.2
   ```
4. Keep `ollama serve` running (it starts automatically on Windows/macOS) and restart the backend.

> If you host the backend in the cloud, `127.0.0.1` will not reach your laptop. Either host Ollama on the same server (needs ≥4 GB RAM) or use Option 2 for cloud.

### Option 2 — Free tiers with generous limits
| Provider | Free allowance | Get a key | `.env` |
|---|---|---|---|
| **OpenRouter** (free models, e.g. Llama 3.3 70B free) | Daily request cap on `:free` models, no card | `https://openrouter.ai/keys` | `AI_PROVIDER=openrouter` + `OPENROUTER_API_KEY` |
| **Groq** | Very high free rate (fast Llama 3.3 70B) | `https://console.groq.com/keys` | `AI_PROVIDER=groq` + `GROQ_API_KEY` |
| **Google Gemini** | Free tier on `gemini-1.5-flash` | `https://aistudio.google.com/apikey` | `AI_PROVIDER=gemini` + `GEMINI_API_KEY` |
| **OpenAI** | Paid (small credit for new accounts) | `https://platform.openai.com/api-keys` | `AI_PROVIDER=openai` + `OPENAI_API_KEY` |

Free tiers change; check the provider's pricing page before a demo.

### Option 3 — Per-organisation keys (no server edits)
Settings → Workspace Profile previously exposed key fields; in the shipped UI those are hidden from end users. If you want a customer to bring their own key, set it through the API/admin instead of the UI, or keep it in `.env`.

### How the fallback chain behaves
`AI_PROVIDER=auto` tries, in order: OpenRouter → Groq → Gemini → OpenAI → Ollama → built-in engine.
With an explicit value (e.g. `AI_PROVIDER=groq`) only that provider is tried, then the built-in engine.
So **the assistant always answers**, key or no key.

### Recommended combinations
| Situation | Use |
|---|---|
| College demo / viva, no internet | Built-in engine (no key) or Ollama |
| Free cloud hosting | Groq or OpenRouter free models |
| Production with data compliance | Ollama / self-hosted on your own server |

---

## Part 6 — Troubleshooting

| Symptom | Fix |
|---|---|
| `EADDRINUSE :5000` | Another process uses the port: `npx kill-port 5000` (or change `PORT` in `.env`) |
| `EADDRINUSE :5173` | `npx kill-port 5173`, or run `npm run dev -- --port 5174` |
| Frontend loads but every request fails | Backend not running, or `VITE_API_URL` wrong → rebuild the frontend after changing it |
| `MongoServerError: bad auth` | Wrong Atlas username/password or IP not allow-listed |
| Login works locally but not after deploy | `JWT_*` secrets differ between local and hosted `.env` |
| AI answers are templated, not conversational | No provider key / Ollama not running — that is the built-in engine working as designed |
| `No space left on device` / Mongo fails to start locally | Delete `server/data/mongo-tmp` and free disk space, then restart |
| Blank page after deploy | SPA rewrite missing (`/* → /index.html`) |
| PDF/Excel export 404 | You are hitting the static host; those endpoints live on the API (`VITE_API_URL`) |

---

## Part 7 — Security before you share the link

- [ ] Replace the demo `JWT_*` secrets with random 64-char strings
- [ ] Change or remove the seeded demo accounts before real use
- [ ] Restrict Atlas network access to your server IP
- [ ] Enable HTTPS (Render/Vercel/Netlify give it free; on a VPS use Certbot)
- [ ] Keep `.env` out of Git; rotate any key that was ever pasted into a chat or screenshot
- [ ] Set real payment keys only in production, and verify webhooks with their secrets
- [ ] Remove the demonstration banner only after replacing the demo dataset

---

## Quick reference

| Task | Command / URL |
|---|---|
| Start backend | `cd server && npm start` → `http://localhost:5000` |
| Start frontend | `cd client && npm run dev` → `http://localhost:5173` |
| Single-port preview | `node preview-server.js` → `http://localhost:8080` |
| Tests | `cd server && npm test` |
| Reseed demo data | `cd server && npm run reseed` |
| API health | `/api/health` |
| API explorer (admin) | `/api/docs` |
| Demo login | `admin@nexora.io` / `Nexora@2026` |
