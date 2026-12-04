import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Trash2, Edit3, X, RefreshCw, Inbox } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../contexts/ToastContext';

export function formatINR(val) {
  const n = Number(val || 0);
  return 'INR ' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export function StatusBadge({ value }) {
  const s = String(value || '');
  const green = ['Active', 'Paid', 'Completed', 'Approved', 'In Stock', 'Won', 'Present', 'Resolved', 'Passed QC', 'Delivered', 'Operational'];
  const amber = ['Pending', 'Pending Approval', 'Partially Paid', 'Low Stock', 'Proposal', 'Negotiation', 'In Progress', 'Probation', 'Review', 'Pending QC', 'Scheduled'];
  const red = ['Overdue', 'Out of Stock', 'Flagged', 'Rejected', 'Lost', 'At Risk', 'Critical', 'High', 'Blocked'];

  let cls = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  if (green.includes(s)) cls = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25';
  else if (amber.includes(s)) cls = 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25';
  else if (red.includes(s)) cls = 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/25';

  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cls}`}>{s}</span>;
}

export function KpiCard({ icon: Icon, label, value, subtext, accent = 'blue' }) {
  const map = {
    blue: 'from-[#1769FF]/15 to-[#00B8FF]/15 text-[#1769FF] dark:text-[#00B8FF]',
    purple: 'from-[#762BFF]/15 to-[#1769FF]/15 text-[#762BFF] dark:text-purple-400',
    emerald: 'from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-400',
    amber: 'from-amber-500/15 to-orange-500/15 text-amber-600 dark:text-amber-400',
  };
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] p-5 shadow-enterprise">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">{label}</div>
          <div className="mt-2 text-2xl font-extrabold text-[#182235] dark:text-white">{value}</div>
          {subtext && <div className="mt-1 text-xs text-[#64748B] dark:text-slate-400">{subtext}</div>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0 ${map[accent] || map.blue}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Reusable Live-Backend CRUD Data Table + Modal Drawer
 */
export function CrudResourceSection({
  title,
  subtitle,
  endpoint,
  columns,
  fields,
  statusOptions = [],
  defaultValues = {},
  extraRowAction,
  onDataLoaded,
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState(defaultValues);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const { notify } = useToast();

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter && statusFilter !== 'All') params.set('status', statusFilter);
      const { data } = await api.get(`${endpoint}?${params.toString()}`);
      setRows(data.data || []);
      if (onDataLoaded) onDataLoaded(data.data || []);
    } catch (err) {
      notify(err.response?.data?.message || `Failed to load ${title}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [endpoint, search, statusFilter, title, notify, onDataLoaded]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const openCreate = () => {
    setEditing(null);
    setFormData(defaultValues);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setFormData(row);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const cleaned = { ...formData };
      fields.forEach((f) => {
        if (f.type === 'number' && cleaned[f.name] !== undefined) {
          cleaned[f.name] = Number(cleaned[f.name]);
        }
      });
      if (editing) {
        await api.put(`${endpoint}/${editing._id}`, cleaned);
        notify(`Updated ${title} record`);
      } else {
        await api.post(endpoint, cleaned);
        notify(`Created new ${title} record`);
      }
      setModalOpen(false);
      fetchRows();
    } catch (err) {
      notify(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`${endpoint}/${id}`);
      notify('Record archived securely');
      setConfirmDeleteId(null);
      fetchRows();
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] shadow-enterprise overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#182235] dark:text-white">{title}</h2>
          {subtitle && <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter records..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-xs focus:outline-none focus:border-[#1769FF]"
            />
          </div>
          {statusOptions.length > 0 && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-xs"
            >
              <option value="All">All Statuses</option>
              {statusOptions.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          )}
          <button
            onClick={fetchRows}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Refresh data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl nexora-gradient-bg text-white text-xs font-semibold shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add Record
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <Inbox className="w-9 h-9 text-slate-400 mx-auto" />
            <div className="text-sm font-semibold text-[#182235] dark:text-white">No records match your current filter</div>
            <p className="text-xs text-[#64748B] dark:text-slate-400">Click &ldquo;Add Record&rdquo; above to create your first entry.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F7F9FC] dark:bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-3">{col.label}</th>
                ))}
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
              {rows.map((row) => (
                <tr key={row._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5 align-middle">
                      {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {extraRowAction && extraRowAction(row, fetchRows)}
                      <button
                        onClick={() => openEdit(row)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#1769FF] text-slate-600 dark:text-slate-300"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(row._id)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-500 text-rose-500"
                        title="Archive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10172A] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-base text-[#182235] dark:text-white">
                {editing ? `Edit ${title}` : `New ${title}`}
              </h3>
              <button onClick={() => setModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              {fields.map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">{f.label}</label>
                  {f.type === 'select' ? (
                    <select
                      value={formData[f.name] ?? ''}
                      onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                      required={f.required}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    >
                      <option value="">Select...</option>
                      {f.options.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  ) : f.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      value={formData[f.name] ?? ''}
                      onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                      required={f.required}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                    />
                  ) : (
                    <input
                      type={f.type || 'text'}
                      value={formData[f.name] ?? ''}
                      onChange={(e) => setFormData({ ...formData, [f.name]: e.target.value })}
                      required={f.required}
                      placeholder={f.placeholder || ''}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                    />
                  )}
                </div>
              ))}
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl nexora-gradient-bg text-white text-xs font-semibold">
                  {editing ? 'Save Changes' : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10172A] p-6 shadow-2xl space-y-4">
            <h4 className="font-bold text-base">Confirm Archive</h4>
            <p className="text-xs text-[#64748B] dark:text-slate-300">
              Are you sure you want to archive this record? Soft-deleted records remain traceable in organization audit logs.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Confirm Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
