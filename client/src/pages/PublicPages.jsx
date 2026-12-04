import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  BrainCircuit,
  Layers,
  Building2,
  CheckCircle2,
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  BookOpen,
  Users,
  Wallet,
  Banknote,
  MessageSquare,
  Workflow,
  Database,
  Lock,
  KeyRound,
  UserPlus,
  LogIn,
} from 'lucide-react';
import NexoraLogo from '../components/NexoraLogo';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';

function PageHero({ badge, title, subtitle }) {
  return (
    <div className="bg-[#10172A] text-white py-16 border-b border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#1769FF]/20 border border-[#1769FF]/40 text-xs font-semibold text-[#00B8FF] uppercase tracking-wider">
          {badge}
        </span>
        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-4 text-slate-300 max-w-2xl mx-auto text-base sm:text-lg">{subtitle}</p>
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <div>
      <PageHero
        badge="About NEXORA"
        title="The Unified Digital Operating System for Modern Enterprises"
        subtitle="Designed to replace fragmented spreadsheets and siloed SaaS tools with one secure, intelligent cloud platform."
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Unified Architecture', desc: '14 native ERP modules sharing one consistent, real-time record of your business, so no department ever works from a stale copy.' },
            { title: 'AI-First Governance', desc: 'NEXORA AI delivers grounded financial, inventory, and HR insights while keeping humans in full control.' },
            { title: 'Enterprise Security', desc: '10 granular business roles, encrypted credentials, secure session handling, and immutable audit trails for every organization.' },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6">
              <h3 className="text-lg font-bold text-[#182235] dark:text-white">{c.title}</h3>
              <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-8">
          <h2 className="text-2xl font-bold text-[#182235] dark:text-white">Engineering & Product Team — DDG Synergy</h2>
          <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
            Department of Computer Science & Engineering, Bengal College of Engineering & Technology, Durgapur (Session 2026–2027), guided by Mrs. Puja Chakraborty (Assistant Professor, Dept. of CSE).
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: 'Gaurav Singh', roll: '12500123071', role: 'Team Leader — System Architecture, Access Control & Platform Core' },
              { name: 'Devjoyti Ball', roll: '12500123067', role: 'Operations Modules, Inventory & Cloud Deployment' },
              { name: 'Deepmanshu Raj', roll: '12500123066', role: 'NEXORA AI, Finance Ledger & Business Analytics' },
            ].map((m) => (
              <div key={m.roll} className="rounded-xl bg-[#F7F9FC] dark:bg-slate-900 p-4 border border-slate-200/70 dark:border-slate-800">
                <div className="font-bold text-[#182235] dark:text-white">{m.name}</div>
                <div className="text-xs text-[#1769FF] dark:text-[#00B8FF] font-semibold mt-0.5">Roll No: {m.roll}</div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 mt-2">{m.role}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeaturesPage() {
  const capabilities = [
    ['Workspace Isolation', 'Every record belongs to exactly one organization, with instant, safe switching between your workspaces.'],
    ['10-Tier Role-Based Access Control', 'Super Admin, Org Owner, Org Admin, Dept Manager, HR, Accountant, Sales, Inventory, Employee, and External User.'],
    ['Real-Time Executive KPIs', 'Interactive cash-flow comparisons, expense breakdowns, department filters, and live notifications.'],
    ['Automated PDF & Excel Reports', 'One-click GST tax invoices and multi-worksheet financial and customer analytics workbooks.'],
    ['Kanban & Manufacturing MRP', 'Drag-ready stage transitions, project time tracking, Bill of Materials (BOM), and shop-floor quality checks.'],
    ['Secure Subscription Billing', 'Tamper-proof plan upgrades with usage quota meters and card, UPI and net-banking checkout.'],
  ];
  return (
    <div>
      <PageHero badge="Platform Capabilities" title="Enterprise-Grade SaaS Architecture" subtitle="Every subsystem in NEXORA is engineered for security, real-time responsiveness, and multi-organization scale." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 gap-6">
        {capabilities.map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 flex gap-4">
            <CheckCircle2 className="w-6 h-6 text-[#1769FF] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-lg text-[#182235] dark:text-white">{t}</h3>
              <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">{d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ModulesShowcasePage() {
  const modules = [
    ['01. Executive Dashboard', 'Revenue, expenses, net profit, cash flow, recent ledger entries, tasks, and PDF/Excel export.'],
    ['02. Human Resource Management', 'Employee profiles, departments, attendance logs, leave approvals, shifts, payroll & salary slips.'],
    ['03. Customer Relationship Management', 'Leads pipeline, probability weighting, one-click customer conversion, LTV & segmentation.'],
    ['04. Finance & Accounting', 'Income/expense ledger, chart of accounts, AP/AR, tax liabilities, budgets & audit trail.'],
    ['05. Inventory & Warehouse', 'Multi-warehouse SKUs, QR/barcode codes, stock transfers, reorder thresholds & valuation.'],
    ['06. Sales Management', 'Quotations, sales orders, rep commissions, discounts & downloadable PDF tax invoices.'],
    ['07. Procurement', 'Supplier directory, purchase requisitions, PO approval workflow & goods receipt tracking.'],
    ['08. Project Management', 'Project budgets, milestones, Kanban task stages, priorities & logged engineering hours.'],
    ['09. Manufacturing', 'Bill of Materials (BOM), batch work orders, raw material costing & QC status.'],
    ['10. Marketing', 'Email/LinkedIn/Search campaigns, impressions, click-throughs, lead attribution & ROI %.'],
    ['11. Document Management', 'Cloud vault upload, PDF text indexing, versioning, access levels & AI summaries.'],
    ['12. Support & Helpdesk', 'Customer tickets, SLA timers, priority queues & internal/external reply threads.'],
    ['13. Business Analytics', 'Cross-module BI charts, custom report generator, scheduled insights & Excel/PDF downloads.'],
    ['14. Communication & Collaboration', 'Org-wide announcements, department feeds, threaded replies & meeting schedules.'],
  ];
  return (
    <div>
      <PageHero badge="14 Complete Modules" title="All-in-One ERP Module Suite" subtitle="Complete create, review, approve and archive workflows in every module, all scoped to your organization." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {modules.map(([title, desc]) => (
          <div key={title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6">
            <h3 className="font-bold text-[#1769FF] dark:text-[#00B8FF]">{title}</h3>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AICapabilitiesPage() {
  return (
    <div>
      <PageHero
        badge="NEXORA AI"
        title="Your Business. Your Data. Your Intelligence."
        subtitle="Controlled, private artificial intelligence across Finance, Sales, Inventory, HR and enterprise documents."
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          ['AI Business Assistant', 'Ask natural-language questions about monthly revenue, overdue invoices, low-stock SKUs, and active leaves.'],
          ['AI Financial & Sales Intelligence', 'Next-quarter revenue forecasting, unusual-expense alerts, and customer lifetime value insights.'],
          ['AI Inventory & HR Intelligence', 'Suggested reorder quantities that account for lead time and usage, plus advisory attendance and performance summaries.'],
          ['AI Document Vault Q&A', 'Upload PDF contracts or SOPs, automatically index text, generate executive summaries, and query specific clauses.'],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6">
            <BrainCircuit className="w-7 h-7 text-[#762BFF] mb-3" />
            <h3 className="text-lg font-bold text-[#182235] dark:text-white">{t}</h3>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">{d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SolutionsPage() {
  return (
    <div>
      <PageHero badge="Industry Solutions" title="Purpose-Built Workflows for Every Sector" subtitle="Configure departments, tax IDs, warehouses and access roles for your industry." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          ['Discrete Manufacturing & IoT', 'Track multi-component BOMs, shop-floor work orders, QC pass rates, and multi-hub spare parts inventory.'],
          ['IT Services & SaaS Enterprises', 'Manage client milestones, Kanban engineering sprints, recurring subscription invoices, and cloud cost centers.'],
          ['Wholesale & Supply Chain Logistics', 'Automate supplier PO approvals, warehouse stock transfers, barcode scanning, and GST compliance.'],
          ['Healthcare & Multi-Branch Retail', 'Monitor batch expiry dates, shift attendance rosters, vendor SLAs, and centralized financial statements.'],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6">
            <Building2 className="w-6 h-6 text-[#1769FF] mb-3" />
            <h3 className="text-lg font-bold text-[#182235] dark:text-white">{t}</h3>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">{d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function IntegrationsPage() {
  const list = [
    ['Razorpay', 'Indian INR UPI, net-banking and corporate card checkout.', 'Payments'],
    ['Stripe', 'Global multi-currency card checkout and subscription renewal.', 'Payments'],
    ['Tally', 'Export ledgers and vouchers for your accountant in one click.', 'Accounting'],
    ['GST Portal', 'GST-ready invoice formats for faster filing.', 'Compliance'],
    ['Google Workspace', 'Sign in with the work accounts your team already uses.', 'Productivity'],
    ['WhatsApp Business', 'Send invoice and support notifications to your customers.', 'Messaging'],
    ['Zapier', 'Connect NEXORA to the rest of your toolset without code.', 'Automation'],
    ['AWS S3', 'Optional secure document storage in your own cloud account.', 'Storage'],
  ];
  // One distinct icon per integration group (no emoji, no third-party logos)
  const iconFor = {
    Payments: Wallet,
    Accounting: Banknote,
    Compliance: ShieldCheck,
    Productivity: Users,
    Messaging: MessageSquare,
    Automation: Workflow,
    Storage: Database,
  };
  return (
    <div>
      <PageHero badge="Ecosystem & Integrations" title="Connect the Tools You Already Use" subtitle="Payments, accounting, storage and messaging — switch on what you need, when you need it. Nothing is required to start." />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {list.map(([name, desc, group]) => {
          const Icon = iconFor[group] || Layers;
          return (
            <div key={name} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6">
              <div className="w-10 h-10 mb-4 rounded-xl bg-[#1769FF]/10 dark:bg-[#00B8FF]/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#1769FF] dark:text-[#00B8FF]" />
              </div>
              <h3 className="font-bold text-[#182235] dark:text-white">{name}</h3>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-[#762BFF] dark:text-[#00B8FF]">{group}</p>
              <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">{desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PricingPage() {
  return (
    <div>
      <PageHero badge="Pricing & Subscriptions" title="Predictable Business Software Plans" subtitle="Start free and scale seamlessly to the Enterprise plan, paying by UPI, net-banking or card." />
      <div className="max-w-5xl mx-auto px-4 py-14 text-center">
        <p className="text-sm text-[#64748B] dark:text-slate-400 mb-6">
          All plans include organization-level data isolation, encrypted connections, and live workspace switching.
        </p>
        <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl nexora-gradient-bg text-white font-semibold">
          Create Organization Workspace <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [sent, setSent] = useState(false);
  const { notify } = useToast();
  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api.post('/public/contact', Object.fromEntries(fd.entries()));
    setSent(true);
    notify('Enterprise inquiry received by NEXORA Solutions Team.');
  };
  return (
    <div>
      <PageHero badge="Contact NEXORA" title="Talk to the NEXORA Team" subtitle="Questions on custom deployments, access policies or academic evaluation? Reach out below." />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-5">
          <h3 className="text-xl font-bold text-[#182235] dark:text-white">Headquarters & Engineering Lab</h3>
          <div className="space-y-3 text-sm text-[#64748B] dark:text-slate-300">
            <p className="flex items-center gap-3"><MapPin className="w-4 h-4 text-[#1769FF]" /> Dept. of CSE, BCET Durgapur, West Bengal 713212</p>
            <p className="flex items-center gap-3"><Mail className="w-4 h-4 text-[#1769FF]" /> enterprise@nexora-os.cloud</p>
            <p className="flex items-center gap-3"><Phone className="w-4 h-4 text-[#1769FF]" /> +91 98320 23071</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-4">
          {sent ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <div className="font-bold text-lg">Inquiry Recorded</div>
              <p className="text-sm text-[#64748B]">Our team will get back to you shortly.</p>
            </div>
          ) : (
            <>
              <input name="name" required placeholder="Your Full Name" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
              <input name="email" type="email" required placeholder="Work Email Address" className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
              <textarea name="message" rows={4} required placeholder="Tell us about your organization requirements..." className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
              <button type="submit" className="w-full py-3 rounded-xl nexora-gradient-bg text-white text-sm font-semibold">
                Submit Inquiry
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

export function DocumentationPage() {
  return (
    <div>
      <PageHero badge="Help Centre" title="NEXORA Documentation & Administrator Guides" subtitle="Step-by-step guides for setting up your organization, inviting your team and running day-to-day operations." />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-lg"><BookOpen className="w-5 h-5 text-[#1769FF]" /> Getting Started</div>
          <p className="text-sm text-[#64748B] dark:text-slate-300">
            Create your organization workspace, invite your department heads with the right role, then import or enter your customers, items and opening balances. Every module shares the same records, so nothing has to be entered twice.
          </p>
          <Link to="/register" className="inline-flex items-center gap-2 text-sm font-semibold text-[#1769FF] hover:underline">
            Create your organization workspace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-lg"><ShieldCheck className="w-5 h-5 text-[#762BFF]" /> Roles and Permissions</div>
          <p className="text-sm text-[#64748B] dark:text-slate-300">
            Assign each teammate one of ten business roles, from Organization Owner and Department Manager to Accountant, HR Manager, Sales Manager, Inventory Manager, Employee or Customer. Each role sees only the modules and records it needs, and every privileged action is written to the audit trail.
          </p>
        </div>
      </div>
    </div>
  );
}

export function FAQPage() {
  return (
    <div>
      <PageHero badge="Knowledge Base" title="Enterprise FAQ" subtitle="Answers regarding security, multi-tenancy, billing, and NEXORA AI governance." />
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-4">
        {[
          ['Is demonstration data separated from new organizations?', 'Yes. Registering a new account creates a fresh, completely separate workspace that never shares records with any other organization.'],
          ['How are passwords and sessions secured?', 'Passwords are stored only as salted one-way hashes; sessions use short-lived signed access tokens with automatic rotation, and repeated failed sign-in attempts are throttled.'],
          ['Can I switch between multiple organizations under one login?', 'Yes. Use the organization switcher in the top navigation bar to move between your workspaces, or create an additional workspace at any time.'],
        ].map(([q, a]) => (
          <div key={q} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6">
            <h3 className="font-bold text-[#182235] dark:text-white">{q}</h3>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div>
      <PageHero badge="Legal & Governance" title="Privacy Policy" subtitle="Effective Date: December 2026 — NEXORA Cloud Data Protection Policy." />
      <div className="max-w-4xl mx-auto px-4 py-14 space-y-4 text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
        <p>1. <strong>Data Ownership:</strong> Each subscribing organization retains sole ownership of all employee, customer, financial, inventory, and document records stored within its isolated NEXORA tenant.</p>
        <p>2. <strong>AI Privacy Boundary:</strong> NEXORA AI never trains external models on your records and checks your role and organization before reading any business data.</p>
        <p>3. <strong>Security Controls:</strong> Encryption in transit, hashed credentials, input validation, and comprehensive audit logging protect against unauthorized access.</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div>
      <PageHero badge="Terms of Service" title="Enterprise Terms & Conditions" subtitle="Governing platform usage, subscription tiers and acceptable use." />
      <div className="max-w-4xl mx-auto px-4 py-14 space-y-4 text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
        <p>1. <strong>Authorized Access:</strong> Users must maintain credential confidentiality and abide by role-based permissions assigned by their Organization Owner or Administrator.</p>
        <p>2. <strong>Human Decision Responsibility:</strong> NEXORA AI provides analytical decision support; consequential financial, legal, and employment actions require authorized human review.</p>
        <p>3. <strong>Subscription & Quotas:</strong> Plan upgrades and renewals are verified server-side with tamper-proof signature validation.</p>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('admin@nexora.io');
  const [password, setPassword] = useState('Nexora@2026');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      notify('Welcome back to NEXORA Enterprise OS');
      navigate('/app/overview');
    } catch (err) {
      notify(err.response?.data?.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-8 shadow-enterprise">
        <div className="flex flex-col items-center text-center mb-6">
          <NexoraLogo variant="full" className="h-14 mb-3" />
          <h1 className="text-2xl font-bold text-[#182235] dark:text-white">Sign in to NEXORA</h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
            Access your Enterprise Resource Planning workspace
          </p>
        </div>

        <div className="mb-5 rounded-xl bg-[#1769FF]/10 border border-[#1769FF]/25 p-3 text-xs text-[#182235] dark:text-slate-200">
          <div className="font-semibold text-[#1769FF] dark:text-[#00B8FF]">Pre-filled Enterprise Demo Credentials:</div>
          <div className="mt-1 font-mono">Email: admin@nexora.io | Pass: Nexora@2026</div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Work Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#1769FF]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Password</label>
              <Link to="/forgot-password" className="text-xs font-medium text-[#1769FF] hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:border-[#1769FF]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl nexora-gradient-bg text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-glow disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" /> {submitting ? 'Authenticating...' : 'Sign In to Workspace'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#64748B] dark:text-slate-400">
          New organization?{' '}
          <Link to="/register" className="font-semibold text-[#1769FF] hover:underline">
            Create your workspace
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    organizationName: '',
    industry: 'Technology & Enterprise Services',
  });
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(form);
      notify('Organization provisioned! Welcome to NEXORA.');
      navigate('/app/overview');
    } catch (err) {
      notify(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-8 shadow-enterprise">
        <div className="flex flex-col items-center text-center mb-6">
          <NexoraLogo variant="full" className="h-14 mb-3" />
          <h1 className="text-2xl font-bold text-[#182235] dark:text-white">Provision Organization Workspace</h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
            Your own private ERP workspace with a 14-day Starter trial
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Gaurav Singh"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Work Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="founder@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Organization / Company Legal Name</label>
            <input
              required
              value={form.organizationName}
              onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
              placeholder="Acme Global Industries Pvt. Ltd."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Industry Sector</label>
              <select
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option>Technology & Enterprise Services</option>
                <option>Manufacturing & Industrial</option>
                <option>Retail & Distribution</option>
                <option>Healthcare & Pharma</option>
                <option>Financial Services</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl nexora-gradient-bg text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-glow"
          >
            <UserPlus className="w-4 h-4" /> {submitting ? 'Creating Workspace...' : 'Launch NEXORA Workspace'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#64748B] dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#1769FF] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const { notify } = useToast();

  const handleReset = async (e) => {
    e.preventDefault();
    await api.post('/auth/forgot-password', { email });
    setDone(true);
    notify('Password recovery token generated');
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-8 shadow-enterprise text-center">
        <KeyRound className="w-10 h-10 text-[#1769FF] mx-auto mb-3" />
        <h1 className="text-2xl font-bold text-[#182235] dark:text-white">Account Recovery</h1>
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 mb-6">
          Enter your registered work email to receive a secure password reset token.
        </p>
        {done ? (
          <div className="space-y-4">
            <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              Recovery link queued. Configure SMTP credentials in server/.env for external email delivery.
            </p>
            <Link to="/login" className="inline-block text-sm font-semibold text-[#1769FF] hover:underline">
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4 text-left">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nexora.io"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            />
            <button type="submit" className="w-full py-3 rounded-xl nexora-gradient-bg text-white text-sm font-semibold">
              Send Reset Instructions
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
