# NEXORA


## Live deployment (verified)

| | |
|---|---|
| Web application | https://nexora-web-oqs9.onrender.com/login |
| API health check | https://nexora-api-r886.onrender.com/api/health |
| API base used by the app | https://nexora-api-r886.onrender.com/api/v1 |
| Database | MongoDB Atlas (free M0 tier), database nexora_erp |
| Demo sign-in | admin@nexora.io / Nexora@2026 |

### The All-in-One Business Operating System.

NEXORA is a multi-tenant, AI-powered Cloud Enterprise Resource Planning (ERP) and Business Management SaaS platform built on the **MERN Stack** (MongoDB, Express.js, React.js + Vite + Tailwind CSS, Node.js).

- **Project Team**: **DDG Synergy**
  - **Gaurav Singh** (Roll No: `12500123071`) â€” *Team Leader*
  - **Devjoyti Ball** (Roll No: `12500123067`)
  - **Deepmanshu Raj** (Roll No: `12500123066`)
- **Project Supervisor**: **Mrs. Puja Chakraborty** (Assistant Professor, Department of CSE, Bengal College of Engineering & Technology, Durgapur)

---

## Key Highlights & Implemented Capabilities

1. **Official NEXORA Brand Identity**: Preserves the exact uploaded blue-and-purple gradient NEXORA logo across light/dark headers, login/register screens, favicons, and compact sidebars â€” with **zero emojis** anywhere in the application.
2. **Public Marketing Website (16 Routes)**: Home, About, Features, ERP Modules, NEXORA AI, Industry Solutions, Integrations, Pricing, Contact, Documentation, FAQ, Login, Register, Forgot Password, Privacy Policy, and Terms & Conditions.
3. **14 Complete ERP Modules (Live MongoDB CRUD)**:
   - Executive Dashboard (KPIs, Recharts cash-flow & expense charts, customizable widgets, department filter, PDF & Excel export)
   - Human Resource Management (Employees, Departments, Shifts, Attendance, Leave Approvals, Payroll)
   - Customer Relationship Management (Customers, Leads Pipeline, One-Click Lead-to-Customer Conversion)
   - Finance & Accounting (General Ledger, Expense Vouchers, Chart of Accounts, Inbound/Outbound Payments)
   - Inventory & Multi-Warehouse Control (SKUs, Barcodes, Warehouses, Stock Movements, Auto Low-Stock Detection)
   - Sales Management (Quotations, Sales Orders, Automated PDFKit Tax Invoices)
   - Procurement (Suppliers, Purchase Orders, Executive Approval Workflow)
   - Project Management (Portfolios, Interactive Kanban Task Board, Time Logs)
   - Manufacturing & MRP (Bill of Materials, Production Work Orders, Quality Control)
   - Marketing Automation (Omnichannel Campaigns, Attribution, ROI %)
   - Cloud Document Vault (File/PDF Upload, Text Extraction, Versioning, Access Levels)
   - Support & Helpdesk (SLA Ticket Queue, Priority Routing, Threaded Replies)
   - Business Analytics & BI (Cross-Module Charts, Audit Stream, Excel `.xlsx` & PDF Exports)
   - Communication & Collaboration (Announcements, Meetings, Department Broadcasts)
4. **NEXORA AI ("Your Business. Your Data. Your Intelligence.")**:
   - Grounded Conversational Business Assistant with tenant-isolated RBAC verification
   - Ordinary Least Squares (OLS) multi-period revenue forecasting & Z-score spending anomaly detection
   - Structured Executive Report Synthesizer
   - Contextual PDF Document Vault Q&A
5. **Multi-Tenancy, 10-Role RBAC & SaaS Billing**:
   - Mandatory `organizationId` tenant isolation across all 33 Mongoose schemas + live Organization Switcher
   - Razorpay & Stripe HMAC-SHA256 verified subscription upgrades & usage quota meters

---

## Quick Start & Execution Commands

### 1. Start the Backend API Server (`http://localhost:5000`)
```bash
cd NEXORA/server
npm install
npm start
```
- **API Health**: `http://localhost:5000/api/health`
- **Swagger OpenAPI Docs**: `http://localhost:5000/api/docs`
- **Automated 40-Check E2E Verification Suite**: `npm test`

### 2. Start the Frontend Application (`http://localhost:5173`)
```bash
cd NEXORA/client
npm install
npm run dev
```

### 3. Enterprise Demo Credentials
- **Email**: `admin@nexora.io`
- **Password**: `Nexora@2026`

---

## Optional External Credentials Setup (`server/.env`)
NEXORA works 100% out-of-the-box using its zero-config embedded MongoDB engine and built-in unlimited NEXORA Hybrid AI Engine. Whenever you wish to connect external cloud services, edit `NEXORA/server/.env` (see `server/.env.example`):
- `MONGODB_URI`: Your MongoDB Atlas connection string
- `OPENAI_API_KEY` / `GEMINI_API_KEY`: Optional cloud LLM keys (can also be pasted inside **Settings & RBAC** in the live UI)
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `STRIPE_SECRET_KEY`: Live payment gateway keys
- `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS`: Nodemailer email delivery credentials
