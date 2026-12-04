import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  BrainCircuit,
  Users,
  BriefcaseBusiness,
  Wallet,
  ChartNoAxesCombined,
  Package,
  ShoppingCart,
  Workflow,
  Factory,
  Megaphone,
  Files,
  Headset,
  MessageSquareShare,
  ChartPie,
  ShieldCheck,
  Lock,
  ArrowRight,
  CheckCircle2,
  Building2,
  Layers,
  Globe,
  Cpu,
  ChevronDown,
  Zap,
  Sparkles,
  Banknote,
  TrendingUp,
} from 'lucide-react';
import NexoraLogo from '../components/NexoraLogo';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const ALL_MODULES = [
  { icon: LayoutDashboard, name: 'Executive Dashboard', desc: 'Real-time revenue, net profit, cash flow, department filters & customizable widgets.' },
  { icon: BrainCircuit, name: 'NEXORA AI Copilot', desc: 'Ask questions in plain language, get next-quarter forecasting, unusual-spend alerts and answers from your own documents.' },
  { icon: BriefcaseBusiness, name: 'Human Resource (HRM)', desc: 'Employee lifecycle, shifts, attendance, leave approvals, payroll & salary slips.' },
  { icon: Users, name: 'CRM & Sales Pipeline', desc: 'Lead stages, one-click conversion, enterprise segmentation & LTV tracking.' },
  { icon: Wallet, name: 'Finance & Accounting', desc: 'General ledger, chart of accounts, AP/AR, tax records & financial statements.' },
  { icon: Package, name: 'Inventory & Warehouses', desc: 'Multi-warehouse stock, QR/Barcode SKUs, transfers, batches & low-stock alerts.' },
  { icon: ChartNoAxesCombined, name: 'Sales & PDF Invoicing', desc: 'Quotations, sales orders, commissions, discounts & automated PDF tax invoices.' },
  { icon: ShoppingCart, name: 'Procurement & Vendors', desc: 'Purchase requisitions, supplier ratings, PO approval workflows & goods receipts.' },
  { icon: Workflow, name: 'Project Management', desc: 'Kanban boards, milestones, team workload, budgets & logged hours.' },
  { icon: Factory, name: 'Manufacturing & MRP', desc: 'Bill of Materials (BOM), shop-floor work orders, batch scheduling & quality control.' },
  { icon: Megaphone, name: 'Marketing Automation', desc: 'Omnichannel campaigns, audience targeting, lead attribution & ROI analytics.' },
  { icon: Files, name: 'Cloud Document Vault', desc: 'Versioned enterprise storage, role permissions, full-text search & AI summaries.' },
  { icon: Headset, name: 'Support & SLA Helpdesk', desc: 'Priority ticketing, SLA timers, internal notes & customer resolution workflows.' },
  { icon: MessageSquareShare, name: 'Collaboration Hub', desc: 'Organization announcements, department threads, meetings & real-time alerts.' },
];

const INDUSTRIES = [
  { title: 'Manufacturing & Industrial IoT', desc: 'Unify BOM work orders, multi-plant warehouses, supplier POs, and GST invoicing.' },
  { title: 'Technology & SaaS Enterprises', desc: 'Track recurring ARR, engineering sprints, cloud budgets, and global talent.' },
  { title: 'Omnichannel Retail & Distribution', desc: 'Real-time barcode stock sync, reorder forecasting, and multi-location fulfillment.' },
  { title: 'Healthcare & Diagnostics Chains', desc: 'Batch expiry tracking, vendor compliance vaults, shift rosters, and financial audit logs.' },
];

const PRICING_TIERS = [
  {
    name: 'Free',
    price: 'INR 0',
    period: 'forever',
    desc: 'Essential workspace for early teams evaluating unified operations.',
    features: ['Up to 5 Organization Users', 'Executive Overview Dashboard', 'Core CRM & Task Boards', 'Standard Community Docs'],
    cta: 'Start Free',
    highlighted: false,
  },
  {
    name: 'Starter',
    price: 'INR 2,999',
    period: '/ month',
    desc: 'Structured ERP foundation for growing small businesses.',
    features: ['Up to 25 Users', 'CRM, Inventory & Basic Finance', 'Automated PDF Tax Invoices', '10 GB Cloud Document Vault'],
    cta: 'Start 14-Day Trial',
    highlighted: false,
  },
  {
    name: 'Professional',
    price: 'INR 7,999',
    period: '/ month',
    desc: 'Complete 14-module ERP with NEXORA AI intelligence & analytics.',
    features: ['Up to 100 Users', 'All 14 Enterprise ERP Modules', 'NEXORA AI Assistant & Forecasting', 'PDF & Excel Custom Report Exports'],
    cta: 'Deploy Professional',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'INR 19,999',
    period: '/ month',
    desc: 'Multi-entity scale, advanced AI options, granular access control & priority support.',
    features: ['1,000+ Users & Multi-Org Switcher', '10 Granular Access Roles', 'Advanced AI Options', 'Extended Audit Trails & Approvals'],
    cta: 'Launch Enterprise',
    highlighted: false,
  },
];

const FAQS = [
  {
    q: 'How does NEXORA isolate data across multiple organizations?',
    a: 'Every record is stamped with its owning organization and every request is verified against your active workspace, so your team can only ever read or change data belonging to an organization where you hold a verified membership. Switching workspaces never mixes two organizations.',
  },
  {
    q: 'Does NEXORA AI execute raw LLM queries against our database?',
    a: 'Never. NEXORA AI works only through controlled, read-authorized business functions that check your role before any insight is produced, so it can never roam freely over your data. Sensitive actions such as purchase approvals or HR decisions always require explicit human confirmation.',
  },
  {
    q: 'Can we use our preferred AI provider or our own cloud account?',
    a: 'Yes. NEXORA runs out-of-the-box with zero configuration, and your administrator can optionally attach a preferred AI provider or cloud storage account later from Workspace Settings. Nothing is required to start.',
  },
  {
    q: 'Are financial reports and tax invoices downloadable?',
    a: 'Yes. Sales invoices download as formatted PDF tax documents, and Business Analytics exports multi-sheet Excel workbooks and executive PDF summaries, ready to share with your accountant or board.',
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState(0);
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const handleInstantDemo = async () => {
    try {
      await login('admin@nexora.io', 'Nexora@2026');
      notify('Signed into NEXORA Enterprise Demonstration Workspace', 'success');
      navigate('/app/overview');
    } catch (_) {
      navigate('/login');
    }
  };

  return (
    <div className="overflow-hidden">
      {/* 1 & 2. HERO SECTION WITH PRODUCT DASHBOARD PREVIEW */}
      <section className="relative pt-14 pb-24 lg:pt-20 lg:pb-28">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[440px] rounded-full bg-gradient-to-r from-[#1769FF]/20 via-[#00B8FF]/15 to-[#762BFF]/20 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#1769FF]/25 bg-white/80 dark:bg-slate-900/80 text-xs font-semibold text-[#1769FF] dark:text-[#00B8FF] mb-6 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>ALL-IN-ONE CLOUD ERP + NEXORA AI INTELLIGENCE</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#182235] dark:text-white leading-[1.1]"
            >
              Run Your Entire Business{' '}
              <span className="nexora-gradient-text">From One Platform.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-6 text-lg sm:text-xl text-[#64748B] dark:text-slate-300 max-w-3xl mx-auto leading-relaxed"
            >
              Manage your people, finances, customers, inventory and operations with NEXORA — the intelligent business operating system.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-4"
            >
              <Link
                to="/register"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl nexora-gradient-bg text-white font-semibold shadow-glow hover:opacity-95 transition"
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10172A] text-[#182235] dark:text-white font-semibold hover:border-[#1769FF] transition"
              >
                Explore Features
              </Link>
              <button
                onClick={handleInstantDemo}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#10172A] dark:bg-slate-800 text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-slate-700 transition"
              >
                <Zap className="w-4 h-4 text-[#00B8FF]" /> Launch Interactive Live ERP Demo
              </button>
            </motion.div>
          </div>

          {/* Interactive Floating Executive ERP Preview Frame */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="mt-14 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[#10172A] p-3 sm:p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between px-3 pb-3 border-b border-slate-800 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-medium text-slate-300">NEXORA OS — Executive Control Plane (Demonstration Preview)</span>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[#00B8FF]">
                <ShieldCheck className="w-3.5 h-3.5" /> Private, Isolated Workspace
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4">
              {/* Compact Sidebar Preview */}
              <div className="hidden lg:flex lg:col-span-3 flex-col justify-between rounded-xl bg-slate-900/90 border border-slate-800 p-4">
                <div className="space-y-4">
                  <NexoraLogo variant="navbar" forceDarkBg className="h-8" />
                  <div className="space-y-1 pt-2">
                    {[
                      { icon: LayoutDashboard, label: 'Executive Overview', active: true },
                      { icon: BrainCircuit, label: 'NEXORA AI Copilot', active: false },
                      { icon: Users, label: 'CRM & Pipeline', active: false },
                      { icon: BriefcaseBusiness, label: 'HR & Payroll', active: false },
                      { icon: Wallet, label: 'Finance & Ledger', active: false },
                      { icon: Package, label: 'Inventory & Stock', active: false },
                    ].map((it) => (
                      <div
                        key={it.label}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                          it.active ? 'nexora-gradient-bg text-white' : 'text-slate-400'
                        }`}
                      >
                        <it.icon className="w-4 h-4" />
                        <span>{it.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-800/70 p-3 border border-slate-700/60 text-xs text-slate-300">
                  <div className="font-semibold text-white">NEXORA AI Active</div>
                  <div className="text-slate-400 mt-0.5">Real-time anomaly & cash-flow forecasting enabled.</div>
                </div>
              </div>

              {/* Main Preview Metrics */}
              <div className="lg:col-span-9 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: '6M Consolidated Revenue', val: 'INR 1.28 Cr', delta: '+18.4% QoQ', color: 'text-[#00B8FF]' },
                    { label: 'Net Operating Profit', val: 'INR 52.23 L', delta: '40.7% Margin', color: 'text-emerald-400' },
                    { label: 'Warehouse Valuation', val: 'INR 1.62 Cr', delta: '3 Multi-Region Hubs', color: 'text-purple-400' },
                    { label: 'Enterprise SLA Uptime', val: '99.95%', delta: 'Access Controlled', color: 'text-amber-300' },
                  ].map((k) => (
                    <div key={k.label} className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">{k.label}</div>
                      <div className="text-xl sm:text-2xl font-bold text-white mt-1">{k.val}</div>
                      <div className={`text-xs font-medium mt-1 ${k.color}`}>{k.delta}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2 rounded-xl bg-slate-900/90 border border-slate-800 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-white">Multi-Month Revenue Trajectory (Demonstration Data)</span>
                      <span className="text-[11px] text-[#00B8FF]">Live business data</span>
                    </div>
                    <div className="grid grid-cols-6 gap-2 items-end h-32 pt-4 px-2">
                      {[
                        { m: 'Jul', h: '54%' },
                        { m: 'Aug', h: '62%' },
                        { m: 'Sep', h: '71%' },
                        { m: 'Oct', h: '80%' },
                        { m: 'Nov', h: '94%' },
                        { m: 'Forecast', h: '100%' },
                      ].map((bar, idx) => (
                        <div key={bar.m} className="flex flex-col items-center gap-1.5 h-full justify-end">
                          <div
                            style={{ height: bar.h }}
                            className={`w-full rounded-t-lg ${
                              idx === 5
                                ? 'bg-gradient-to-t from-[#762BFF] to-[#00B8FF] border border-dashed border-white/40'
                                : 'bg-gradient-to-t from-[#1769FF] to-[#00B8FF]'
                            }`}
                          />
                          <span className="text-[10px] text-slate-400">{bar.m}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#00B8FF]">
                        <BrainCircuit className="w-4 h-4" /> NEXORA AI Copilot
                      </div>
                      <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                        &ldquo;3 warehouse items dropped below their safety threshold. The suggested restock quantity avoids an estimated 11.4% in expedited freight.&rdquo;
                      </p>
                    </div>
                    <button
                      onClick={handleInstantDemo}
                      className="mt-4 w-full py-2 rounded-lg bg-[#1769FF]/20 border border-[#1769FF]/40 text-xs font-semibold text-[#00B8FF] hover:bg-[#1769FF]/30 transition"
                    >
                      Ask NEXORA AI Live
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. TRUSTED BUSINESS OPERATIONS CONCEPT & TECHNOLOGY STACK */}
      <section className="py-12 border-y border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#10172A]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-[#64748B] dark:text-slate-400 mb-7">
            Built for the way modern businesses actually run
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-center">
            {[
              [Banknote, 'GST-ready invoicing and receivables'],
              [Users, 'People, attendance and payroll'],
              [Package, 'Multi-warehouse stock control'],
              [TrendingUp, 'Live executive KPIs and forecasts'],
              [ShieldCheck, 'Role-based access and audit trails'],
              [Sparkles, 'Grounded AI business assistant'],
            ].map(([Icon, label]) => {
              return (
                <div
                  key={label}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-[#F7F9FC] dark:bg-slate-900/60 text-center"
                >
                  <Icon className="w-6 h-6 text-[#1769FF] dark:text-[#00B8FF]" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ALL-IN-ONE 14 ERP MODULE SHOWCASE */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-[#1769FF]">14 Unified Operational Suites</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#182235] dark:text-white">
            Every Department. One Single Source of Truth.
          </h2>
          <p className="mt-3 text-[#64748B] dark:text-slate-400">
            Eliminate fragmented spreadsheets and disconnected point tools with tightly integrated modules sharing a single, consistent source of truth.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {ALL_MODULES.map((m) => (
            <div
              key={m.name}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 shadow-enterprise hover:border-[#1769FF]/60 transition"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1769FF]/15 to-[#762BFF]/15 flex items-center justify-center text-[#1769FF] dark:text-[#00B8FF] mb-4 group-hover:scale-105 transition">
                <m.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#182235] dark:text-white">{m.name}</h3>
              <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. NEXORA AI SECTION */}
      <section className="py-20 bg-[#10172A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#762BFF]/20 border border-[#762BFF]/40 text-xs font-semibold text-[#00B8FF]">
              <BrainCircuit className="w-4 h-4" /> NEXORA AI — Your Business. Your Data. Your Intelligence.
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              Conversational Business Intelligence Grounded in Your Own Records.
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Ask natural-language questions across revenue, overdue invoices, low-stock SKUs, workforce attendance, and uploaded PDF contracts. NEXORA AI enforces strict role-based access authorization before retrieving a single metric.
            </p>
            <ul className="space-y-3 text-sm text-slate-300">
              {[
                'Next-quarter revenue and demand forecasting from your own history',
                'Unusual spending alerts by cost centre, so nothing slips past review',
                'PDF Document Vault extraction, summarization & contextual Q&A',
                'Human-in-the-loop governance: zero automated firing, hiring, or unauthorized mutations',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#00B8FF] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                to="/ai"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl nexora-gradient-bg text-white text-sm font-semibold"
              >
                Explore NEXORA AI Architecture <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sample Authorized Copilot Session</div>
            <div className="rounded-xl bg-slate-800/80 p-3.5 text-sm text-white">
              &ldquo;Which products have low inventory and what is our pending invoice exposure?&rdquo;
            </div>
            <div className="rounded-xl border border-[#1769FF]/30 bg-[#1769FF]/10 p-4 text-xs sm:text-sm text-slate-200 space-y-2 leading-relaxed">
              <div className="font-semibold text-[#00B8FF]">NEXORA AI Verified Response:</div>
              <p>
                3 SKUs are currently below safety stock: <strong>NXR-RFID-210</strong> (9/25 units), <strong>NXR-SNS-105</strong> (12/40 units), and <strong>NXR-PRN-330</strong> (0/15 units).
              </p>
              <p>
                Open receivables across 3 unpaid/partially-paid invoices equal <strong>INR 10,45,000</strong>. Source: <code>Inventory.Products</code>, <code>Sales.Invoices</code>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6, 7, 8, 9, 10, 11, 12. CORE PILLARS: HR, FINANCE, CRM, INVENTORY, COLLAB, ANALYTICS, SECURITY */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: BriefcaseBusiness,
              title: 'HR & Workforce Management',
              body: 'Manage employee profiles, departments, shift schedules, daily attendance, leave workflows, monthly payroll runs, and digital salary slips.',
            },
            {
              icon: Wallet,
              title: 'Finance & Double-Entry Ledger',
              body: 'Track income, operating expenses, accounts payable/receivable, chart of accounts, tax liabilities, profit & loss, and audit trails.',
            },
            {
              icon: Users,
              title: 'CRM & High-Velocity Sales',
              body: 'Capture leads, visualize deal probability pipelines, convert won deals into customers in one click, and generate PDF GST invoices.',
            },
            {
              icon: Package,
              title: 'Multi-Warehouse Inventory & MRP',
              body: 'Control stock transfers, QR/barcode SKUs, supplier purchase orders, Bill of Materials (BOM), and shop-floor quality checks.',
            },
            {
              icon: ChartPie,
              title: 'Cloud Collaboration & BI Analytics',
              body: 'Broadcast organization announcements, track SLA support tickets, and export Executive PDF & multi-sheet Excel BI workbooks.',
            },
            {
              icon: Lock,
              title: 'Zero-Trust Security & Access Control',
              body: '10 granular business roles with least-privilege defaults, encrypted credentials, session protection, abuse throttling, and immutable audit trails for every privileged action.',
            },
          ].map((pillar) => (
            <div key={pillar.title} className="rounded-2xl bg-white dark:bg-[#10172A] border border-slate-200 dark:border-slate-800 p-6 shadow-enterprise">
              <pillar.icon className="w-7 h-7 text-[#1769FF] dark:text-[#00B8FF] mb-4" />
              <h3 className="text-lg font-bold text-[#182235] dark:text-white">{pillar.title}</h3>
              <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>

        {/* 13. INDUSTRY-SPECIFIC SOLUTIONS */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#762BFF]">Vertical Adaptability</span>
            <h2 className="mt-2 text-3xl font-bold text-[#182235] dark:text-white">Tailored for Modern Industry Operations</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {INDUSTRIES.map((ind) => (
              <div key={ind.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6">
                <Building2 className="w-6 h-6 text-[#762BFF] mb-3" />
                <h4 className="font-bold text-[#182235] dark:text-white">{ind.title}</h4>
                <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">{ind.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14. PRICING PLANS */}
      <section className="py-20 bg-white dark:bg-[#10172A]/50 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1769FF]">Transparent SaaS Billing</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#182235] dark:text-white">
              Plans Built for Every Growth Stage
            </h2>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
              Native Razorpay (India) & Stripe (Global) server-verified subscription architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl p-6 flex flex-col justify-between border ${
                  tier.highlighted
                    ? 'border-[#1769FF] ring-2 ring-[#1769FF]/30 bg-[#F7F9FC] dark:bg-[#10172A] shadow-glow'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#182235] dark:text-white">{tier.name}</h3>
                    {tier.highlighted && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold nexora-gradient-bg text-white">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#182235] dark:text-white">{tier.price}</span>
                    <span className="text-xs text-[#64748B] dark:text-slate-400">{tier.period}</span>
                  </div>
                  <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">{tier.desc}</p>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-[#1769FF] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to="/register"
                  className={`mt-8 w-full py-2.5 rounded-xl text-center text-sm font-semibold transition ${
                    tier.highlighted
                      ? 'nexora-gradient-bg text-white'
                      : 'border border-slate-300 dark:border-slate-700 text-[#182235] dark:text-white hover:border-[#1769FF]'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 15. FAQ SECTION */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-[#182235] dark:text-white">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div key={item.q} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-[#182235] dark:text-white"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
