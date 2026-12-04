import React, { useEffect, useState } from 'react';
import {
  BrainCircuit,
  Send,
  FileText,
  Upload,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Package,
  Users,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { formatINR, StatusBadge } from '../components/ErpPrimitives';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

function renderFormattedAiText(raw) {
  return String(raw || '')
    .split('\n')
    .map((line, lineIdx) => {
      if (line.startsWith('### ')) {
        return (
          <div key={lineIdx} className="font-bold text-sm sm:text-base text-[#1769FF] dark:text-[#00B8FF] mb-1.5">
            {line.replace('### ', '')}
          </div>
        );
      }
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <div key={lineIdx} className={line.trim() === '' ? 'h-2' : ''}>
          {parts.map((part, i) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>
            ) : (
              <span key={i}>{part}</span>
            )
          )}
        </div>
      );
    });
}

const SUGGESTED_PROMPTS = [
  'Compare this month revenue with last month and forecast next quarter',
  'Show all pending and overdue invoices',
  'Which products have low inventory and need reorder?',
  'Which employees are on leave or awaiting HR approval?',
  'Which customers generated the highest lifetime revenue?',
  'Generate a comprehensive executive business summary',
];

export default function NexoraAiModule() {
  const [activeTab, setActiveTab] = useState('assistant');
  const [insights, setInsights] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to **NEXORA AI — Your Business. Your Data. Your Intelligence.**\n\nAsk me anything about your authorized organization financials, invoices, low-stock inventory, HR attendance, CRM pipeline, or uploaded documents.',
      sources: ['Verified organization data'],
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState(null);

  // Report Generator state
  const [reportType, setReportType] = useState('monthly_business');
  const [generatedReport, setGeneratedReport] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(false);

  // Document Intelligence state
  const [selectedDocId, setSelectedDocId] = useState('');
  const [docQuestion, setDocQuestion] = useState('What are the key SLA, payment terms, or security controls in this document?');
  const [docAnswer, setDocAnswer] = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const { organization } = useAuth();
  const { notify } = useToast();

  const loadInsights = async () => {
    try {
      const { data } = await api.get('/ai/insights');
      setInsights(data);
      if (data.documents?.length && !selectedDocId) {
        setSelectedDocId(data.documents[0]._id);
      }
    } catch (_) {}
  };

  useEffect(() => {
    loadInsights();
  }, [organization?._id]);

  const sendPrompt = async (promptText) => {
    const text = (promptText ?? input).trim();
    if (!text || sending) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setSending(true);
    try {
      const { data } = await api.post('/ai/chat', { message: text, conversationId });
      setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          sources: data.sources,
          provider: data.provider,
          latencyMs: data.latencyMs,
        },
      ]);
      loadInsights();
    } catch (err) {
      notify(err.response?.data?.message || 'AI query failed', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    try {
      const { data } = await api.post('/ai/report', { reportType });
      setGeneratedReport(data.data);
      notify('AI Executive Report generated from live records');
    } catch (_) {
      notify('Report generation failed', 'error');
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleUploadDoc = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDoc(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      fd.append('category', 'AI Analyzed');
      const { data } = await api.post('/documents/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      notify(`Indexed "${data.data.fileName}" in NEXORA AI Vault`);
      await loadInsights();
      setSelectedDocId(data.data._id);
    } catch (_) {
      notify('Document upload failed', 'error');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleAskDocument = async (e) => {
    e.preventDefault();
    if (!selectedDocId) return;
    try {
      const { data } = await api.post('/ai/document-qa', { documentId: selectedDocId, question: docQuestion });
      setDocAnswer(data);
    } catch (_) {
      notify('Document query failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl bg-[#10172A] text-white p-6 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00B8FF]">
            <BrainCircuit className="w-4 h-4" /> NEXORA AI — Your Business. Your Data. Your Intelligence.
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Enterprise Intelligence & Forecasting Copilot</h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {insights?.providerStatus?.mode || 'NEXORA AI — Built-in analysis engine active'} · Answers only from your organization · Human confirmation enforced.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            ['assistant', 'Conversational Assistant'],
            ['intelligence', 'Domain Intelligence'],
            ['reports', 'AI Report Generator'],
            ['documents', 'Document Intelligence'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === id ? 'nexora-gradient-bg text-white shadow-glow' : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: CONVERSATIONAL BUSINESS ASSISTANT */}
      {activeTab === 'assistant' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] flex flex-col h-[580px] shadow-enterprise">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold flex items-center gap-2 text-[#182235] dark:text-white">
                <Sparkles className="w-4 h-4 text-[#1769FF]" /> Authorized Business Copilot Session
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" /> Your Organization Only
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl p-4 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                      m.role === 'user'
                        ? 'nexora-gradient-bg text-white'
                        : 'bg-[#F7F9FC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[#182235] dark:text-slate-100'
                    }`}
                  >
                    <div>{m.role === 'assistant' ? renderFormattedAiText(m.content) : m.content}</div>
                    {m.sources?.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B] dark:text-slate-400">
                        <span className="font-semibold">Verified Data Sources:</span>
                        {m.sources.map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded bg-[#1769FF]/10 text-[#1769FF] dark:text-[#00B8FF] font-mono">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="text-xs text-[#64748B] animate-pulse px-2">
                  NEXORA AI is reviewing your business records...
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt();
              }}
              className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask e.g. What was our revenue this month? Which products have low inventory?"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs sm:text-sm focus:outline-none focus:border-[#1769FF]"
              />
              <button
                type="submit"
                disabled={sending}
                className="px-5 py-2.5 rounded-xl nexora-gradient-bg text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Ask AI
              </button>
            </form>
          </div>

          {/* Suggested Prompts & Usage Telemetry */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise">
              <h3 className="font-bold text-sm mb-3">One-Click Executive Prompts</h3>
              <div className="space-y-2">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendPrompt(p)}
                    className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#1769FF] text-xs font-medium text-[#182235] dark:text-slate-200 transition"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise text-xs space-y-2">
              <h3 className="font-bold text-sm">AI Usage & Privacy</h3>
              <p className="text-[#64748B] dark:text-slate-400">
                Logged Queries This Period: <strong>{insights?.usageLogs?.length || 0}</strong>
              </p>
              <p className="text-[#64748B] dark:text-slate-400">
                Data Policy: read-only queries within your organization; external AI providers never receive bulk raw records.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FINANCIAL, SALES, INVENTORY & HR INTELLIGENCE */}
      {activeTab === 'intelligence' && insights && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-3">
            <div className="flex items-center gap-2 font-bold text-base text-[#1769FF]">
              <TrendingUp className="w-5 h-5" /> Financial & Cash-Flow Forecasting
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              Current Net Margin: <strong>{insights.financialIntelligence.profitMargin}%</strong> ({formatINR(insights.financialIntelligence.netProfit)} net surplus).
            </p>
            <div className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-slate-900 space-y-1 text-xs">
              <div className="font-bold">Next 3 Months Revenue Forecast:</div>
              <div className="text-[#1769FF] dark:text-[#00B8FF] font-semibold">
                {insights.financialIntelligence.nextQuarterForecast.map(formatINR).join('  →  ')}
              </div>
            </div>
            {insights.financialIntelligence.unusualExpenses?.length > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
                <div className="font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Unusual Spending Detected
                </div>
                {insights.financialIntelligence.unusualExpenses.map((e) => (
                  <div key={e._id} className="mt-1 text-[#182235] dark:text-slate-200">
                    {e.title} — <strong>{formatINR(e.amount)}</strong> ({e.department})
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-3">
            <div className="flex items-center gap-2 font-bold text-base text-[#762BFF]">
              <Package className="w-5 h-5" /> Inventory Demand & Reorder Optimization
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              Warehouse Valuation: <strong>{formatINR(insights.inventoryIntelligence.inventoryValuation)}</strong>
            </p>
            <div className="space-y-2 text-xs">
              {insights.inventoryIntelligence.lowStockProducts.map((p) => (
                <div key={p._id} className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-slate-900 flex items-center justify-between">
                  <div>
                    <div className="font-bold">{p.sku} — {p.name}</div>
                    <div className="text-[#64748B]">Stock: {p.currentStock} / Reorder: {p.reorderLevel}</div>
                  </div>
                  <StatusBadge value={p.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-3">
            <div className="flex items-center gap-2 font-bold text-base text-emerald-600">
              <Users className="w-5 h-5" /> Sales & High-Value Customer Intelligence
            </div>
            <div className="space-y-2 text-xs">
              {insights.salesIntelligence.topCustomers.map((c) => (
                <div key={c._id} className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-slate-900 flex items-center justify-between">
                  <div>
                    <div className="font-bold">{c.company}</div>
                    <div className="text-[#64748B]">{c.segment} · {c.city}</div>
                  </div>
                  <span className="font-bold text-[#1769FF]">{formatINR(c.lifetimeValue)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-3">
            <div className="flex items-center gap-2 font-bold text-base text-[#00B8FF]">
              <ShieldCheck className="w-5 h-5" /> Ethical HR & Workforce Intelligence
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              Active Staff: <strong>{insights.hrIntelligence.totalEmployees}</strong> · Currently On Leave: <strong>{insights.hrIntelligence.onLeave.length}</strong> · Pending Leave Approvals: <strong>{insights.hrIntelligence.pendingLeaves.length}</strong>.
            </p>
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-[11px] text-[#64748B] dark:text-slate-400">
              AI Governance Policy: NEXORA AI never executes automated hiring, termination, or salary changes. All employment actions require human manager approval in HRM.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AI REPORT GENERATOR */}
      {activeTab === 'reports' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Automated Executive Report Synthesizer</h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">Generate board-ready analytical briefs from live business records</p>
            </div>
            <div className="flex items-center gap-2.5">
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
              >
                <option value="monthly_business">Monthly Business Report</option>
                <option value="financial_summary">Financial & Cash-Flow Summary</option>
                <option value="sales_report">Sales & CRM Segmentation Report</option>
                <option value="inventory_report">Inventory & Replenishment Brief</option>
                <option value="hr_summary">HR & Workforce Advisory Summary</option>
              </select>
              <button
                onClick={handleGenerateReport}
                disabled={generatingReport}
                className="px-4 py-2 rounded-xl nexora-gradient-bg text-white text-xs font-semibold"
              >
                {generatingReport ? 'Synthesizing...' : 'Generate Report'}
              </button>
            </div>
          </div>

          {generatedReport && (
            <div className="rounded-2xl border border-[#1769FF]/30 bg-[#F7F9FC] dark:bg-slate-900 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#1769FF] dark:text-[#00B8FF]">{generatedReport.title}</h3>
                <span className="text-xs text-[#64748B]">{generatedReport.generatedAt?.slice(0, 19).replace('T', ' ')}</span>
              </div>
              <p className="text-sm leading-relaxed">{generatedReport.summary}</p>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Key Data Highlights</h4>
                <ul className="space-y-1.5 text-xs sm:text-sm">
                  {generatedReport.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Strategic AI Recommendations</h4>
                <ul className="space-y-1.5 text-xs sm:text-sm">
                  {generatedReport.recommendations.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-[#762BFF] shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: AI DOCUMENT INTELLIGENCE */}
      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Upload PDF / Contract to Vault</h3>
              <FileText className="w-5 h-5 text-[#1769FF]" />
            </div>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 cursor-pointer hover:border-[#1769FF] transition text-center">
              <Upload className="w-7 h-7 text-[#1769FF] mb-2" />
              <span className="text-xs font-semibold">{uploadingDoc ? 'Extracting & Indexing...' : 'Click to Upload PDF or Text Document'}</span>
              <span className="text-[11px] text-[#64748B] mt-1">Automatically parses text & builds AI summary</span>
              <input type="file" accept=".pdf,.txt,.md,.csv" onChange={handleUploadDoc} className="hidden" />
            </label>

            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Indexed Organization Documents</div>
              {(insights?.documents || []).map((doc) => (
                <button
                  key={doc._id}
                  onClick={() => setSelectedDocId(doc._id)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition ${
                    selectedDocId === doc._id
                      ? 'border-[#1769FF] bg-[#1769FF]/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  <div className="font-bold">{doc.title}</div>
                  <div className="text-[#64748B] dark:text-slate-400 mt-0.5 line-clamp-2">{doc.aiSummary}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-4">
            <h3 className="font-bold text-base">Contextual Document Q&A</h3>
            <form onSubmit={handleAskDocument} className="flex gap-2">
              <input
                value={docQuestion}
                onChange={(e) => setDocQuestion(e.target.value)}
                placeholder="Ask a question about the selected PDF..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs sm:text-sm"
              />
              <button type="submit" className="px-4 py-2.5 rounded-xl nexora-gradient-bg text-white text-xs font-semibold">
                Query Document
              </button>
            </form>

            {docAnswer && (
              <div className="rounded-xl bg-[#F7F9FC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm whitespace-pre-line leading-relaxed">
                {docAnswer.answer}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
