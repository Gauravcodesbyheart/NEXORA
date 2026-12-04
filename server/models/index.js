const mongoose = require('mongoose');
const { Schema } = mongoose;

const tenantField = {
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  isDeleted: { type: Boolean, default: false, index: true },
};

// 1. Organizations
const OrganizationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    industry: { type: String, default: 'Technology & Enterprise Services' },
    currency: { type: String, default: 'INR' },
    timezone: { type: String, default: 'Asia/Calcutta' },
    taxId: { type: String, default: '29AABCN2026Q1Z5' },
    address: { type: String, default: 'Bengal IT Park, Durgapur, West Bengal, India' },
    phone: { type: String, default: '+91 98320 44100' },
    email: { type: String, default: 'ops@nexora-demo.in' },
    website: { type: String, default: 'https://nexora-os.cloud' },
    plan: {
      type: String,
      enum: ['free', 'starter', 'professional', 'enterprise'],
      default: 'professional',
    },
    limits: {
      maxUsers: { type: Number, default: 100 },
      maxStorageMB: { type: Number, default: 10240 },
      aiMonthlyQueries: { type: Number, default: 10000 },
    },
    settings: {
      aiProvider: { type: String, default: 'hybrid' },
      customOpenAiKey: { type: String, default: '' },
      customGeminiKey: { type: String, default: '' },
      fiscalYearStart: { type: String, default: 'April' },
      enableAuditLogs: { type: Boolean, default: true },
      twoFactorRequired: { type: Boolean, default: false },
    },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// 2. Permissions
const PermissionSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    module: { type: String, required: true, index: true },
    action: { type: String, enum: ['read', 'create', 'update', 'delete', 'approve', 'export', 'manage'], required: true },
    description: { type: String },
  },
  { timestamps: true }
);

// 3. Roles
const RoleSchema = new Schema(
  {
    ...tenantField,
    name: {
      type: String,
      required: true,
      enum: [
        'Super Admin',
        'Organization Owner',
        'Organization Admin',
        'Department Manager',
        'HR Manager',
        'Accountant',
        'Sales Manager',
        'Inventory Manager',
        'Employee',
        'Customer / External User',
      ],
    },
    permissions: [{ type: String }], // e.g., ['*'] or ['crm:read', 'crm:create', ...]
    description: { type: String },
    isSystemRole: { type: Boolean, default: true },
  },
  { timestamps: true }
);
RoleSchema.index({ organizationId: 1, name: 1 }, { unique: true });

// 4. Users
const UserSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: '' },
    jobTitle: { type: String, default: 'Executive' },
    activeOrganizationId: { type: Schema.Types.ObjectId, ref: 'Organization', index: true },
    memberships: [
      {
        organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
        role: { type: String, default: 'Organization Owner' },
        permissions: [{ type: String }],
        joinedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ['active', 'invited', 'suspended'], default: 'active' },
      },
    ],
    refreshTokens: [
      {
        token: String,
        createdAt: { type: Date, default: Date.now },
        userAgent: String,
      },
    ],
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
    preferences: {
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      emailNotifications: { type: Boolean, default: true },
      compactSidebar: { type: Boolean, default: false },
    },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// 5. Departments
const DepartmentSchema = new Schema(
  {
    ...tenantField,
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true },
    managerName: { type: String, default: '' },
    budget: { type: Number, default: 0 },
    headcount: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

// 6. Employees (HRM)
const EmployeeSchema = new Schema(
  {
    ...tenantField,
    employeeCode: { type: String, required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, default: '' },
    department: { type: String, required: true, index: true },
    designation: { type: String, required: true },
    employmentType: { type: String, enum: ['Full-Time', 'Contract', 'Intern', 'Remote'], default: 'Full-Time' },
    shift: { type: String, enum: ['General (9AM-6PM)', 'Morning (6AM-2PM)', 'Evening (2PM-10PM)', 'Flexible'], default: 'General (9AM-6PM)' },
    joiningDate: { type: Date, default: Date.now },
    baseSalary: { type: Number, required: true, default: 65000 },
    hra: { type: Number, default: 15000 },
    allowances: { type: Number, default: 8000 },
    deductions: { type: Number, default: 4500 },
    performanceScore: { type: Number, min: 0, max: 5, default: 4.4 },
    onboardingStatus: { type: String, enum: ['Completed', 'In Progress', 'Offboarding', 'Archived'], default: 'Completed' },
    status: { type: String, enum: ['Active', 'On Leave', 'Probation', 'Resigned'], default: 'Active', index: true },
    skills: [{ type: String }],
  },
  { timestamps: true }
);

// 7. Attendance
const AttendanceSchema = new Schema(
  {
    ...tenantField,
    employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', index: true },
    employeeName: { type: String, required: true },
    department: { type: String, default: 'Engineering' },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    checkIn: { type: String, default: '09:05 AM' },
    checkOut: { type: String, default: '06:15 PM' },
    hoursWorked: { type: Number, default: 8.5 },
    status: { type: String, enum: ['Present', 'Late', 'Half-Day', 'Absent', 'On Leave', 'Remote'], default: 'Present' },
  },
  { timestamps: true }
);

// 8. LeaveRequests
const LeaveRequestSchema = new Schema(
  {
    ...tenantField,
    employeeId: { type: Schema.Types.ObjectId, ref: 'Employee' },
    employeeName: { type: String, required: true },
    department: { type: String, default: 'Engineering' },
    leaveType: { type: String, enum: ['Annual Leave', 'Sick Leave', 'Casual Leave', 'Parental Leave', 'Unpaid Leave'], default: 'Casual Leave' },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    days: { type: Number, required: true, default: 2 },
    reason: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending', index: true },
    approvedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

// 9. Payroll (plus Recruitment candidates inside HRM metadata)
const PayrollSchema = new Schema(
  {
    ...tenantField,
    employeeId: { type: Schema.Types.ObjectId, ref: 'Employee' },
    employeeName: { type: String, required: true },
    employeeCode: { type: String, default: '' },
    department: { type: String, default: '' },
    month: { type: String, required: true, index: true }, // e.g., '2026-11'
    baseSalary: { type: Number, required: true },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    netPay: { type: Number, required: true },
    status: { type: String, enum: ['Draft', 'Processed', 'Paid'], default: 'Paid' },
    paidDate: { type: Date },
  },
  { timestamps: true }
);

// 10. Customers (CRM)
const CustomerSchema = new Schema(
  {
    ...tenantField,
    customerCode: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, default: '' },
    segment: { type: String, enum: ['Enterprise', 'Mid-Market', 'SMB', 'Strategic'], default: 'Enterprise', index: true },
    industry: { type: String, default: 'Technology' },
    city: { type: String, default: 'Bengaluru' },
    lifetimeValue: { type: Number, default: 0 },
    outstandingBalance: { type: Number, default: 0 },
    satisfactionScore: { type: Number, default: 4.7 },
    status: { type: String, enum: ['Active', 'At Risk', 'Churned', 'Onboarding'], default: 'Active' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

// 11. Leads (CRM Sales Pipeline)
const LeadSchema = new Schema(
  {
    ...tenantField,
    title: { type: String, required: true, trim: true },
    contactName: { type: String, required: true },
    company: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    source: { type: String, enum: ['Website', 'Referral', 'Outbound', 'Partner', 'LinkedIn', 'Event'], default: 'Website' },
    stage: {
      type: String,
      enum: ['New', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'],
      default: 'New',
      index: true,
    },
    estimatedValue: { type: Number, default: 150000 },
    probability: { type: Number, default: 50 },
    ownerName: { type: String, default: 'Gaurav Singh' },
    nextFollowUp: { type: String, default: '2026-12-10' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

// 12. Categories
const CategorySchema = new Schema(
  {
    ...tenantField,
    name: { type: String, required: true },
    code: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

// 13. Warehouses
const WarehouseSchema = new Schema(
  {
    ...tenantField,
    name: { type: String, required: true },
    code: { type: String, required: true },
    location: { type: String, required: true },
    manager: { type: String, default: '' },
    capacityUnits: { type: Number, default: 10000 },
    usedUnits: { type: Number, default: 4200 },
    status: { type: String, enum: ['Operational', 'Maintenance'], default: 'Operational' },
  },
  { timestamps: true }
);

// 14. Products
const ProductSchema = new Schema(
  {
    ...tenantField,
    sku: { type: String, required: true, index: true },
    barcode: { type: String, default: '' },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    unitPrice: { type: Number, required: true },
    costPrice: { type: Number, required: true },
    taxRate: { type: Number, default: 18 },
    currentStock: { type: Number, required: true, default: 0 },
    reorderLevel: { type: Number, default: 20 },
    warehouse: { type: String, default: 'Central Hub - Kolkata' },
    batchNumber: { type: String, default: 'BATCH-2026-Q4' },
    expiryDate: { type: String, default: '' },
    supplierName: { type: String, default: '' },
    unit: { type: String, default: 'Units' },
    status: { type: String, enum: ['In Stock', 'Low Stock', 'Out of Stock'], default: 'In Stock', index: true },
  },
  { timestamps: true }
);

// 15. Inventory (Stock Movements / Transfers / Adjustments)
const InventoryMovementSchema = new Schema(
  {
    ...tenantField,
    productId: { type: Schema.Types.ObjectId, ref: 'Product' },
    sku: { type: String, required: true },
    productName: { type: String, required: true },
    movementType: { type: String, enum: ['Stock In', 'Stock Out', 'Transfer', 'Adjustment'], required: true },
    quantity: { type: Number, required: true },
    fromWarehouse: { type: String, default: '' },
    toWarehouse: { type: String, default: '' },
    reference: { type: String, default: '' },
    performedBy: { type: String, default: 'Inventory Manager' },
  },
  { timestamps: true }
);

// 16. Suppliers
const SupplierSchema = new Schema(
  {
    ...tenantField,
    supplierCode: { type: String, required: true },
    name: { type: String, required: true },
    contactPerson: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    category: { type: String, default: 'Hardware & Components' },
    city: { type: String, default: 'Mumbai' },
    rating: { type: Number, default: 4.6 },
    paymentTerms: { type: String, default: 'Net 30' },
    totalPayable: { type: Number, default: 0 },
    status: { type: String, enum: ['Approved', 'Under Review', 'Blocked'], default: 'Approved' },
  },
  { timestamps: true }
);

// 17. PurchaseOrders (Procurement)
const PurchaseOrderSchema = new Schema(
  {
    ...tenantField,
    poNumber: { type: String, required: true, index: true },
    supplierName: { type: String, required: true },
    items: [
      {
        sku: String,
        name: String,
        quantity: Number,
        unitCost: Number,
        total: Number,
      },
    ],
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Requisition', 'Pending Approval', 'Approved', 'Ordered', 'Goods Received', 'Paid', 'Cancelled'],
      default: 'Pending Approval',
      index: true,
    },
    expectedDelivery: { type: String, default: '2026-12-18' },
    approvedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

// 18. SalesOrders (Sales Management - Quotations & Orders)
const SalesOrderSchema = new Schema(
  {
    ...tenantField,
    orderNumber: { type: String, required: true, index: true },
    orderType: { type: String, enum: ['Quotation', 'Sales Order', 'Sales Return'], default: 'Sales Order' },
    customerName: { type: String, required: true },
    customerEmail: { type: String, default: '' },
    items: [
      {
        sku: String,
        name: String,
        quantity: Number,
        unitPrice: Number,
        discount: { type: Number, default: 0 },
        total: Number,
      },
    ],
    subtotal: { type: Number, required: true },
    discountTotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    salesRep: { type: String, default: 'Gaurav Singh' },
    commission: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Draft', 'Sent', 'Confirmed', 'Dispatched', 'Delivered', 'Invoiced', 'Returned'],
      default: 'Confirmed',
      index: true,
    },
  },
  { timestamps: true }
);

// 19. Invoices
const InvoiceSchema = new Schema(
  {
    ...tenantField,
    invoiceNumber: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, default: '' },
    issueDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    items: [
      {
        description: String,
        quantity: Number,
        unitPrice: Number,
        taxRate: { type: Number, default: 18 },
        amount: Number,
      },
    ],
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    status: { type: String, enum: ['Draft', 'Pending', 'Partially Paid', 'Paid', 'Overdue'], default: 'Pending', index: true },
  },
  { timestamps: true }
);

// 20. Payments
const PaymentSchema = new Schema(
  {
    ...tenantField,
    paymentReference: { type: String, required: true },
    direction: { type: String, enum: ['Inbound', 'Outbound'], default: 'Inbound' },
    partyName: { type: String, required: true },
    relatedDocument: { type: String, default: '' }, // INV-... or PO-...
    amount: { type: Number, required: true },
    method: { type: String, enum: ['UPI / Razorpay', 'Bank NEFT/RTGS', 'Stripe Card', 'Corporate Cheque'], default: 'Bank NEFT/RTGS' },
    paymentDate: { type: String, required: true },
    status: { type: String, enum: ['Completed', 'Processing', 'Failed'], default: 'Completed' },
  },
  { timestamps: true }
);

// 21. Expenses
const ExpenseSchema = new Schema(
  {
    ...tenantField,
    expenseCode: { type: String, required: true },
    title: { type: String, required: true },
    category: {
      type: String,
      enum: ['Cloud & Infrastructure', 'Payroll & Benefits', 'Marketing & Ads', 'Office & Utilities', 'R&D Hardware', 'Travel & Client', 'Legal & Tax'],
      default: 'Cloud & Infrastructure',
      index: true,
    },
    department: { type: String, default: 'Operations' },
    vendor: { type: String, default: '' },
    amount: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    expenseDate: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Paid', 'Flagged'], default: 'Paid' },
  },
  { timestamps: true }
);

// 22. Accounts (Chart of Accounts & Budgets)
const AccountSchema = new Schema(
  {
    ...tenantField,
    accountCode: { type: String, required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'], required: true, index: true },
    balance: { type: Number, default: 0 },
    annualBudget: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
  },
  { timestamps: true }
);

// 23. Transactions (General Ledger)
const TransactionSchema = new Schema(
  {
    ...tenantField,
    txCode: { type: String, required: true },
    date: { type: String, required: true, index: true },
    type: { type: String, enum: ['Income', 'Expense', 'Transfer', 'Journal'], required: true, index: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    accountName: { type: String, default: 'HDFC Corporate Operating A/C' },
    amount: { type: Number, required: true },
    reference: { type: String, default: '' },
    department: { type: String, default: 'Finance' },
  },
  { timestamps: true }
);

// 24. Projects (plus Manufacturing BOM/WorkOrders via type or dedicated schema)
const ProjectSchema = new Schema(
  {
    ...tenantField,
    projectCode: { type: String, required: true },
    name: { type: String, required: true },
    clientName: { type: String, default: 'Internal Strategic' },
    manager: { type: String, default: 'Gaurav Singh' },
    priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'High' },
    status: { type: String, enum: ['Planning', 'Active', 'On Hold', 'Completed'], default: 'Active', index: true },
    startDate: { type: String, required: true },
    deadline: { type: String, required: true },
    budget: { type: Number, default: 500000 },
    spent: { type: Number, default: 180000 },
    progress: { type: Number, min: 0, max: 100, default: 45 },
    teamMembers: [{ type: String }],
  },
  { timestamps: true }
);

// 25. Tasks (Kanban & Time Tracking & Manufacturing Work Orders)
const TaskSchema = new Schema(
  {
    ...tenantField,
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
    projectName: { type: String, default: 'Core Platform' },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    assignee: { type: String, default: 'Devjoyti Ball' },
    priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
    stage: { type: String, enum: ['Backlog', 'To Do', 'In Progress', 'Review', 'Done'], default: 'To Do', index: true },
    dueDate: { type: String, default: '2026-12-20' },
    loggedHours: { type: Number, default: 4 },
    estimatedHours: { type: Number, default: 12 },
    // Optional manufacturing fields when domain === 'manufacturing'
    domain: { type: String, enum: ['project', 'manufacturing'], default: 'project', index: true },
    bomItems: [{ material: String, qtyRequired: Number, unitCost: Number }],
    batchSize: { type: Number, default: 0 },
    qualityStatus: { type: String, enum: ['N/A', 'Pending QC', 'Passed QC', 'Rework'], default: 'N/A' },
  },
  { timestamps: true }
);

// 26. Campaigns (Marketing)
const CampaignSchema = new Schema(
  {
    ...tenantField,
    name: { type: String, required: true },
    channel: { type: String, enum: ['Email Automation', 'LinkedIn B2B', 'Google Search', 'Product Webinar', 'Partner Co-Marketing', 'Social Organic'], default: 'Email Automation' },
    segment: { type: String, default: 'Enterprise CTOs & CFOs' },
    budget: { type: Number, default: 75000 },
    spent: { type: Number, default: 42000 },
    impressions: { type: Number, default: 48000 },
    clicks: { type: Number, default: 3200 },
    leadsGenerated: { type: Number, default: 145 },
    conversions: { type: Number, default: 24 },
    roiPercent: { type: Number, default: 285 },
    startDate: { type: String, default: '2026-11-01' },
    endDate: { type: String, default: '2026-12-31' },
    status: { type: String, enum: ['Draft', 'Scheduled', 'Active', 'Paused', 'Completed'], default: 'Active', index: true },
  },
  { timestamps: true }
);

// 27. Documents (Cloud Document Management + AI Document Intelligence)
const DocumentSchema = new Schema(
  {
    ...tenantField,
    title: { type: String, required: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, default: 'application/pdf' },
    sizeBytes: { type: Number, default: 102400 },
    category: { type: String, enum: ['Financial', 'HR & Legal', 'Contracts', 'SOP & Engineering', 'Invoices', 'AI Analyzed'], default: 'Contracts', index: true },
    version: { type: String, default: 'v1.0' },
    accessLevel: { type: String, enum: ['Organization-Wide', 'Management Only', 'Confidential', 'Public Link'], default: 'Organization-Wide' },
    storagePath: { type: String, default: '' },
    extractedText: { type: String, default: '' },
    aiSummary: { type: String, default: '' },
    uploadedBy: { type: String, default: 'Gaurav Singh' },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

// 28. SupportTickets (Helpdesk + SLA)
const SupportTicketSchema = new Schema(
  {
    ...tenantField,
    ticketNumber: { type: String, required: true, index: true },
    subject: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, default: '' },
    category: { type: String, enum: ['Technical Issue', 'Billing & Invoice', 'Feature Request', 'Onboarding', 'SLA Escalation'], default: 'Technical Issue' },
    priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium', index: true },
    status: { type: String, enum: ['Open', 'In Progress', 'Awaiting Customer', 'Resolved', 'Closed'], default: 'Open', index: true },
    assignedTo: { type: String, default: 'Deepmanshu Raj' },
    slaHours: { type: Number, default: 8 },
    slaBreached: { type: Boolean, default: false },
    messages: [
      {
        sender: String,
        body: String,
        isInternal: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// 29. Notifications (plus Internal Announcements / Collaboration Events)
const NotificationSchema = new Schema(
  {
    ...tenantField,
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true }, // null means org-wide announcement/event
    kind: { type: String, enum: ['Alert', 'Announcement', 'Discussion', 'Meeting', 'Approval', 'System'], default: 'Alert', index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    authorName: { type: String, default: 'NEXORA System' },
    department: { type: String, default: 'All Departments' },
    eventDate: { type: String, default: '' },
    isRead: { type: Boolean, default: false },
    link: { type: String, default: '/app/overview' },
    replies: [
      {
        authorName: String,
        message: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// 30. AuditLogs
const AuditLogSchema = new Schema(
  {
    ...tenantField,
    actorId: { type: Schema.Types.ObjectId, ref: 'User' },
    actorName: { type: String, default: 'System' },
    actorRole: { type: String, default: 'Organization Owner' },
    action: { type: String, required: true },
    module: { type: String, required: true, index: true },
    entityId: { type: String, default: '' },
    details: { type: String, default: '' },
    ipAddress: { type: String, default: '127.0.0.1' },
  },
  { timestamps: true }
);

// 31. Subscriptions
const SubscriptionSchema = new Schema(
  {
    ...tenantField,
    plan: { type: String, enum: ['free', 'starter', 'professional', 'enterprise'], default: 'professional' },
    billingCycle: { type: String, enum: ['monthly', 'annual'], default: 'annual' },
    gateway: { type: String, enum: ['razorpay', 'stripe', 'manual_trial'], default: 'razorpay' },
    amount: { type: Number, default: 49999 },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['active', 'trialing', 'past_due', 'cancelled'], default: 'active' },
    currentPeriodStart: { type: Date, default: Date.now },
    currentPeriodEnd: { type: Date, default: () => new Date(Date.now() + 365 * 86400000) },
    billingHistory: [
      {
        invoiceId: String,
        gatewayOrderId: String,
        gatewayPaymentId: String,
        plan: String,
        amount: Number,
        currency: String,
        paidAt: { type: Date, default: Date.now },
        status: String,
      },
    ],
  },
  { timestamps: true }
);

// 32. AIConversations
const AIConversationSchema = new Schema(
  {
    ...tenantField,
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Executive Business Intelligence Session' },
    messages: [
      {
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        sources: [{ type: String }],
        metrics: { type: Schema.Types.Mixed },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// 33. AIUsageLogs
const AIUsageLogSchema = new Schema(
  {
    ...tenantField,
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    feature: { type: String, required: true }, // assistant, report, forecast, document_qa
    provider: { type: String, default: 'nexora-hybrid-engine' },
    promptTokens: { type: Number, default: 180 },
    completionTokens: { type: Number, default: 340 },
    estimatedCostUSD: { type: Number, default: 0 },
    latencyMs: { type: Number, default: 120 },
  },
  { timestamps: true }
);

module.exports = {
  Organization: mongoose.model('Organization', OrganizationSchema),
  Permission: mongoose.model('Permission', PermissionSchema),
  Role: mongoose.model('Role', RoleSchema),
  User: mongoose.model('User', UserSchema),
  Department: mongoose.model('Department', DepartmentSchema),
  Employee: mongoose.model('Employee', EmployeeSchema),
  Attendance: mongoose.model('Attendance', AttendanceSchema),
  LeaveRequest: mongoose.model('LeaveRequest', LeaveRequestSchema),
  Payroll: mongoose.model('Payroll', PayrollSchema),
  Customer: mongoose.model('Customer', CustomerSchema),
  Lead: mongoose.model('Lead', LeadSchema),
  Category: mongoose.model('Category', CategorySchema),
  Warehouse: mongoose.model('Warehouse', WarehouseSchema),
  Product: mongoose.model('Product', ProductSchema),
  Inventory: mongoose.model('Inventory', InventoryMovementSchema),
  Supplier: mongoose.model('Supplier', SupplierSchema),
  PurchaseOrder: mongoose.model('PurchaseOrder', PurchaseOrderSchema),
  SalesOrder: mongoose.model('SalesOrder', SalesOrderSchema),
  Invoice: mongoose.model('Invoice', InvoiceSchema),
  Payment: mongoose.model('Payment', PaymentSchema),
  Expense: mongoose.model('Expense', ExpenseSchema),
  Account: mongoose.model('Account', AccountSchema),
  Transaction: mongoose.model('Transaction', TransactionSchema),
  Project: mongoose.model('Project', ProjectSchema),
  Task: mongoose.model('Task', TaskSchema),
  Campaign: mongoose.model('Campaign', CampaignSchema),
  Document: mongoose.model('Document', DocumentSchema),
  SupportTicket: mongoose.model('SupportTicket', SupportTicketSchema),
  Notification: mongoose.model('Notification', NotificationSchema),
  AuditLog: mongoose.model('AuditLog', AuditLogSchema),
  Subscription: mongoose.model('Subscription', SubscriptionSchema),
  AIConversation: mongoose.model('AIConversation', AIConversationSchema),
  AIUsageLog: mongoose.model('AIUsageLog', AIUsageLogSchema),
};
