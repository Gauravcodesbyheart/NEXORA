import React, { useState } from 'react';
import {
  Users,
  BriefcaseBusiness,
  Wallet,
  Package,
  ChartNoAxesCombined,
  ShoppingCart,
  ArrowRight,
  Download,
  CheckCircle2,
} from 'lucide-react';
import { CrudResourceSection, StatusBadge, formatINR } from '../components/ErpPrimitives';
import api from '../services/api';
import { useToast } from '../contexts/ToastContext';

function TabSwitcher({ tabs, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            active === id
              ? 'nexora-gradient-bg text-white shadow-sm'
              : 'bg-white dark:bg-[#10172A] border border-slate-200 dark:border-slate-800 text-[#64748B] dark:text-slate-300 hover:border-[#1769FF]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// =========================================================================
// MODULE: CRM (Customers & Sales Pipeline Leads)
// =========================================================================
export function CrmModule() {
  const [tab, setTab] = useState('customers');
  const { notify } = useToast();

  const convertLead = async (lead, reload) => {
    try {
      await api.post(`/leads/${lead._id}/convert`);
      notify(`Converted "${lead.company}" into an Active Enterprise Customer!`);
      reload();
    } catch (_) {
      notify('Lead conversion failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Users className="w-6 h-6 text-[#1769FF]" /> Customer Relationship Management (CRM)
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">Enterprise accounts, segmentation, sales pipeline & one-click conversion</p>
        </div>
        <TabSwitcher
          tabs={[
            ['customers', 'Customer Database'],
            ['leads', 'Sales Pipeline & Leads'],
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'customers' ? (
        <CrudResourceSection
          title="Enterprise Customers"
          subtitle="Segmented B2B client directory with Lifetime Value (LTV) & receivable balances"
          endpoint="/customers"
          statusOptions={['Active', 'At Risk', 'Onboarding', 'Churned']}
          defaultValues={{ segment: 'Enterprise', status: 'Active', lifetimeValue: 500000, satisfactionScore: 4.8 }}
          columns={[
            { key: 'customerCode', label: 'Code' },
            {
              key: 'company',
              label: 'Company & Contact',
              render: (v, r) => (
                <div>
                  <div className="font-bold text-[#182235] dark:text-white">{v}</div>
                  <div className="text-xs text-[#64748B]">{r.name} · {r.email}</div>
                </div>
              ),
            },
            { key: 'segment', label: 'Segment' },
            { key: 'city', label: 'City' },
            { key: 'lifetimeValue', label: 'Lifetime Value', render: (v) => <span className="font-semibold">{formatINR(v)}</span> },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'company', label: 'Company Name', required: true },
            { name: 'name', label: 'Primary Contact Person', required: true },
            { name: 'email', label: 'Email', type: 'email', required: true },
            { name: 'phone', label: 'Phone' },
            { name: 'segment', label: 'Segment', type: 'select', options: ['Enterprise', 'Strategic', 'Mid-Market', 'SMB'] },
            { name: 'city', label: 'City' },
            { name: 'lifetimeValue', label: 'Lifetime Value (INR)', type: 'number' },
            { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Onboarding', 'At Risk', 'Churned'] },
          ]}
        />
      ) : (
        <CrudResourceSection
          title="Sales Opportunities & Leads Pipeline"
          subtitle="Track deal probability, follow-up dates, and convert won deals directly into CRM customers"
          endpoint="/leads"
          defaultValues={{ stage: 'Qualified', source: 'Website', estimatedValue: 450000, probability: 60, ownerName: 'Gaurav Singh' }}
          extraRowAction={(row, reload) =>
            row.stage !== 'Won' && (
              <button
                onClick={() => convertLead(row, reload)}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold hover:bg-emerald-500/25 inline-flex items-center gap-1"
                title="Convert Lead to Customer"
              >
                Convert <ArrowRight className="w-3 h-3" />
              </button>
            )
          }
          columns={[
            {
              key: 'title',
              label: 'Opportunity',
              render: (v, r) => (
                <div>
                  <div className="font-bold">{v}</div>
                  <div className="text-xs text-[#64748B]">{r.company} · {r.contactName}</div>
                </div>
              ),
            },
            { key: 'source', label: 'Source' },
            { key: 'estimatedValue', label: 'Est. Value', render: (v) => <span className="font-semibold">{formatINR(v)}</span> },
            { key: 'probability', label: 'Win Prob.', render: (v) => `${v}%` },
            { key: 'nextFollowUp', label: 'Next Follow-Up' },
            { key: 'stage', label: 'Stage', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'title', label: 'Opportunity Title', required: true },
            { name: 'company', label: 'Prospect Company', required: true },
            { name: 'contactName', label: 'Contact Name', required: true },
            { name: 'email', label: 'Contact Email', type: 'email', required: true },
            { name: 'source', label: 'Lead Source', type: 'select', options: ['Website', 'Referral', 'Outbound', 'Partner', 'LinkedIn', 'Event'] },
            { name: 'stage', label: 'Pipeline Stage', type: 'select', options: ['New', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'] },
            { name: 'estimatedValue', label: 'Estimated Value (INR)', type: 'number' },
            { name: 'probability', label: 'Probability (%)', type: 'number' },
            { name: 'nextFollowUp', label: 'Next Follow-Up (YYYY-MM-DD)' },
          ]}
        />
      )}
    </div>
  );
}

// =========================================================================
// MODULE: HRM (Employees, Departments, Attendance, Leaves, Payroll)
// =========================================================================
export function HrmModule() {
  const [tab, setTab] = useState('employees');
  const { notify } = useToast();

  const approveLeave = async (leave, status, reload) => {
    await api.put(`/leaves/${leave._id}`, { status, approvedBy: 'HR Manager' });
    notify(`Leave request marked ${status}`);
    reload();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <BriefcaseBusiness className="w-6 h-6 text-[#1769FF]" /> Human Resource Management (HRM)
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">Workforce directory, departments, shifts, attendance, leave approvals & payroll</p>
        </div>
        <TabSwitcher
          tabs={[
            ['employees', 'Employees'],
            ['departments', 'Departments'],
            ['attendance', 'Attendance'],
            ['leaves', 'Leave Approvals'],
            ['payroll', 'Payroll & Slips'],
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'employees' && (
        <CrudResourceSection
          title="Employee Directory"
          subtitle="Profiles, designations, shifts, onboarding & compensation structure"
          endpoint="/employees"
          statusOptions={['Active', 'On Leave', 'Probation', 'Resigned']}
          defaultValues={{ department: 'Engineering & AI', employmentType: 'Full-Time', shift: 'General (9AM-6PM)', baseSalary: 85000, status: 'Active' }}
          columns={[
            { key: 'employeeCode', label: 'Emp ID' },
            {
              key: 'fullName',
              label: 'Employee',
              render: (v, r) => (
                <div>
                  <div className="font-bold">{v}</div>
                  <div className="text-xs text-[#64748B]">{r.designation} · {r.email}</div>
                </div>
              ),
            },
            { key: 'department', label: 'Department' },
            { key: 'shift', label: 'Shift' },
            { key: 'baseSalary', label: 'Base Salary', render: (v) => formatINR(v) },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'fullName', label: 'Full Name', required: true },
            { name: 'email', label: 'Official Email', type: 'email', required: true },
            { name: 'designation', label: 'Designation', required: true },
            { name: 'department', label: 'Department', required: true },
            { name: 'shift', label: 'Shift', type: 'select', options: ['General (9AM-6PM)', 'Morning (6AM-2PM)', 'Evening (2PM-10PM)', 'Flexible'] },
            { name: 'baseSalary', label: 'Monthly Base Salary (INR)', type: 'number', required: true },
            { name: 'status', label: 'Status', type: 'select', options: ['Active', 'On Leave', 'Probation', 'Resigned'] },
          ]}
        />
      )}

      {tab === 'departments' && (
        <CrudResourceSection
          title="Organization Departments"
          subtitle="Departmental budgets, codes & functional heads"
          endpoint="/departments"
          defaultValues={{ status: 'Active', budget: 1500000, headcount: 8 }}
          columns={[
            { key: 'code', label: 'Code' },
            { key: 'name', label: 'Department Name' },
            { key: 'managerName', label: 'Department Head' },
            { key: 'headcount', label: 'Headcount' },
            { key: 'budget', label: 'Annual Budget', render: (v) => formatINR(v) },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'name', label: 'Department Name', required: true },
            { name: 'code', label: 'Short Code', required: true },
            { name: 'managerName', label: 'Department Head' },
            { name: 'headcount', label: 'Headcount', type: 'number' },
            { name: 'budget', label: 'Annual Budget (INR)', type: 'number' },
          ]}
        />
      )}

      {tab === 'attendance' && (
        <CrudResourceSection
          title="Daily Attendance Log"
          subtitle="Biometric / Cloud check-in & hours worked tracking"
          endpoint="/attendance"
          defaultValues={{ date: '2026-12-03', checkIn: '09:05 AM', checkOut: '06:10 PM', hoursWorked: 8.5, status: 'Present' }}
          columns={[
            { key: 'date', label: 'Date' },
            { key: 'employeeName', label: 'Employee' },
            { key: 'department', label: 'Department' },
            { key: 'checkIn', label: 'Check In' },
            { key: 'checkOut', label: 'Check Out' },
            { key: 'hoursWorked', label: 'Hours' },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'employeeName', label: 'Employee Name', required: true },
            { name: 'department', label: 'Department', required: true },
            { name: 'date', label: 'Date (YYYY-MM-DD)', required: true },
            { name: 'checkIn', label: 'Check-In Time' },
            { name: 'checkOut', label: 'Check-Out Time' },
            { name: 'hoursWorked', label: 'Hours Worked', type: 'number' },
            { name: 'status', label: 'Status', type: 'select', options: ['Present', 'Remote', 'Late', 'Half-Day', 'On Leave', 'Absent'] },
          ]}
        />
      )}

      {tab === 'leaves' && (
        <CrudResourceSection
          title="Leave Applications & Approvals"
          subtitle="Employee leave requests with one-click manager approval"
          endpoint="/leaves"
          defaultValues={{ leaveType: 'Casual Leave', startDate: '2026-12-10', endDate: '2026-12-11', days: 2, status: 'Pending' }}
          extraRowAction={(row, reload) =>
            row.status === 'Pending' && (
              <button
                onClick={() => approveLeave(row, 'Approved', reload)}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3" /> Approve
              </button>
            )
          }
          columns={[
            { key: 'employeeName', label: 'Employee' },
            { key: 'leaveType', label: 'Leave Type' },
            { key: 'startDate', label: 'From' },
            { key: 'endDate', label: 'To' },
            { key: 'days', label: 'Days' },
            { key: 'reason', label: 'Reason' },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'employeeName', label: 'Employee Name', required: true },
            { name: 'department', label: 'Department' },
            { name: 'leaveType', label: 'Leave Type', type: 'select', options: ['Annual Leave', 'Casual Leave', 'Sick Leave', 'Parental Leave'] },
            { name: 'startDate', label: 'Start Date (YYYY-MM-DD)', required: true },
            { name: 'endDate', label: 'End Date (YYYY-MM-DD)', required: true },
            { name: 'days', label: 'Total Days', type: 'number', required: true },
            { name: 'reason', label: 'Reason', required: true },
          ]}
        />
      )}

      {tab === 'payroll' && (
        <CrudResourceSection
          title="Monthly Payroll & Salary Register"
          subtitle="Processed net salary disbursements including allowances, deductions & TDS"
          endpoint="/payroll"
          defaultValues={{ month: '2026-12', baseSalary: 90000, allowances: 20000, deductions: 5000, tax: 9000, netPay: 96000, status: 'Paid' }}
          columns={[
            { key: 'month', label: 'Month' },
            { key: 'employeeName', label: 'Employee' },
            { key: 'department', label: 'Department' },
            { key: 'baseSalary', label: 'Base', render: (v) => formatINR(v) },
            { key: 'allowances', label: 'Allowances', render: (v) => formatINR(v) },
            { key: 'netPay', label: 'Net Disbursement', render: (v) => <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(v)}</span> },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'employeeName', label: 'Employee Name', required: true },
            { name: 'department', label: 'Department', required: true },
            { name: 'month', label: 'Payroll Period (YYYY-MM)', required: true },
            { name: 'baseSalary', label: 'Base Salary (INR)', type: 'number', required: true },
            { name: 'allowances', label: 'Allowances (INR)', type: 'number' },
            { name: 'deductions', label: 'Deductions (INR)', type: 'number' },
            { name: 'netPay', label: 'Net Pay (INR)', type: 'number', required: true },
            { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Processed', 'Paid'] },
          ]}
        />
      )}
    </div>
  );
}

// =========================================================================
// MODULE: FINANCE & ACCOUNTING
// =========================================================================
export function FinanceModule() {
  const [tab, setTab] = useState('transactions');
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Wallet className="w-6 h-6 text-[#1769FF]" /> Finance & Accounting
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">General ledger, operating expenses, chart of accounts & inbound/outbound payments</p>
        </div>
        <TabSwitcher
          tabs={[
            ['transactions', 'General Ledger'],
            ['expenses', 'Expense Management'],
            ['accounts', 'Chart of Accounts'],
            ['payments', 'Payment Tracking'],
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'transactions' && (
        <CrudResourceSection
          title="General Ledger Entries"
          subtitle="Double-entry financial journal across income, expenses & transfers"
          endpoint="/finance/transactions"
          defaultValues={{ type: 'Income', category: 'Enterprise Sales', department: 'Finance & Compliance', amount: 250000 }}
          columns={[
            { key: 'txCode', label: 'Entry #' },
            { key: 'date', label: 'Date' },
            { key: 'type', label: 'Type', render: (v) => <StatusBadge value={v === 'Income' ? 'Approved' : 'Pending'} /> },
            { key: 'category', label: 'Category' },
            { key: 'description', label: 'Description' },
            {
              key: 'amount',
              label: 'Amount',
              render: (v, r) => (
                <span className={`font-bold ${r.type === 'Income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                  {r.type === 'Income' ? '+' : '-'}{formatINR(v)}
                </span>
              ),
            },
          ]}
          fields={[
            { name: 'type', label: 'Entry Type', type: 'select', options: ['Income', 'Expense', 'Transfer', 'Journal'], required: true },
            { name: 'category', label: 'Category', required: true },
            { name: 'description', label: 'Description', required: true },
            { name: 'department', label: 'Department' },
            { name: 'amount', label: 'Amount (INR)', type: 'number', required: true },
            { name: 'date', label: 'Date (YYYY-MM-DD)' },
          ]}
        />
      )}

      {tab === 'expenses' && (
        <CrudResourceSection
          title="Corporate Expense Voucher Register"
          subtitle="Automatically posts approved expense entries into the General Ledger"
          endpoint="/finance/expenses"
          statusOptions={['Paid', 'Approved', 'Pending', 'Flagged']}
          defaultValues={{ category: 'Cloud & Infrastructure', department: 'Engineering & AI', status: 'Paid', amount: 45000 }}
          columns={[
            { key: 'expenseCode', label: 'Code' },
            { key: 'title', label: 'Expense Title' },
            { key: 'category', label: 'Category' },
            { key: 'vendor', label: 'Vendor' },
            { key: 'expenseDate', label: 'Date' },
            { key: 'amount', label: 'Amount', render: (v) => <span className="font-bold">{formatINR(v)}</span> },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'title', label: 'Expense Description', required: true },
            { name: 'category', label: 'Cost Category', type: 'select', options: ['Cloud & Infrastructure', 'Payroll & Benefits', 'Marketing & Ads', 'Office & Utilities', 'R&D Hardware', 'Travel & Client', 'Legal & Tax'] },
            { name: 'vendor', label: 'Vendor Name', required: true },
            { name: 'department', label: 'Department', required: true },
            { name: 'amount', label: 'Amount (INR)', type: 'number', required: true },
            { name: 'status', label: 'Status', type: 'select', options: ['Paid', 'Approved', 'Pending', 'Flagged'] },
          ]}
        />
      )}

      {tab === 'accounts' && (
        <CrudResourceSection
          title="Chart of Accounts & Balance Sheet Heads"
          subtitle="Assets, Liabilities, Equity, Revenue & Expense ledgers"
          endpoint="/finance/accounts"
          defaultValues={{ type: 'Asset', balance: 500000, annualBudget: 1000000 }}
          columns={[
            { key: 'accountCode', label: 'GL Code' },
            { key: 'name', label: 'Account Title' },
            { key: 'type', label: 'Classification' },
            { key: 'balance', label: 'Current Balance', render: (v) => <span className="font-bold">{formatINR(v)}</span> },
            { key: 'annualBudget', label: 'Annual Budget', render: (v) => (v ? formatINR(v) : '—') },
          ]}
          fields={[
            { name: 'accountCode', label: 'Account Code', required: true },
            { name: 'name', label: 'Account Name', required: true },
            { name: 'type', label: 'Account Type', type: 'select', options: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'], required: true },
            { name: 'balance', label: 'Current Balance (INR)', type: 'number', required: true },
            { name: 'annualBudget', label: 'Annual Budget (INR)', type: 'number' },
          ]}
        />
      )}

      {tab === 'payments' && (
        <CrudResourceSection
          title="Inbound & Outbound Payment Settlements"
          subtitle="Reconciled bank NEFT/RTGS, UPI/Razorpay, and Stripe settlements"
          endpoint="/finance/payments"
          defaultValues={{ direction: 'Inbound', method: 'Bank NEFT/RTGS', status: 'Completed', amount: 250000 }}
          columns={[
            { key: 'paymentReference', label: 'Ref #' },
            { key: 'direction', label: 'Direction' },
            { key: 'partyName', label: 'Counterparty' },
            { key: 'relatedDocument', label: 'Invoice / PO' },
            { key: 'method', label: 'Payment Rail' },
            { key: 'amount', label: 'Amount', render: (v) => <span className="font-bold">{formatINR(v)}</span> },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'direction', label: 'Direction', type: 'select', options: ['Inbound', 'Outbound'], required: true },
            { name: 'partyName', label: 'Customer / Vendor Name', required: true },
            { name: 'relatedDocument', label: 'Related Invoice or PO #' },
            { name: 'method', label: 'Method', type: 'select', options: ['Bank NEFT/RTGS', 'UPI / Razorpay', 'Stripe Card', 'Corporate Cheque'] },
            { name: 'amount', label: 'Amount (INR)', type: 'number', required: true },
            { name: 'status', label: 'Status', type: 'select', options: ['Completed', 'Processing', 'Failed'] },
          ]}
        />
      )}
    </div>
  );
}

// =========================================================================
// MODULE: INVENTORY & WAREHOUSE
// =========================================================================
export function InventoryModule() {
  const [tab, setTab] = useState('products');
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Package className="w-6 h-6 text-[#1769FF]" /> Inventory & Multi-Warehouse Control
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">SKUs, QR/barcodes, stock transfers, safety reorder alerts & valuation</p>
        </div>
        <TabSwitcher
          tabs={[
            ['products', 'Products & SKUs'],
            ['warehouses', 'Warehouses'],
            ['movements', 'Stock Movements'],
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'products' && (
        <CrudResourceSection
          title="Master SKU & Stock Catalog"
          subtitle="Automatic Low-Stock & Out-of-Stock threshold detection"
          endpoint="/inventory/products"
          statusOptions={['In Stock', 'Low Stock', 'Out of Stock']}
          defaultValues={{ category: 'Industrial IoT Gateways', unitPrice: 35000, costPrice: 22000, currentStock: 50, reorderLevel: 15, warehouse: 'Central Hub - Durgapur' }}
          columns={[
            { key: 'sku', label: 'SKU / Barcode', render: (v, r) => <div><div className="font-mono font-bold">{v}</div><div className="text-[10px] text-[#64748B]">{r.barcode}</div></div> },
            { key: 'name', label: 'Product Name' },
            { key: 'warehouse', label: 'Warehouse' },
            { key: 'unitPrice', label: 'Unit Price', render: (v) => formatINR(v) },
            { key: 'currentStock', label: 'On-Hand Stock', render: (v, r) => <span className="font-bold">{v} <span className="text-[11px] font-normal text-[#64748B]">(Min {r.reorderLevel})</span></span> },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'name', label: 'Product Name', required: true },
            { name: 'sku', label: 'SKU Code (Optional auto-gen)' },
            { name: 'category', label: 'Category', required: true },
            { name: 'warehouse', label: 'Warehouse Hub', required: true },
            { name: 'unitPrice', label: 'Selling Price (INR)', type: 'number', required: true },
            { name: 'costPrice', label: 'Unit Cost (INR)', type: 'number', required: true },
            { name: 'currentStock', label: 'Current Stock Qty', type: 'number', required: true },
            { name: 'reorderLevel', label: 'Reorder Alert Threshold', type: 'number', required: true },
          ]}
        />
      )}

      {tab === 'warehouses' && (
        <CrudResourceSection
          title="Multi-Location Fulfillment Warehouses"
          subtitle="Capacity utilization and hub managers"
          endpoint="/inventory/warehouses"
          defaultValues={{ capacityUnits: 10000, usedUnits: 4500, status: 'Operational' }}
          columns={[
            { key: 'code', label: 'Hub Code' },
            { key: 'name', label: 'Warehouse Name' },
            { key: 'location', label: 'Location' },
            { key: 'manager', label: 'Hub Manager' },
            { key: 'usedUnits', label: 'Utilization', render: (v, r) => `${v} / ${r.capacityUnits} units` },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'name', label: 'Warehouse Name', required: true },
            { name: 'code', label: 'Hub Code', required: true },
            { name: 'location', label: 'City / Industrial Area', required: true },
            { name: 'manager', label: 'Manager Name' },
            { name: 'capacityUnits', label: 'Total Capacity', type: 'number' },
            { name: 'usedUnits', label: 'Used Capacity', type: 'number' },
          ]}
        />
      )}

      {tab === 'movements' && (
        <CrudResourceSection
          title="Stock Transfers & Adjustments"
          subtitle="Automatically updates on-hand SKU stock upon Stock In / Out"
          endpoint="/inventory/movements"
          defaultValues={{ movementType: 'Stock In', quantity: 25, toWarehouse: 'Central Hub - Durgapur' }}
          columns={[
            { key: 'sku', label: 'SKU' },
            { key: 'productName', label: 'Product' },
            { key: 'movementType', label: 'Type' },
            { key: 'quantity', label: 'Qty', render: (v) => <span className="font-bold">{v}</span> },
            { key: 'fromWarehouse', label: 'From' },
            { key: 'toWarehouse', label: 'To' },
            { key: 'reference', label: 'Ref #' },
          ]}
          fields={[
            { name: 'sku', label: 'Product SKU (e.g. NXR-RFID-210)', required: true },
            { name: 'productName', label: 'Product Name', required: true },
            { name: 'movementType', label: 'Movement Type', type: 'select', options: ['Stock In', 'Stock Out', 'Transfer', 'Adjustment'], required: true },
            { name: 'quantity', label: 'Quantity', type: 'number', required: true },
            { name: 'fromWarehouse', label: 'Source Warehouse' },
            { name: 'toWarehouse', label: 'Destination Warehouse' },
            { name: 'reference', label: 'PO / SO Reference' },
          ]}
        />
      )}
    </div>
  );
}

// =========================================================================
// MODULE: SALES & AUTOMATED PDF TAX INVOICES
// =========================================================================
export function SalesModule() {
  const [tab, setTab] = useState('invoices');
  const { notify } = useToast();

  const downloadInvoicePdf = async (inv) => {
    try {
      const res = await api.get(`/sales/invoices/${inv._id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${inv.invoiceNumber}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      notify(`Downloaded ${inv.invoiceNumber}.pdf`);
    } catch (_) {
      notify('PDF generation failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <ChartNoAxesCombined className="w-6 h-6 text-[#1769FF]" /> Sales Management & Tax Invoicing
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">Quotations, sales orders, rep commissions & downloadable PDF GST invoices</p>
        </div>
        <TabSwitcher
          tabs={[
            ['invoices', 'Customer Tax Invoices'],
            ['orders', 'Sales Orders & Quotations'],
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'invoices' ? (
        <CrudResourceSection
          title="Customer Tax Invoices"
          subtitle="Click PDF to generate an instant server-rendered GST tax invoice"
          endpoint="/sales/invoices"
          statusOptions={['Paid', 'Partially Paid', 'Pending', 'Overdue']}
          defaultValues={{ subtotal: 250000, taxAmount: 45000, totalAmount: 295000, paidAmount: 0, status: 'Pending' }}
          extraRowAction={(row) => (
            <button
              onClick={() => downloadInvoicePdf(row)}
              className="px-2.5 py-1 rounded-lg bg-[#1769FF]/15 text-[#1769FF] dark:text-[#00B8FF] text-[11px] font-semibold inline-flex items-center gap-1"
              title="Download PDF Invoice"
            >
              <Download className="w-3 h-3" /> PDF
            </button>
          )}
          columns={[
            { key: 'invoiceNumber', label: 'Invoice #' },
            { key: 'customerName', label: 'Customer' },
            { key: 'issueDate', label: 'Issued' },
            { key: 'dueDate', label: 'Due Date' },
            { key: 'totalAmount', label: 'Total (Incl. GST)', render: (v) => <span className="font-bold">{formatINR(v)}</span> },
            { key: 'paidAmount', label: 'Paid', render: (v) => formatINR(v) },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'customerName', label: 'Customer / Company Name', required: true },
            { name: 'customerEmail', label: 'Billing Email', type: 'email' },
            { name: 'subtotal', label: 'Taxable Subtotal (INR)', type: 'number', required: true },
            { name: 'taxAmount', label: 'GST Tax Amount (INR)', type: 'number', required: true },
            { name: 'totalAmount', label: 'Grand Total (INR)', type: 'number', required: true },
            { name: 'paidAmount', label: 'Amount Paid (INR)', type: 'number' },
            { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Partially Paid', 'Paid', 'Overdue'] },
          ]}
        />
      ) : (
        <CrudResourceSection
          title="Sales Orders & Quotations"
          subtitle="Track B2B quotations, confirmed orders, returns & sales commissions"
          endpoint="/sales/orders"
          defaultValues={{ orderType: 'Sales Order', subtotal: 400000, taxAmount: 72000, totalAmount: 472000, salesRep: 'Gaurav Singh', status: 'Confirmed' }}
          columns={[
            { key: 'orderNumber', label: 'Order #' },
            { key: 'orderType', label: 'Type' },
            { key: 'customerName', label: 'Customer' },
            { key: 'salesRep', label: 'Sales Rep' },
            { key: 'totalAmount', label: 'Total Value', render: (v) => <span className="font-bold">{formatINR(v)}</span> },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'orderType', label: 'Document Type', type: 'select', options: ['Sales Order', 'Quotation', 'Sales Return'], required: true },
            { name: 'customerName', label: 'Customer Name', required: true },
            { name: 'salesRep', label: 'Sales Representative' },
            { name: 'subtotal', label: 'Subtotal (INR)', type: 'number', required: true },
            { name: 'taxAmount', label: 'GST Amount (INR)', type: 'number' },
            { name: 'totalAmount', label: 'Total Amount (INR)', type: 'number', required: true },
            { name: 'status', label: 'Status', type: 'select', options: ['Draft', 'Sent', 'Confirmed', 'Dispatched', 'Delivered', 'Invoiced'] },
          ]}
        />
      )}
    </div>
  );
}

// =========================================================================
// MODULE: PROCUREMENT
// =========================================================================
export function ProcurementModule() {
  const [tab, setTab] = useState('pos');
  const { notify } = useToast();

  const approvePo = async (po, reload) => {
    await api.put(`/procurement/purchase-orders/${po._id}`, { status: 'Approved', approvedBy: 'Executive Admin' });
    notify(`Approved ${po.poNumber}`);
    reload();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-[#1769FF]" /> Procurement & Vendor Operations
          </h1>
          <p className="text-xs text-[#64748B] dark:text-slate-400">Purchase orders, approval workflows, goods receipts & approved vendor list</p>
        </div>
        <TabSwitcher
          tabs={[
            ['pos', 'Purchase Orders'],
            ['suppliers', 'Approved Suppliers'],
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'pos' ? (
        <CrudResourceSection
          title="Purchase Orders & Requisitions"
          subtitle="Multi-stage procurement approval & goods receipt tracking"
          endpoint="/procurement/purchase-orders"
          statusOptions={['Pending Approval', 'Approved', 'Ordered', 'Goods Received', 'Paid']}
          defaultValues={{ subtotal: 300000, taxAmount: 54000, totalAmount: 354000, status: 'Pending Approval', expectedDelivery: '2026-12-20' }}
          extraRowAction={(row, reload) =>
            row.status === 'Pending Approval' && (
              <button
                onClick={() => approvePo(row, reload)}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold"
              >
                Approve PO
              </button>
            )
          }
          columns={[
            { key: 'poNumber', label: 'PO #' },
            { key: 'supplierName', label: 'Vendor' },
            { key: 'expectedDelivery', label: 'ETA' },
            { key: 'totalAmount', label: 'Total Value', render: (v) => <span className="font-bold">{formatINR(v)}</span> },
            { key: 'approvedBy', label: 'Approved By' },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'supplierName', label: 'Supplier Name', required: true },
            { name: 'expectedDelivery', label: 'Expected Delivery (YYYY-MM-DD)' },
            { name: 'subtotal', label: 'Subtotal (INR)', type: 'number', required: true },
            { name: 'taxAmount', label: 'Tax Amount (INR)', type: 'number' },
            { name: 'totalAmount', label: 'Grand Total (INR)', type: 'number', required: true },
            { name: 'status', label: 'Status', type: 'select', options: ['Requisition', 'Pending Approval', 'Approved', 'Ordered', 'Goods Received', 'Paid'] },
          ]}
        />
      ) : (
        <CrudResourceSection
          title="Supplier & Vendor Directory"
          subtitle="Vendor quality ratings, payment terms & outstanding payables"
          endpoint="/procurement/suppliers"
          defaultValues={{ paymentTerms: 'Net 30', rating: 4.7, status: 'Approved', totalPayable: 0 }}
          columns={[
            { key: 'supplierCode', label: 'Code' },
            { key: 'name', label: 'Vendor Name' },
            { key: 'contactPerson', label: 'Contact' },
            { key: 'city', label: 'City' },
            { key: 'paymentTerms', label: 'Terms' },
            { key: 'totalPayable', label: 'Payable', render: (v) => formatINR(v) },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
          ]}
          fields={[
            { name: 'name', label: 'Vendor Company Name', required: true },
            { name: 'contactPerson', label: 'Contact Person', required: true },
            { name: 'email', label: 'Vendor Email', type: 'email', required: true },
            { name: 'city', label: 'City' },
            { name: 'paymentTerms', label: 'Payment Terms', type: 'select', options: ['Net 15', 'Net 30', 'Net 45', 'Advance'] },
            { name: 'totalPayable', label: 'Current Payable (INR)', type: 'number' },
          ]}
        />
      )}
    </div>
  );
}
