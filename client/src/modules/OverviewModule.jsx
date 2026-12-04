import React, { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Wallet,
  TrendingUp,
  Users,
  BriefcaseBusiness,
  Package,
  FileSpreadsheet,
  FileText,
  BrainCircuit,
  Calendar,
  CheckCircle2,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { KpiCard, StatusBadge, formatINR } from '../components/ErpPrimitives';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const PIE_COLORS = ['#1769FF', '#00B8FF', '#762BFF', '#10B981', '#F59E0B', '#EC4899'];

export default function OverviewModule() {
  const [data, setData] = useState(null);
  const [department, setDepartment] = useState('All');
  const [showWidgetsModal, setShowWidgetsModal] = useState(false);
  const [widgets, setWidgets] = useState({
    charts: true,
    transactions: true,
    tasksAndEvents: true,
    auditTrail: true,
  });

  const { organization } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get(`/dashboard?department=${encodeURIComponent(department)}`)
      .then((res) => setData(res.data))
      .catch(() => notify('Failed to load dashboard metrics', 'error'));
  }, [department, organization?._id, notify]);

  const downloadAuthenticatedFile = async (urlPath, filename) => {
    try {
      const res = await api.get(urlPath, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
      notify(`Exported ${filename}`);
    } catch (_) {
      notify('Export failed', 'error');
    }
  };

  if (!data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white dark:bg-[#10172A] animate-pulse border border-slate-200 dark:border-slate-800" />
        ))}
      </div>
    );
  }

  const k = data.kpis;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182235] dark:text-white">
            Executive Command Center
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
            Real-time financial, workforce, supply chain and sales performance for {organization?.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10172A] text-xs font-semibold"
          >
            <option value="All">All Departments</option>
            <option value="Enterprise Sales & CRM">Enterprise Sales & CRM</option>
            <option value="Finance & Compliance">Finance & Compliance</option>
            <option value="Engineering & AI">Engineering & AI</option>
            <option value="Supply Chain & Manufacturing">Supply Chain & Manufacturing</option>
          </select>

          <button
            onClick={() => setShowWidgetsModal((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10172A] text-xs font-semibold"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1769FF]" /> Customize Widgets
          </button>

          <button
            onClick={() => downloadAuthenticatedFile('/analytics/export/pdf', 'NEXORA_Executive_Report.pdf')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10172A] text-xs font-semibold hover:border-[#1769FF]"
          >
            <FileText className="w-3.5 h-3.5 text-[#1769FF]" /> PDF Report
          </button>

          <button
            onClick={() => downloadAuthenticatedFile('/analytics/export/excel', 'NEXORA_Analytics.xlsx')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl nexora-gradient-bg text-white text-xs font-semibold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Export Excel
          </button>
        </div>
      </div>

      {showWidgetsModal && (
        <div className="rounded-2xl border border-[#1769FF]/30 bg-white dark:bg-[#10172A] p-4 flex flex-wrap items-center gap-5 text-xs">
          <span className="font-bold text-[#1769FF]">Visible Dashboard Sections:</span>
          {[
            ['charts', 'Cash Flow & Expense Charts'],
            ['transactions', 'Recent Ledger Transactions'],
            ['tasksAndEvents', 'Pending Tasks & Events'],
            ['auditTrail', 'Security Audit Stream'],
          ].map(([key, label]) => (
            <label key={key} className="inline-flex items-center gap-2 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={widgets[key]}
                onChange={(e) => setWidgets({ ...widgets, [key]: e.target.checked })}
                className="rounded text-[#1769FF]"
              />
              {label}
            </label>
          ))}
        </div>
      )}

      {/* 8 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard icon={TrendingUp} label="Total Revenue" value={formatINR(k.totalRevenue)} subtext={`${k.salesOrdersCount} active sales orders`} accent="blue" />
        <KpiCard icon={Wallet} label="Total Expenses" value={formatINR(k.totalExpenses)} subtext={`${k.purchaseOrdersCount} purchase orders`} accent="amber" />
        <KpiCard icon={TrendingUp} label="Net Operating Profit" value={formatINR(k.netProfit)} subtext={`${k.profitMargin}% net profit margin`} accent="emerald" />
        <KpiCard icon={Package} label="Inventory Valuation" value={formatINR(k.inventoryValuation)} subtext={`${k.lowStockCount} low-stock alerts`} accent="purple" />
        <KpiCard icon={BriefcaseBusiness} label="Total Employees" value={k.totalEmployees} subtext="Active multi-dept workforce" accent="blue" />
        <KpiCard icon={Users} label="Active Customers" value={`${k.activeCustomers} / ${k.totalCustomers}`} subtext="Enterprise & Mid-Market CRM" accent="emerald" />
        <KpiCard icon={FileText} label="Pending Invoices" value={k.pendingInvoicesCount} subtext={`${formatINR(k.pendingInvoiceValue)} receivable`} accent="amber" />
        <KpiCard icon={BrainCircuit} label="Pending PO Approvals" value={k.pendingApprovalsCount} subtext="Requires executive sign-off" accent="purple" />
      </div>

      {/* Interactive Charts */}
      {widgets.charts && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-base text-[#182235] dark:text-white">Cash Flow: Revenue vs Operating Expenses</h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">Monthly ledger totals (INR)</p>
              </div>
              <button
                onClick={() => navigate('/app/ai')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769FF] hover:underline"
              >
                AI Forecast <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts.cashFlowTrend}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1769FF" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#1769FF" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#762BFF" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#762BFF" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.18} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => `${(v / 100000).toFixed(1)}L`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#1769FF" strokeWidth={2.5} fill="url(#revGrad)" />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#762BFF" strokeWidth={2.2} fill="url(#expGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise">
            <h2 className="font-bold text-base text-[#182235] dark:text-white">Cost Center Distribution</h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mb-3">Categorized expenditure breakdown</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.charts.expenseBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {data.charts.expenseBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Recent Transactions & Pending Tasks / Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {widgets.transactions && (
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base">Recent General Ledger Transactions</h2>
              <button onClick={() => navigate('/app/finance')} className="text-xs font-semibold text-[#1769FF] hover:underline">
                Open Ledger
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
              {data.recentTransactions.map((tx) => (
                <div key={tx._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-[#182235] dark:text-white">{tx.description}</div>
                    <div className="text-xs text-[#64748B] dark:text-slate-400">
                      {tx.txCode} · {tx.date} · {tx.department}
                    </div>
                  </div>
                  <div className={`font-bold ${tx.type === 'Income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                    {tx.type === 'Income' ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {widgets.tasksAndEvents && (
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-base">Priority Sprint Tasks</h2>
                <button onClick={() => navigate('/app/projects')} className="text-xs font-semibold text-[#1769FF] hover:underline">
                  Kanban Board
                </button>
              </div>
              <div className="space-y-2.5">
                {data.pendingTasks.map((t) => (
                  <div key={t._id} className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-slate-900/70 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-semibold text-[#182235] dark:text-white">{t.title}</div>
                      <div className="text-[#64748B] dark:text-slate-400 mt-0.5">
                        {t.assignee} · Due {t.dueDate}
                      </div>
                    </div>
                    <StatusBadge value={t.stage} />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise">
              <div className="flex items-center gap-2 font-bold text-base mb-3">
                <Calendar className="w-4 h-4 text-[#762BFF]" /> Upcoming Events & Broadcasts
              </div>
              <div className="space-y-2.5 text-xs">
                {data.upcomingEvents.map((ev) => (
                  <div key={ev._id} className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800">
                    <div className="font-semibold text-[#182235] dark:text-white">{ev.title}</div>
                    <div className="text-[#64748B] dark:text-slate-400 mt-1">{ev.message}</div>
                    {ev.eventDate && <div className="text-[#1769FF] font-semibold mt-1">{ev.eventDate}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Security Audit Log Stream */}
      {widgets.auditTrail && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-base">Immutable Access & Activity Audit Trail</h2>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Data Isolation Active
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {data.recentAuditLogs.slice(0, 4).map((log) => (
              <div key={log._id} className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800">
                <div className="font-mono font-bold text-[#1769FF] dark:text-[#00B8FF] truncate">{log.action}</div>
                <div className="text-[#182235] dark:text-slate-200 mt-1 font-medium">
                  {log.actorName} ({log.actorRole})
                </div>
                <div className="text-[#64748B] dark:text-slate-400 mt-0.5 truncate">{log.details || log.module}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
