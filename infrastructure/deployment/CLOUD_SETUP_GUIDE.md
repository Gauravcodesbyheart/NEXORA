# NEXORA — Cloud Deployment & Environment Configuration Guide

## 1. Zero-Config Local Execution (Already Active)
Out of the box, NEXORA automatically runs with:
- **Database**: Embedded MongoDB (`mongodb-memory-server`) with automatic JSON snapshot persistence (`server/data/nexora_db_snapshot.json`).
- **AI**: Built-in NEXORA Hybrid Intelligence Engine (OLS forecasting, Z-score anomaly detection, grounded tenant queries, and PDF Q&A) with **unlimited local tokens**.
- **Demo Login**: `admin@nexora.io` / `Nexora@2026`

## 2. Optional Cloud Keys You Can Add Anytime Later (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in whichever cloud providers you wish to activate:

1. **MongoDB Atlas (`MONGODB_URI`)**: Create a free M0 or M10 cluster at `cloud.mongodb.com`, whitelist your IP, and paste `mongodb+srv://...` into `MONGODB_URI`. NEXORA automatically switches from embedded MongoDB to MongoDB Atlas.
2. **OpenAI / Google Gemini (`OPENAI_API_KEY` or `GEMINI_API_KEY`)**: Paste your key into `server/.env` OR directly inside the live UI at **Settings & RBAC -> Workspace & Optional Cloud AI Keys**.
3. **Razorpay / Stripe (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `STRIPE_SECRET_KEY`)**: Add merchant keys to switch subscription checkout from sandbox-verified HMAC mode to live payment capture.
4. **AWS S3 / Cloudinary (`AWS_ACCESS_KEY_ID`, `CLOUDINARY_URL`)**: Configure cloud bucket credentials for external object storage.
5. **SMTP Email (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`)**: Enable live password-reset & invoice email delivery via Nodemailer.
