import React, { useEffect, useState } from 'react';
import {
  Workflow,
  Factory,
  Megaphone,
  Files,
  Headset,
  MessageSquareShare,
  ChartPie,
  CreditCard,
  Settings,
  ArrowRight,
  Upload,
  Download,
  Send,
  ShieldCheck,
  CheckCircle2,
  Building2,
  UserPlus,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { CrudResourceSection, StatusBadge, KpiCard, formatINR } from '../components/ErpPrimitives';
import api from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

// =========================================================================
// MODULE: PROJECT MANAGEMENT & KANBAN BOARD
// =========================================================================
export function ProjectsModule() {
  const [view, setView] = useState('kanban');
  const [tasks, setTasks] = useState([]);
  const { notify } = useToast();

  const loadTasks = async () => {
    const { data } = await api.get('/tasks');
    setTasks(data.data || []);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const moveStage = async (task, nextStage) => {
    await api.put(`/tasks/${task._id}`, { stage: nextStage });
    notify(`Moved "${task.title}" to ${nextStage}`);
    loadTasks();
  };

  const stages = ['To Do', 'In Progress', 'Review', 'Done'];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Workflow className="w-6 h-6 text-[#1769FF]" /> Project Management & Kanban Sprints
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">Milestones, budgets, interactive Kanban boards & logged engineering hours</p>
        </div>
        <div className="flex gap-2">
          {[['kanban', 'Kanban Task Board'], ['projects', 'Projects & Budgets'], ['tasks_table', 'Task List']].map(([id, lbl]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
                view === id ? 'nexora-gradient-bg text-white' : 'bg-white dark:bg-[#10172A] border border-slate-200 dark:border-slate-800'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {view === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {stages.map((st) => (
            <div key={st} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider">{st}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
                  {tasks.filter((t) => t.stage === st).length}
                </span>
              </div>
              <div className="space-y-2.5">
                {tasks
                  .filter((t) => t.stage === st)
                  .map((t) => {
                    const nextIdx = stages.indexOf(st) + 1;
                    return (
                      <div key={t._id} className="p-3.5 rounded-xl bg-[#F7F9FC] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <StatusBadge value={t.priority} />
                          <span className="text-[11px] text-[#64748B]">{t.loggedHours}/{t.estimatedHours}h</span>
                        </div>
                        <div className="font-bold text-[#182235] dark:text-white">{t.title}</div>
                        <div className="text-[11px] text-[#64748B]">{t.projectName} · {t.assignee}</div>
                        {nextIdx < stages.length && (
                          <button
                            onClick={() => moveStage(t, stages[nextIdx])}
                            className="w-full py-1.5 rounded-lg bg-[#1769FF]/10 text-[#1769FF] dark:text-[#00B8FF] font-semibold inline-flex items-center justify-center gap-1 hover:bg-[#1769FF]/20"
                          >
                            Advance to {stages[nextIdx]} <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'projects' && (
        <CrudResourceSection
          title="Enterprise Projects Portfolio"
          subtitle="Client deliverables, budgets, timelines & completion progress"
          endpoint="/projects"
          defaultValues={{ priority: 'High', status: 'Active', budget: 800000, spent: 200000, progress: 35, startDate: '2026-12-01', deadline: '2027-02-15' }}
          columns={[
            { key: 'projectCode', label: 'Code' },
            { key: 'name', label: 'Project Name' },
            { key: 'clientName', label: 'Client' },
            { key: 'manager', label: 'Lead' },
            { key: 'budget', label: 'Budget', render: (v) => formatINR(v) },
            { key: 'progress', label: 'Progress', render: (v) => <span className="font-bold text-[#1769FF]">{v}%</span> },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'name', label: 'Project Title', required: true },
            { name: 'clientName', label: 'Client / Sponsor', required: true },
            { name: 'manager', label: 'Project Manager', required: true },
            { name: 'startDate', label: 'Start Date (YYYY-MM-DD)', required: true },
            { name: 'deadline', label: 'Deadline (YYYY-MM-DD)', required: true },
            { name: 'budget', label: 'Approved Budget (INR)', type: 'number' },
            { name: 'progress', label: 'Completion (%)', type: 'number' },
            { name: 'status', label: 'Status', type: 'select', options: ['Planning', 'Active', 'On Hold', 'Completed'] },
          ]}
        />
      )}

      {view === 'tasks_table' && (
        <CrudResourceSection
          title="Sprint Tasks & Time Logs"
          subtitle="Create or edit Kanban tasks"
          endpoint="/tasks"
          onDataLoaded={setTasks}
          defaultValues={{ stage: 'To Do', priority: 'High', assignee: 'Devjoyti Ball', estimatedHours: 12, loggedHours: 0, dueDate: '2026-12-20' }}
          columns={[
            { key: 'title', label: 'Task' },
            { key: 'projectName', label: 'Project' },
            { key: 'assignee', label: 'Assignee' },
            { key: 'dueDate', label: 'Due Date' },
            { key: 'priority', label: 'Priority', render: (v) => <StatusBadge value={v} /> },
            { key: 'stage', label: 'Stage', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'title', label: 'Task Title', required: true },
            { name: 'projectName', label: 'Project Name', required: true },
            { name: 'assignee', label: 'Assignee', required: true },
            { name: 'priority', label: 'Priority', type: 'select', options: ['Critical', 'High', 'Medium', 'Low'] },
            { name: 'stage', label: 'Stage', type: 'select', options: ['To Do', 'In Progress', 'Review', 'Done'] },
            { name: 'estimatedHours', label: 'Estimated Hours', type: 'number' },
            { name: 'dueDate', label: 'Due Date (YYYY-MM-DD)' },
          ]}
        />
      )}
    </div>
  );
}

// =========================================================================
// MODULE: MANUFACTURING & MRP
// =========================================================================
export function ManufacturingModule() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Factory className="w-6 h-6 text-[#1769FF]" /> Manufacturing, BOM & Quality Control
        </h1>
        <p className="text-xs text-[#64748B] dark:text-slate-400">Shop-floor work orders, Bill of Materials (BOM), batch production & QA status</p>
      </div>
      <CrudResourceSection
        title="Production Work Orders & BOM Runs"
        subtitle="Assembly line scheduling, batch sizes & quality inspection status"
        endpoint="/manufacturing/work-orders"
        defaultValues={{ projectName: 'Durgapur Assembly Line A1', batchSize: 50, stage: 'In Progress', qualityStatus: 'Pending QC', assignee: 'Rohan Chatterjee', dueDate: '2026-12-18' }}
        columns={[
          { key: 'title', label: 'Work Order' },
          { key: 'projectName', label: 'Production Line' },
          { key: 'batchSize', label: 'Batch Units', render: (v) => <span className="font-bold">{v} units</span> },
          { key: 'assignee', label: 'Supervisor' },
          { key: 'dueDate', label: 'Target Date' },
          { key: 'qualityStatus', label: 'Quality Check', render: (v) => <StatusBadge value={v} /> },
          { key: 'stage', label: 'Run State', render: (v) => <StatusBadge value={v} /> },
        ]}
        fields={[
          { name: 'title', label: 'Work Order Title (e.g. WO-705: Assemble 50x Gateways)', required: true },
          { name: 'projectName', label: 'Assembly Line / Plant', required: true },
          { name: 'batchSize', label: 'Batch Quantity', type: 'number', required: true },
          { name: 'assignee', label: 'Plant Supervisor', required: true },
          { name: 'qualityStatus', label: 'Quality Control Status', type: 'select', options: ['Pending QC', 'Passed QC', 'Rework'] },
          { name: 'stage', label: 'Production Stage', type: 'select', options: ['To Do', 'In Progress', 'Review', 'Done'] },
          { name: 'dueDate', label: 'Completion Date (YYYY-MM-DD)' },
        ]}
      />
    </div>
  );
}

// =========================================================================
// MODULE: MARKETING CAMPAIGNS
// =========================================================================
export function MarketingModule() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Megaphone className="w-6 h-6 text-[#1769FF]" /> Growth Marketing & Campaign Analytics
        </h1>
        <p className="text-xs text-[#64748B] dark:text-slate-400">Omnichannel B2B campaigns, audience segmentation, lead attribution & ROI</p>
      </div>
      <CrudResourceSection
        title="Marketing Campaigns"
        subtitle="Real-time spend, impressions, leads generated & return on investment"
        endpoint="/marketing/campaigns"
        statusOptions={['Active', 'Scheduled', 'Completed', 'Paused']}
        defaultValues={{ channel: 'Email Automation', budget: 80000, spent: 35000, leadsGenerated: 95, conversions: 14, roiPercent: 260, status: 'Active' }}
        columns={[
          { key: 'name', label: 'Campaign Name' },
          { key: 'channel', label: 'Channel' },
          { key: 'segment', label: 'Target Segment' },
          { key: 'budget', label: 'Budget', render: (v) => formatINR(v) },
          { key: 'leadsGenerated', label: 'Leads' },
          { key: 'roiPercent', label: 'ROI', render: (v) => <span className="font-bold text-emerald-600 dark:text-emerald-400">{v}%</span> },
          { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
        ]}
        fields={[
          { name: 'name', label: 'Campaign Name', required: true },
          { name: 'channel', label: 'Channel', type: 'select', options: ['Email Automation', 'LinkedIn B2B', 'Google Search', 'Product Webinar', 'Partner Co-Marketing', 'Social Organic'] },
          { name: 'segment', label: 'Audience Segment', required: true },
          { name: 'budget', label: 'Campaign Budget (INR)', type: 'number', required: true },
          { name: 'leadsGenerated', label: 'Leads Generated', type: 'number' },
          { name: 'roiPercent', label: 'Measured ROI (%)', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Scheduled', 'Active', 'Paused', 'Completed'] },
        ]}
      />
    </div>
  );
}

// =========================================================================
// MODULE: CLOUD DOCUMENT MANAGEMENT
// =========================================================================
export function DocumentsModule() {
  const { notify } = useToast();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', file.name);
    fd.append('category', 'Contracts');
    await api.post('/documents/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    notify(`Uploaded "${file.name}" to NEXORA Cloud Vault`);
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Files className="w-6 h-6 text-[#1769FF]" /> Cloud Document Vault
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">Version-controlled enterprise files, access levels & AI-indexed text summaries</p>
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl nexora-gradient-bg text-white text-xs font-semibold cursor-pointer">
          <Upload className="w-4 h-4" /> Upload File / PDF
          <input type="file" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      <CrudResourceSection
        key={refreshKey}
        title="Organization Document Repository"
        subtitle="Role-scoped storage with full-text search & AI summaries"
        endpoint="/documents"
        defaultValues={{ category: 'Contracts', version: 'v1.0', accessLevel: 'Organization-Wide', fileName: 'Enterprise_Policy.pdf' }}
        columns={[
          {
            key: 'title',
            label: 'Document & AI Summary',
            render: (v, r) => (
              <div className="max-w-md">
                <div className="font-bold text-[#182235] dark:text-white">{v}</div>
                <div className="text-[11px] text-[#64748B] line-clamp-2 mt-0.5">{r.aiSummary || r.extractedText}</div>
              </div>
            ),
          },
          { key: 'category', label: 'Category' },
          { key: 'version', label: 'Version' },
          { key: 'accessLevel', label: 'Access Control' },
          { key: 'uploadedBy', label: 'Owner' },
        ]}
        fields={[
          { name: 'title', label: 'Document Title', required: true },
          { name: 'fileName', label: 'File Name', required: true },
          { name: 'category', label: 'Category', type: 'select', options: ['Contracts', 'Financial', 'HR & Legal', 'SOP & Engineering', 'Invoices'] },
          { name: 'version', label: 'Version (e.g. v1.0)' },
          { name: 'accessLevel', label: 'Access Permission', type: 'select', options: ['Organization-Wide', 'Management Only', 'Confidential'] },
          { name: 'extractedText', label: 'Document Text / Notes (Indexed for AI Q&A)', type: 'textarea' },
        ]}
      />
    </div>
  );
}

// =========================================================================
// MODULE: SUPPORT & SLA HELPDESK
// =========================================================================
export function SupportModule() {
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const { notify } = useToast();

  const submitReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;
    const { data } = await api.post(`/support/tickets/${selectedTicket._id}/reply`, {
      body: replyText,
      status: 'In Progress',
    });
    setSelectedTicket(data.data);
    setReplyText('');
    notify('Posted response to ticket thread');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Headset className="w-6 h-6 text-[#1769FF]" /> Customer Support & SLA Helpdesk
        </h1>
        <p className="text-xs text-[#64748B] dark:text-slate-400">Priority ticket queues, SLA timers & threaded engineering responses</p>
      </div>

      <CrudResourceSection
        title="Helpdesk Ticket Queue"
        subtitle="Click Thread on any ticket to view conversation & respond"
        endpoint="/support/tickets"
        statusOptions={['Open', 'In Progress', 'Resolved', 'Closed']}
        defaultValues={{ category: 'Technical Issue', priority: 'High', status: 'Open', slaHours: 8, assignedTo: 'Devjoyti Ball' }}
        extraRowAction={(row) => (
          <button
            onClick={() => setSelectedTicket(row)}
            className="px-2.5 py-1 rounded-lg bg-[#1769FF]/15 text-[#1769FF] dark:text-[#00B8FF] text-[11px] font-semibold"
          >
            Thread ({row.messages?.length || 0})
          </button>
        )}
        columns={[
          { key: 'ticketNumber', label: 'Ticket #' },
          { key: 'subject', label: 'Subject' },
          { key: 'customerName', label: 'Customer' },
          { key: 'assignedTo', label: 'Assignee' },
          { key: 'slaHours', label: 'SLA Target', render: (v) => `${v}h` },
          { key: 'priority', label: 'Priority', render: (v) => <StatusBadge value={v} /> },
          { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
        ]}
        fields={[
          { name: 'subject', label: 'Ticket Subject', required: true },
          { name: 'customerName', label: 'Customer / Organization', required: true },
          { name: 'category', label: 'Category', type: 'select', options: ['Technical Issue', 'Billing & Invoice', 'Feature Request', 'Onboarding'] },
          { name: 'priority', label: 'Priority', type: 'select', options: ['Critical', 'High', 'Medium', 'Low'] },
          { name: 'assignedTo', label: 'Assigned Engineer' },
          { name: 'slaHours', label: 'SLA Resolution Target (Hours)', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Open', 'In Progress', 'Resolved', 'Closed'] },
        ]}
      />

      {selectedTicket && (
        <div className="rounded-2xl border border-[#1769FF]/40 bg-white dark:bg-[#10172A] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">{selectedTicket.ticketNumber} — {selectedTicket.subject}</h3>
            <button onClick={() => setSelectedTicket(null)} className="text-xs text-slate-400 hover:text-slate-200">Close Thread</button>
          </div>
          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {(selectedTicket.messages || []).map((m, i) => (
              <div key={i} className="p-3 rounded-xl bg-[#F7F9FC] dark:bg-slate-900 text-xs">
                <div className="font-bold text-[#1769FF]">{m.sender}</div>
                <div className="mt-1">{m.body}</div>
              </div>
            ))}
          </div>
          <form onSubmit={submitReply} className="flex gap-2">
            <input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write official support reply..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <button type="submit" className="px-4 py-2 rounded-xl nexora-gradient-bg text-white text-xs font-semibold inline-flex items-center gap-1">
              <Send className="w-3.5 h-3.5" /> Reply
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// MODULE: COMMUNICATION & COLLABORATION
// =========================================================================
export function CommunicationModule() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <MessageSquareShare className="w-6 h-6 text-[#1769FF]" /> Organization Communication & Collaboration
        </h1>
        <p className="text-xs text-[#64748B] dark:text-slate-400">Announcements, meetings, cross-department discussions & system broadcasts</p>
      </div>
      <CrudResourceSection
        title="Announcements, Meetings & Discussions"
        subtitle="Broadcast updates across departments in real time"
        endpoint="/notifications"
        defaultValues={{ kind: 'Announcement', department: 'All Departments', authorName: 'Gaurav Singh' }}
        columns={[
          { key: 'kind', label: 'Type', render: (v) => <StatusBadge value={v === 'Announcement' ? 'Active' : 'Pending'} /> },
          { key: 'title', label: 'Headline' },
          { key: 'message', label: 'Message' },
          { key: 'department', label: 'Audience' },
          { key: 'authorName', label: 'Posted By' },
          { key: 'eventDate', label: 'Schedule' },
        ]}
        fields={[
          { name: 'kind', label: 'Post Type', type: 'select', options: ['Announcement', 'Meeting', 'Discussion', 'Alert'], required: true },
          { name: 'title', label: 'Subject / Headline', required: true },
          { name: 'message', label: 'Detailed Message', type: 'textarea', required: true },
          { name: 'department', label: 'Target Department' },
          { name: 'eventDate', label: 'Meeting Date/Time (Optional)' },
        ]}
      />
    </div>
  );
}

// =========================================================================
// MODULE: BUSINESS ANALYTICS & EXPORTS
// =========================================================================
export function AnalyticsModule() {
  const [bi, setBi] = useState(null);
  const { notify } = useToast();

  useEffect(() => {
    api.get('/analytics/overview').then((r) => setBi(r.data)).catch(() => {});
  }, []);

  const downloadFile = async (path, name) => {
    const res = await api.get(path, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    window.URL.revokeObjectURL(url);
    notify(`Downloaded ${name}`);
  };

  if (!bi) return <div className="p-8 text-xs text-slate-400">Loading cross-module Business Intelligence...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <ChartPie className="w-6 h-6 text-[#1769FF]" /> Enterprise Business Analytics & BI
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">Cross-module revenue, customer LTV segmentation, HR distribution & audit logs</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => downloadFile('/analytics/export/pdf', 'NEXORA_BI_Report.pdf')}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10172A] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#1769FF]" /> Export PDF
          </button>
          <button
            onClick={() => downloadFile('/analytics/export/excel', 'NEXORA_BI_Workbook.xlsx')}
            className="px-4 py-2 rounded-xl nexora-gradient-bg text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel (.xlsx)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Cumulative Revenue" value={formatINR(bi.summary.totalRevenue)} subtext="General Ledger Verified" accent="blue" />
        <KpiCard label="Net Profit" value={formatINR(bi.summary.netProfit)} subtext={`${bi.summary.profitMargin}% Net Margin`} accent="emerald" />
        <KpiCard label="Next Month Forecast" value={formatINR(bi.summary.nextQuarterForecast[0])} subtext="Trend-based projection" accent="purple" />
        <KpiCard label="Inventory Valuation" value={formatINR(bi.summary.inventoryValuation)} subtext={`${bi.summary.lowStockCount} Low-Stock SKUs`} accent="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5">
          <h3 className="font-bold text-base mb-4">Customer Lifetime Value by Segment</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bi.customersBySegment}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis dataKey="segment" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Bar dataKey="ltv" name="Segment LTV (INR)" fill="#1769FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5">
          <h3 className="font-bold text-base mb-4">Workforce Headcount by Department</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bi.employeesByDept} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="department" width={150} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" name="Employees" fill="#762BFF" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// MODULE: SAAS SUBSCRIPTION & RAZORPAY / STRIPE BILLING
// =========================================================================
export function BillingModule() {
  const [billing, setBilling] = useState(null);
  const [gateway, setGateway] = useState('razorpay');
  const [cycle, setCycle] = useState('annual');
  const [processingPlan, setProcessingPlan] = useState('');
  const { notify } = useToast();
  const { refreshProfile } = useAuth();

  const loadBilling = async () => {
    const { data } = await api.get('/subscriptions/current');
    setBilling(data);
  };

  useEffect(() => {
    loadBilling();
  }, []);

  const handleCheckoutUpgrade = async (planKey) => {
    setProcessingPlan(planKey);
    try {
      const { data: orderRes } = await api.post('/subscriptions/checkout', {
        plan: planKey,
        billingCycle: cycle,
        gateway,
      });
      const cs = orderRes.checkoutSession;
      await api.post('/subscriptions/verify', {
        orderId: cs.orderId,
        plan: cs.plan,
        billingCycle: cs.billingCycle,
        gateway: cs.gateway,
        verificationSignature: cs.verificationSignature,
      });
      notify(`Server-verified ${planKey.toUpperCase()} subscription via ${gateway.toUpperCase()}!`);
      await loadBilling();
      await refreshProfile();
    } catch (err) {
      notify(err.response?.data?.message || 'Subscription checkout failed', 'error');
    } finally {
      setProcessingPlan('');
    }
  };

  if (!billing) return <div className="p-8 text-xs text-slate-400">Loading subscription & usage limits...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-[#1769FF]" /> Subscription, Usage Quotas & Billing
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Pay securely by UPI, net-banking, or card — monthly or annual
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select value={gateway} onChange={(e) => setGateway(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold">
            <option value="razorpay">Razorpay (INR / UPI / Cards)</option>
            <option value="stripe">Stripe (Global Cards)</option>
          </select>
          <select value={cycle} onChange={(e) => setCycle(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold">
            <option value="annual">Annual Billing (Save 17%)</option>
            <option value="monthly">Monthly Billing</option>
          </select>
        </div>
      </div>

      {/* Usage Meters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard label="Active Plan Tier" value={billing.organizationPlan.toUpperCase()} subtext={`Status: ${billing.subscription.status}`} accent="blue" />
        <KpiCard label="Team Seats Used" value={`${billing.usage.users} / ${billing.limits.maxUsers}`} subtext="Team seats included in your plan" accent="emerald" />
        <KpiCard label="AI Queries Executed" value={`${billing.usage.aiQueriesThisMonth} / ${billing.limits.aiMonthlyQueries}`} subtext={`Vault Storage: ${billing.usage.storageUsedMB} MB`} accent="purple" />
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {Object.entries(billing.catalog).map(([key, tier]) => {
          const isCurrent = billing.organizationPlan === key;
          const price = cycle === 'annual' ? tier.annualINR : tier.monthlyINR;
          return (
            <div key={key} className={`rounded-2xl p-5 border flex flex-col justify-between ${isCurrent ? 'border-[#1769FF] bg-[#1769FF]/5' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A]'}`}>
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base">{tier.name}</h3>
                  {isCurrent && <StatusBadge value="Active" />}
                </div>
                <div className="mt-3 text-2xl font-extrabold">{formatINR(price)}</div>
                <div className="text-[11px] text-[#64748B]">per {cycle === 'annual' ? 'year' : 'month'}</div>
                <ul className="mt-4 space-y-1.5 text-xs text-[#64748B] dark:text-slate-300">
                  <li>Up to {tier.maxUsers} Organization Users</li>
                  <li>{Math.round(tier.maxStorageMB / 1024)} GB Cloud Vault</li>
                  <li>{tier.aiMonthlyQueries.toLocaleString()} Monthly AI Queries</li>
                </ul>
              </div>
              <button
                disabled={isCurrent || processingPlan === key}
                onClick={() => handleCheckoutUpgrade(key)}
                className={`mt-5 w-full py-2 rounded-xl text-xs font-semibold ${
                  isCurrent ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : 'nexora-gradient-bg text-white'
                }`}
              >
                {isCurrent ? 'Current Active Plan' : processingPlan === key ? 'Verifying Payment...' : `Switch to ${tier.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Billing History */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5">
        <h3 className="font-bold text-base mb-3">Verified Subscription Payment History</h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {(billing.subscription.billingHistory || []).map((b, i) => (
            <div key={i} className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold">{b.invoiceId}</span> · Plan: <span className="uppercase font-semibold">{b.plan}</span> · Order: <span className="font-mono">{b.gatewayOrderId}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold">{formatINR(b.amount)}</span>
                <StatusBadge value={b.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// MODULE: SETTINGS, WORKSPACES & ACCESS ROLES
// =========================================================================
export function SettingsModule() {
  const { organization, createOrganization, refreshProfile } = useAuth();
  const { notify } = useToast();

  const [orgForm, setOrgForm] = useState({
    name: organization?.name || '',
    taxId: organization?.taxId || '',
    address: organization?.address || '',
    customOpenAiKey: organization?.settings?.customOpenAiKey || '',
    customGeminiKey: organization?.settings?.customGeminiKey || '',
  });
  const [members, setMembers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [invite, setInvite] = useState({ fullName: '', email: '', role: 'Department Manager' });
  const [newOrgName, setNewOrgName] = useState('');

  const loadTeam = async () => {
    const { data } = await api.get('/users');
    setMembers(data.data || []);
    setRoles(data.rolesCatalog || []);
  };

  useEffect(() => {
    loadTeam();
  }, [organization?._id]);

  const saveOrgSettings = async (e) => {
    e.preventDefault();
    await api.put('/organizations/current', {
      name: orgForm.name,
      taxId: orgForm.taxId,
      address: orgForm.address,
      settings: {
        ...organization?.settings,
        customOpenAiKey: orgForm.customOpenAiKey,
        customGeminiKey: orgForm.customGeminiKey,
      },
    });
    notify('Saved organization & AI provider settings');
    refreshProfile();
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    await api.post('/users/invite', invite);
    notify(`Invited ${invite.fullName} as ${invite.role}`);
    setInvite({ fullName: '', email: '', role: 'Department Manager' });
    loadTeam();
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    await createOrganization({ name: newOrgName });
    setNewOrgName('');
    notify('Created and switched to your new workspace.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Settings className="w-6 h-6 text-[#1769FF]" /> Organization Settings & Access Control
        </h1>
        <p className="text-xs text-[#64748B] dark:text-slate-400">
          Configure your company profile, team roles and additional workspaces
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Org & AI Keys Config */}
        <form onSubmit={saveOrgSettings} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-4">
          <h3 className="font-bold text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#1769FF]" /> Workspace Profile
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Organization Name</label>
            <input value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">GSTIN / Corporate Tax ID</label>
            <input value={orgForm.taxId} onChange={(e) => setOrgForm({ ...orgForm, taxId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Business Phone</label>
            <input value={orgForm.phone || ''} onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })} placeholder="+91 ..." className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl nexora-gradient-bg text-white text-xs font-semibold">
            Save Workspace Configuration
          </button>
        </form>

        {/* Invite team member & provision new organization */}
        <div className="space-y-6">
          <form onSubmit={handleInvite} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-3.5">
            <h3 className="font-bold text-base flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#762BFF]" /> Invite Team Member with a Role
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required value={invite.fullName} onChange={(e) => setInvite({ ...invite, fullName: e.target.value })} placeholder="Full Name" className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
              <input type="email" required value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} placeholder="Work Email" className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
            </div>
            <select value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
              {roles.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <button type="submit" className="px-4 py-2 rounded-xl nexora-gradient-bg text-white text-xs font-semibold">
              Add Member to Organization
            </button>
          </form>

          <form onSubmit={handleCreateTenant} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6 space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#00B8FF]" /> Add Another Organization Workspace
            </h3>
            <div className="flex gap-2">
              <input required value={newOrgName} onChange={(e) => setNewOrgName(e.target.value)} placeholder="New Subsidiary / Organization Name" className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#10172A] dark:bg-slate-800 text-white text-xs font-semibold">
                Create Workspace
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Active team members */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-6">
        <h3 className="font-bold text-base mb-3">Authorized Organization Members ({members.length})</h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {members.map((m) => (
            <div key={m._id} className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-[#182235] dark:text-white">{m.fullName}</span> · {m.email}
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#1769FF]/10 text-[#1769FF] dark:text-[#00B8FF] font-semibold">
                {m.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
