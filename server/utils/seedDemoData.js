const bcrypt = require('bcryptjs');
const models = require('../models');

async function seedIfEmpty(options = {}) {
  const force = Boolean(options.force);
  const existingUsers = await models.User.countDocuments();
  if (existingUsers > 0 && !force) {
    console.log('[NEXORA Seed] Existing data detected — skipping initial seed.');
    return;
  }
  if (existingUsers > 0 && force) {
    console.log('[NEXORA Seed] Force reseed requested — clearing existing demonstration data...');
    for (const key of Object.keys(models)) {
      const model = models[key];
      if (model && typeof model.deleteMany === 'function' && model.collection && model.collection.name) {
        await model.deleteMany({});
      }
    }
  }

  console.log('[NEXORA Seed] Seeding multi-workspace demonstration organizations & all 14 ERP modules...');

  // Organization 1: Primary Enterprise Demo Tenant
  const org1 = await models.Organization.create({
    name: 'DDG Synergy Technologies Pvt. Ltd. (Demo)',
    slug: 'ddg-synergy-tech',
    industry: 'Enterprise Cloud & Manufacturing Systems',
    currency: 'INR',
    timezone: 'Asia/Calcutta',
    taxId: '19AABCD2026Q1Z8',
    address: 'Sector 2A, Bidhannagar, Durgapur, West Bengal 713212',
    phone: '+91 98321 71071',
    email: 'contact@ddgsynergy-demo.in',
    plan: 'enterprise',
    limits: { maxUsers: 500, maxStorageMB: 102400, aiMonthlyQueries: 50000 },
    isDemo: true,
  });

  // Organization 2: Secondary Tenant to verify strict Multi-Tenant Isolation & Org Switcher!
  const org2 = await models.Organization.create({
    name: 'Apex Global Retail & Logistics (Demo)',
    slug: 'apex-global-retail',
    industry: 'Omnichannel Retail & Supply Chain',
    currency: 'INR',
    timezone: 'Asia/Calcutta',
    taxId: '27AABCA8891M1Z2',
    address: 'BKC Financial District, Mumbai, Maharashtra 400051',
    phone: '+91 22 4090 1122',
    email: 'ops@apexretail-demo.in',
    plan: 'professional',
    limits: { maxUsers: 100, maxStorageMB: 20480, aiMonthlyQueries: 10000 },
    isDemo: true,
  });

  // Seed Permissions & All 10 Roles for Org 1
  const roleNames = [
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
  ];
  for (const rName of roleNames) {
    await models.Role.create({
      organizationId: org1._id,
      name: rName,
      permissions: rName.includes('Admin') || rName.includes('Owner') ? ['*'] : [`${rName.toLowerCase().split(' ')[0]}:manage`, 'dashboard:read'],
      description: `Standard ${rName} enterprise access policy`,
    });
  }

  const passwordHash = await bcrypt.hash('Nexora@2026', 10);

  const gaurav = await models.User.create({
    fullName: 'Gaurav Singh',
    email: 'admin@nexora.io',
    passwordHash,
    phone: '+91 98320 23071',
    jobTitle: 'Founder & Chief Executive Officer',
    activeOrganizationId: org1._id,
    memberships: [
      { organizationId: org1._id, role: 'Organization Owner', permissions: ['*'], status: 'active' },
      { organizationId: org2._id, role: 'Organization Admin', permissions: ['*'], status: 'active' },
    ],
  });

  await models.User.create([
    {
      fullName: 'Devjoyti Ball',
      email: 'devjoyti@nexora.io',
      passwordHash,
      phone: '+91 98320 23067',
      jobTitle: 'VP of Engineering & Operations',
      activeOrganizationId: org1._id,
      memberships: [{ organizationId: org1._id, role: 'Organization Admin', permissions: ['*'], status: 'active' }],
    },
    {
      fullName: 'Deepmanshu Raj',
      email: 'deepmanshu@nexora.io',
      passwordHash,
      phone: '+91 98320 23066',
      jobTitle: 'Head of Finance & AI Analytics',
      activeOrganizationId: org1._id,
      memberships: [{ organizationId: org1._id, role: 'Accountant', permissions: ['*'], status: 'active' }],
    },
  ]);

  // Seed Departments (Org 1)
  await models.Department.insertMany([
    { organizationId: org1._id, name: 'Engineering & AI', code: 'ENG', managerName: 'Devjoyti Ball', budget: 4800000, headcount: 18 },
    { organizationId: org1._id, name: 'Finance & Compliance', code: 'FIN', managerName: 'Deepmanshu Raj', budget: 2100000, headcount: 8 },
    { organizationId: org1._id, name: 'Enterprise Sales & CRM', code: 'SLS', managerName: 'Gaurav Singh', budget: 3500000, headcount: 14 },
    { organizationId: org1._id, name: 'Supply Chain & Manufacturing', code: 'OPS', managerName: 'Rohan Chatterjee', budget: 4200000, headcount: 22 },
    { organizationId: org1._id, name: 'People & Culture (HR)', code: 'HRM', managerName: 'Ananya Sen', budget: 1500000, headcount: 6 },
    { organizationId: org1._id, name: 'Growth Marketing', code: 'MKT', managerName: 'Meera Nair', budget: 2400000, headcount: 9 },
  ]);

  // Seed Employees (HRM)
  const employees = await models.Employee.insertMany([
    { organizationId: org1._id, employeeCode: 'EMP-1001', fullName: 'Gaurav Singh', email: 'admin@nexora.io', phone: '+91 98320 23071', department: 'Enterprise Sales & CRM', designation: 'Chief Executive Officer', baseSalary: 165000, hra: 40000, allowances: 25000, deductions: 18000, performanceScore: 4.9, status: 'Active', skills: ['Enterprise Strategy', 'Platform Architecture', 'Revenue Operations'] },
    { organizationId: org1._id, employeeCode: 'EMP-1002', fullName: 'Devjoyti Ball', email: 'devjoyti@nexora.io', phone: '+91 98320 23067', department: 'Engineering & AI', designation: 'VP of Cloud Engineering', baseSalary: 145000, hra: 35000, allowances: 20000, deductions: 15000, performanceScore: 4.8, status: 'Active', skills: ['Distributed Systems', 'Cloud Operations', 'Release Management'] },
    { organizationId: org1._id, employeeCode: 'EMP-1003', fullName: 'Deepmanshu Raj', email: 'deepmanshu@nexora.io', phone: '+91 98320 23066', department: 'Finance & Compliance', designation: 'Director of Financial Intelligence', baseSalary: 140000, hra: 34000, allowances: 18000, deductions: 14500, performanceScore: 4.8, status: 'Active', skills: ['Financial Modeling', 'AI Forecasting', 'Audit'] },
    { organizationId: org1._id, employeeCode: 'EMP-1004', fullName: 'Ananya Sen', email: 'ananya.sen@ddgsynergy-demo.in', phone: '+91 98301 44210', department: 'People & Culture (HR)', designation: 'HR Manager', baseSalary: 92000, hra: 22000, allowances: 12000, deductions: 8500, performanceScore: 4.6, status: 'Active', skills: ['Talent Acquisition', 'Payroll', 'Compliance'] },
    { organizationId: org1._id, employeeCode: 'EMP-1005', fullName: 'Rohan Chatterjee', email: 'rohan.c@ddgsynergy-demo.in', phone: '+91 98302 55190', department: 'Supply Chain & Manufacturing', designation: 'Plant & Inventory Head', baseSalary: 105000, hra: 25000, allowances: 14000, deductions: 9800, performanceScore: 4.5, status: 'Active', skills: ['MRP', 'Lean Six Sigma', 'Warehouse Ops'] },
    { organizationId: org1._id, employeeCode: 'EMP-1006', fullName: 'Meera Nair', email: 'meera.nair@ddgsynergy-demo.in', phone: '+91 98450 88210', department: 'Growth Marketing', designation: 'Demand Generation Lead', baseSalary: 88000, hra: 20000, allowances: 10000, deductions: 7500, performanceScore: 4.7, status: 'On Leave', skills: ['ABM', 'Marketing Automation', 'Analytics'] },
    { organizationId: org1._id, employeeCode: 'EMP-1007', fullName: 'Vikramaditya Roy', email: 'vikram.roy@ddgsynergy-demo.in', phone: '+91 98311 77431', department: 'Engineering & AI', designation: 'Senior Full-Stack Engineer', baseSalary: 112000, hra: 26000, allowances: 15000, deductions: 11000, performanceScore: 4.6, status: 'Active', skills: ['Product Engineering', 'Data Modelling', 'Interface Design'] },
    { organizationId: org1._id, employeeCode: 'EMP-1008', fullName: 'Priyanka Deshmukh', email: 'priyanka.d@ddgsynergy-demo.in', phone: '+91 98204 66112', department: 'Enterprise Sales & CRM', designation: 'Enterprise Account Executive', baseSalary: 95000, hra: 22000, allowances: 24000, deductions: 9200, performanceScore: 4.4, onboardingStatus: 'In Progress', status: 'Probation', skills: ['B2B SaaS Sales', 'Negotiation'] },
  ]);

  // Attendance & Leave Requests & Payroll
  await models.Attendance.insertMany(
    employees.map((e, idx) => ({
      organizationId: org1._id,
      employeeId: e._id,
      employeeName: e.fullName,
      department: e.department,
      date: '2026-12-03',
      checkIn: idx === 5 ? '--' : `09:0${idx} AM`,
      checkOut: idx === 5 ? '--' : `06:1${idx} PM`,
      hoursWorked: idx === 5 ? 0 : 8.5 + (idx % 2) * 0.5,
      status: idx === 5 ? 'On Leave' : idx === 7 ? 'Remote' : 'Present',
    }))
  );

  await models.LeaveRequest.insertMany([
    { organizationId: org1._id, employeeId: employees[5]._id, employeeName: 'Meera Nair', department: 'Growth Marketing', leaveType: 'Annual Leave', startDate: '2026-12-01', endDate: '2026-12-05', days: 5, reason: 'Family conference travel in Kochi', status: 'Approved', approvedBy: 'Ananya Sen' },
    { organizationId: org1._id, employeeId: employees[6]._id, employeeName: 'Vikramaditya Roy', department: 'Engineering & AI', leaveType: 'Casual Leave', startDate: '2026-12-12', endDate: '2026-12-14', days: 2, reason: 'Personal documentation work', status: 'Pending' },
    { organizationId: org1._id, employeeId: employees[7]._id, employeeName: 'Priyanka Deshmukh', department: 'Enterprise Sales & CRM', leaveType: 'Sick Leave', startDate: '2026-12-08', endDate: '2026-12-09', days: 2, reason: 'Scheduled dental procedure', status: 'Pending' },
  ]);

  await models.Payroll.insertMany(
    employees.map((e) => ({
      organizationId: org1._id,
      employeeId: e._id,
      employeeName: e.fullName,
      employeeCode: e.employeeCode,
      department: e.department,
      month: '2026-11',
      baseSalary: e.baseSalary,
      allowances: e.hra + e.allowances,
      deductions: e.deductions,
      tax: Math.round(e.baseSalary * 0.1),
      netPay: e.baseSalary + e.hra + e.allowances - e.deductions - Math.round(e.baseSalary * 0.1),
      status: 'Paid',
      paidDate: new Date('2026-11-30'),
    }))
  );

  // Customers & Leads (CRM)
  await models.Customer.insertMany([
    { organizationId: org1._id, customerCode: 'CUST-501', name: 'Rajeshwari Iyer', company: 'Bharat Heavy Logistics Ltd. (Demo)', email: 'riyer@bhl-demo.in', phone: '+91 80 4455 9001', segment: 'Enterprise', industry: 'Logistics & Fleet', city: 'Bengaluru', lifetimeValue: 2850000, outstandingBalance: 340000, satisfactionScore: 4.9, status: 'Active' },
    { organizationId: org1._id, customerCode: 'CUST-502', name: 'Siddharth Malhotra', company: 'Eastern Precision Steel Corp (Demo)', email: 'smalhotra@epsc-demo.in', phone: '+91 33 2289 4100', segment: 'Strategic', industry: 'Industrial Manufacturing', city: 'Kolkata', lifetimeValue: 4120000, outstandingBalance: 520000, satisfactionScore: 4.8, status: 'Active' },
    { organizationId: org1._id, customerCode: 'CUST-503', name: 'Neha Kapoor', company: 'MedVista Diagnostics Chain (Demo)', email: 'neha@medvista-demo.in', phone: '+91 11 4100 7722', segment: 'Mid-Market', industry: 'Healthcare', city: 'New Delhi', lifetimeValue: 1490000, outstandingBalance: 0, satisfactionScore: 4.7, status: 'Active' },
    { organizationId: org1._id, customerCode: 'CUST-504', name: 'Arjun Menon', company: 'Kaveri FinServe Holdings (Demo)', email: 'amenon@kaverifin-demo.in', phone: '+91 44 2811 6500', segment: 'Enterprise', industry: 'Financial Services', city: 'Chennai', lifetimeValue: 1960000, outstandingBalance: 185000, satisfactionScore: 4.6, status: 'Active' },
    { organizationId: org1._id, customerCode: 'CUST-505', name: 'Tanvi Kulkarni', company: 'Sahyadri Agritech Exports (Demo)', email: 'tanvi@sahyadri-demo.in', phone: '+91 20 2553 9100', segment: 'SMB', industry: 'Agri Supply Chain', city: 'Pune', lifetimeValue: 680000, outstandingBalance: 95000, satisfactionScore: 4.3, status: 'At Risk' },
  ]);

  await models.Lead.insertMany([
    { organizationId: org1._id, title: 'Multi-Plant ERP Rollout (450 Seats)', contactName: 'Saurabh Jindal', company: 'Jindal Auto Components (Demo)', email: 'sjindal@jac-demo.in', phone: '+91 98112 45001', source: 'Referral', stage: 'Negotiation', estimatedValue: 1850000, probability: 80, ownerName: 'Gaurav Singh', nextFollowUp: '2026-12-06' },
    { organizationId: org1._id, title: 'Cloud Inventory & Billing Automation', contactName: 'Kavita Rao', company: 'Deccan Pharma Distributors (Demo)', email: 'krao@deccanpharma-demo.in', phone: '+91 98490 33120', source: 'Website', stage: 'Proposal', estimatedValue: 920000, probability: 65, ownerName: 'Priyanka Deshmukh', nextFollowUp: '2026-12-08' },
    { organizationId: org1._id, title: 'HRM & Payroll Suite Deployment', contactName: 'Nikhil Bansal', company: 'NorthStar EdTech Group (Demo)', email: 'nbansal@northstar-demo.in', phone: '+91 98730 19822', source: 'LinkedIn', stage: 'Qualified', estimatedValue: 540000, probability: 45, ownerName: 'Gaurav Singh', nextFollowUp: '2026-12-10' },
    { organizationId: org1._id, title: 'AI Analytics & Finance Ledger Upgrade', contactName: 'Ritika Bose', company: 'Hooghly Maritime Services (Demo)', email: 'rbose@hooghly-demo.in', phone: '+91 98309 74111', source: 'Event', stage: 'New', estimatedValue: 760000, probability: 30, ownerName: 'Priyanka Deshmukh', nextFollowUp: '2026-12-12' },
    { organizationId: org1._id, title: 'Enterprise Omnichannel Suite', contactName: 'Harshvardhan Mehta', company: 'Vanguard Textiles Ltd (Demo)', email: 'hmehta@vanguard-demo.in', phone: '+91 98250 11890', source: 'Partner', stage: 'Won', estimatedValue: 1350000, probability: 100, ownerName: 'Gaurav Singh', nextFollowUp: '2026-12-15' },
  ]);

  // Warehouses, Categories, Products & Inventory
  await models.Warehouse.insertMany([
    { organizationId: org1._id, name: 'Central Hub - Durgapur', code: 'WH-DGP-01', location: 'Durgapur Industrial Expressway, WB', manager: 'Rohan Chatterjee', capacityUnits: 15000, usedUnits: 9400 },
    { organizationId: org1._id, name: 'Metro Fulfillment - Kolkata', code: 'WH-CCU-02', location: 'Salt Lake Sector V, Kolkata, WB', manager: 'Subhamoy Ghosh', capacityUnits: 10000, usedUnits: 6150 },
    { organizationId: org1._id, name: 'Western Distribution - Bengaluru', code: 'WH-BLR-03', location: 'Whitefield Logistics Park, KA', manager: 'Karthik Hegde', capacityUnits: 12000, usedUnits: 5800 },
  ]);

  await models.Category.insertMany([
    { organizationId: org1._id, name: 'Industrial IoT Gateways', code: 'CAT-IOT', description: 'Edge telemetry & sensor hubs' },
    { organizationId: org1._id, name: 'Enterprise Rack Servers', code: 'CAT-SRV', description: 'Compute blades & NVMe storage arrays' },
    { organizationId: org1._id, name: 'Smart Barcode & RFID Terminals', code: 'CAT-RFID', description: 'Handheld warehouse scanners' },
  ]);

  const products = await models.Product.insertMany([
    { organizationId: org1._id, sku: 'NXR-IOT-900', barcode: '890420260001', name: 'NexEdge Industrial IoT Telemetry Gateway X9', category: 'Industrial IoT Gateways', unitPrice: 48500, costPrice: 31000, currentStock: 142, reorderLevel: 30, warehouse: 'Central Hub - Durgapur', supplierName: 'SiliconCraft Microelectronics', status: 'In Stock' },
    { organizationId: org1._id, sku: 'NXR-SRV-400', barcode: '890420260002', name: 'NexCore 2U Rack Compute Server (Dual Xeon)', category: 'Enterprise Rack Servers', unitPrice: 285000, costPrice: 205000, currentStock: 18, reorderLevel: 10, warehouse: 'Metro Fulfillment - Kolkata', supplierName: ' Bharat Cloud Hardware Ltd', status: 'In Stock' },
    { organizationId: org1._id, sku: 'NXR-RFID-210', barcode: '890420260003', name: 'OptiScan Pro UHF RFID & QR Handheld Scanner', category: 'Smart Barcode & RFID Terminals', unitPrice: 22500, costPrice: 13800, currentStock: 9, reorderLevel: 25, warehouse: 'Central Hub - Durgapur', supplierName: 'OptiWave Photonics India', status: 'Low Stock' },
    { organizationId: org1._id, sku: 'NXR-SNS-105', barcode: '890420260004', name: 'SmartTemp Cold-Chain Wireless Sensor Node', category: 'Industrial IoT Gateways', unitPrice: 6800, costPrice: 3900, currentStock: 12, reorderLevel: 40, warehouse: 'Western Distribution - Bengaluru', expiryDate: '2028-06-30', supplierName: 'SiliconCraft Microelectronics', status: 'Low Stock' },
    { organizationId: org1._id, sku: 'NXR-UPS-750', barcode: '890420260005', name: 'PowerGuard 10kVA Online Smart Modular UPS', category: 'Enterprise Rack Servers', unitPrice: 118000, costPrice: 84000, currentStock: 34, reorderLevel: 12, warehouse: 'Central Hub - Durgapur', supplierName: 'VoltGrid Power Systems', status: 'In Stock' },
    { organizationId: org1._id, sku: 'NXR-PRN-330', barcode: '890420260006', name: 'ThermalPro Industrial Barcode Label Printer', category: 'Smart Barcode & RFID Terminals', unitPrice: 34000, costPrice: 21500, currentStock: 0, reorderLevel: 15, warehouse: 'Metro Fulfillment - Kolkata', supplierName: 'OptiWave Photonics India', status: 'Out of Stock' },
  ]);

  await models.Inventory.insertMany([
    { organizationId: org1._id, productId: products[0]._id, sku: 'NXR-IOT-900', productName: products[0].name, movementType: 'Stock In', quantity: 50, toWarehouse: 'Central Hub - Durgapur', reference: 'PO-2026-881', performedBy: 'Rohan Chatterjee' },
    { organizationId: org1._id, productId: products[2]._id, sku: 'NXR-RFID-210', productName: products[2].name, movementType: 'Stock Out', quantity: 26, fromWarehouse: 'Central Hub - Durgapur', reference: 'SO-2026-412', performedBy: 'Rohan Chatterjee' },
    { organizationId: org1._id, productId: products[1]._id, sku: 'NXR-SRV-400', productName: products[1].name, movementType: 'Transfer', quantity: 5, fromWarehouse: 'Central Hub - Durgapur', toWarehouse: 'Metro Fulfillment - Kolkata', reference: 'TRF-109', performedBy: 'Subhamoy Ghosh' },
  ]);

  // Suppliers & Purchase Orders
  await models.Supplier.insertMany([
    { organizationId: org1._id, supplierCode: 'SUP-01', name: 'SiliconCraft Microelectronics', contactPerson: 'Arvind Swaminathan', email: 'supply@siliconcraft-demo.in', phone: '+91 80 2852 1190', category: 'Semiconductors & IoT', city: 'Bengaluru', rating: 4.8, paymentTerms: 'Net 30', totalPayable: 465000, status: 'Approved' },
    { organizationId: org1._id, supplierCode: 'SUP-02', name: 'OptiWave Photonics India', contactPerson: 'Deepak Joshi', email: 'orders@optiwave-demo.in', phone: '+91 20 6621 4400', category: 'RFID & Optical Hardware', city: 'Pune', rating: 4.6, paymentTerms: 'Net 15', totalPayable: 276000, status: 'Approved' },
    { organizationId: org1._id, supplierCode: 'SUP-03', name: 'VoltGrid Power Systems', contactPerson: 'Suresh Menon', email: 'b2b@voltgrid-demo.in', phone: '+91 44 2499 8100', category: 'Power & Industrial Backup', city: 'Chennai', rating: 4.5, paymentTerms: 'Net 45', totalPayable: 0, status: 'Approved' },
  ]);

  await models.PurchaseOrder.insertMany([
    {
      organizationId: org1._id,
      poNumber: 'PO-2026-884',
      supplierName: 'OptiWave Photonics India',
      items: [{ sku: 'NXR-RFID-210', name: 'OptiScan Pro UHF RFID Scanner', quantity: 40, unitCost: 13800, total: 552000 }],
      subtotal: 552000,
      taxAmount: 99360,
      totalAmount: 651360,
      status: 'Pending Approval',
      expectedDelivery: '2026-12-14',
    },
    {
      organizationId: org1._id,
      poNumber: 'PO-2026-883',
      supplierName: 'SiliconCraft Microelectronics',
      items: [{ sku: 'NXR-SNS-105', name: 'SmartTemp Cold-Chain Sensor Node', quantity: 100, unitCost: 3900, total: 390000 }],
      subtotal: 390000,
      taxAmount: 70200,
      totalAmount: 460200,
      status: 'Ordered',
      expectedDelivery: '2026-12-10',
      approvedBy: 'Gaurav Singh',
    },
    {
      organizationId: org1._id,
      poNumber: 'PO-2026-881',
      supplierName: 'VoltGrid Power Systems',
      items: [{ sku: 'NXR-UPS-750', name: 'PowerGuard 10kVA Modular UPS', quantity: 10, unitCost: 84000, total: 840000 }],
      subtotal: 840000,
      taxAmount: 151200,
      totalAmount: 991200,
      status: 'Goods Received',
      expectedDelivery: '2026-11-26',
      approvedBy: 'Devjoyti Ball',
    },
  ]);

  // Sales Orders, Invoices, Payments, Expenses, Accounts & General Ledger Transactions
  await models.SalesOrder.insertMany([
    {
      organizationId: org1._id,
      orderNumber: 'SO-2026-415',
      orderType: 'Sales Order',
      customerName: 'Eastern Precision Steel Corp (Demo)',
      customerEmail: 'smalhotra@epsc-demo.in',
      items: [
        { sku: 'NXR-SRV-400', name: 'NexCore 2U Rack Compute Server', quantity: 4, unitPrice: 285000, discount: 40000, total: 1100000 },
        { sku: 'NXR-IOT-900', name: 'NexEdge Industrial IoT Gateway X9', quantity: 10, unitPrice: 48500, discount: 0, total: 485000 },
      ],
      subtotal: 1585000,
      discountTotal: 40000,
      taxAmount: 285300,
      totalAmount: 1870300,
      salesRep: 'Gaurav Singh',
      commission: 56109,
      status: 'Invoiced',
    },
    {
      organizationId: org1._id,
      orderNumber: 'QT-2026-109',
      orderType: 'Quotation',
      customerName: 'Bharat Heavy Logistics Ltd. (Demo)',
      customerEmail: 'riyer@bhl-demo.in',
      items: [{ sku: 'NXR-RFID-210', name: 'OptiScan Pro UHF RFID Scanner', quantity: 30, unitPrice: 22500, discount: 15000, total: 660000 }],
      subtotal: 660000,
      discountTotal: 15000,
      taxAmount: 118800,
      totalAmount: 778800,
      salesRep: 'Priyanka Deshmukh',
      commission: 23364,
      status: 'Sent',
    },
    {
      organizationId: org1._id,
      orderNumber: 'SO-2026-412',
      orderType: 'Sales Order',
      customerName: 'MedVista Diagnostics Chain (Demo)',
      customerEmail: 'neha@medvista-demo.in',
      items: [{ sku: 'NXR-SNS-105', name: 'SmartTemp Cold-Chain Sensor Node', quantity: 80, unitPrice: 6800, discount: 0, total: 544000 }],
      subtotal: 544000,
      discountTotal: 0,
      taxAmount: 97920,
      totalAmount: 641920,
      salesRep: 'Gaurav Singh',
      commission: 19257,
      status: 'Delivered',
    },
  ]);

  await models.Invoice.insertMany([
    {
      organizationId: org1._id,
      invoiceNumber: 'INV-2026-901',
      customerName: 'Eastern Precision Steel Corp (Demo)',
      customerEmail: 'smalhotra@epsc-demo.in',
      issueDate: '2026-11-18',
      dueDate: '2026-12-18',
      items: [
        { description: 'NexCore 2U Rack Compute Server (x4)', quantity: 4, unitPrice: 275000, taxRate: 18, amount: 1100000 },
        { description: 'NexEdge Industrial IoT Gateway X9 (x10)', quantity: 10, unitPrice: 48500, taxRate: 18, amount: 485000 },
      ],
      subtotal: 1585000,
      taxAmount: 285300,
      totalAmount: 1870300,
      paidAmount: 1350300,
      status: 'Partially Paid',
    },
    {
      organizationId: org1._id,
      invoiceNumber: 'INV-2026-902',
      customerName: 'MedVista Diagnostics Chain (Demo)',
      customerEmail: 'neha@medvista-demo.in',
      issueDate: '2026-11-10',
      dueDate: '2026-11-30',
      items: [{ description: 'SmartTemp Cold-Chain Sensor Node Deployment (x80)', quantity: 80, unitPrice: 6800, taxRate: 18, amount: 544000 }],
      subtotal: 544000,
      taxAmount: 97920,
      totalAmount: 641920,
      paidAmount: 641920,
      status: 'Paid',
    },
    {
      organizationId: org1._id,
      invoiceNumber: 'INV-2026-903',
      customerName: 'Bharat Heavy Logistics Ltd. (Demo)',
      customerEmail: 'riyer@bhl-demo.in',
      issueDate: '2026-11-22',
      dueDate: '2026-12-15',
      items: [{ description: 'NEXORA Enterprise Fleet ERP Annual Subscription & Gateways', quantity: 1, unitPrice: 820000, taxRate: 18, amount: 820000 }],
      subtotal: 820000,
      taxAmount: 147600,
      totalAmount: 967600,
      paidAmount: 627600,
      status: 'Pending',
    },
    {
      organizationId: org1._id,
      invoiceNumber: 'INV-2026-904',
      customerName: 'Kaveri FinServe Holdings (Demo)',
      customerEmail: 'amenon@kaverifin-demo.in',
      issueDate: '2026-10-25',
      dueDate: '2026-11-25',
      items: [{ description: 'PowerGuard 10kVA Smart UPS & SOC Integration', quantity: 3, unitPrice: 118000, taxRate: 18, amount: 354000 }],
      subtotal: 354000,
      taxAmount: 63720,
      totalAmount: 417720,
      paidAmount: 232720,
      status: 'Overdue',
    },
  ]);

  await models.Payment.insertMany([
    { organizationId: org1._id, paymentReference: 'PAY-IN-7701', direction: 'Inbound', partyName: 'Eastern Precision Steel Corp (Demo)', relatedDocument: 'INV-2026-901', amount: 1350300, method: 'Bank NEFT/RTGS', paymentDate: '2026-11-24', status: 'Completed' },
    { organizationId: org1._id, paymentReference: 'PAY-IN-7702', direction: 'Inbound', partyName: 'MedVista Diagnostics Chain (Demo)', relatedDocument: 'INV-2026-902', amount: 641920, method: 'UPI / Razorpay', paymentDate: '2026-11-28', status: 'Completed' },
    { organizationId: org1._id, paymentReference: 'PAY-OUT-3301', direction: 'Outbound', partyName: 'VoltGrid Power Systems', relatedDocument: 'PO-2026-881', amount: 991200, method: 'Bank NEFT/RTGS', paymentDate: '2026-11-29', status: 'Completed' },
  ]);

  await models.Expense.insertMany([
    { organizationId: org1._id, expenseCode: 'EXP-401', title: 'Cloud Hosting & Database Cluster', category: 'Cloud & Infrastructure', department: 'Engineering & AI', vendor: 'Amazon Web Services India', amount: 148000, taxAmount: 26640, expenseDate: '2026-11-28', status: 'Paid' },
    { organizationId: org1._id, expenseCode: 'EXP-402', title: 'November Executive & Engineering Payroll', category: 'Payroll & Benefits', department: 'People & Culture (HR)', vendor: 'Internal Payroll Run', amount: 1042000, taxAmount: 0, expenseDate: '2026-11-30', status: 'Paid' },
    { organizationId: org1._id, expenseCode: 'EXP-403', title: 'B2B Enterprise CXO Summit Sponsorship', category: 'Marketing & Ads', department: 'Growth Marketing', vendor: 'TechSparks Media', amount: 185000, taxAmount: 33300, expenseDate: '2026-11-19', status: 'Paid' },
    { organizationId: org1._id, expenseCode: 'EXP-404', title: 'Durgapur Innovation Facility Lease & Solar Grid', category: 'Office & Utilities', department: 'Supply Chain & Manufacturing', vendor: 'WBIDC Tech Parks', amount: 112000, taxAmount: 20160, expenseDate: '2026-12-01', status: 'Approved' },
    { organizationId: org1._id, expenseCode: 'EXP-405', title: 'Unscheduled GPU Compute Burst (Overage)', category: 'Cloud & Infrastructure', department: 'Engineering & AI', vendor: 'CloudCompute Partners', amount: 265000, taxAmount: 47700, expenseDate: '2026-12-02', status: 'Flagged' },
  ]);

  await models.Account.insertMany([
    { organizationId: org1._id, accountCode: '1010', name: 'HDFC Corporate Operating Cash A/C', type: 'Asset', balance: 8450000, annualBudget: 0 },
    { organizationId: org1._id, accountCode: '1200', name: 'Accounts Receivable (Enterprise Clients)', type: 'Asset', balance: 1140000, annualBudget: 0 },
    { organizationId: org1._id, accountCode: '1400', name: 'Finished Goods & Warehouse Inventory', type: 'Asset', balance: 16216500, annualBudget: 0 },
    { organizationId: org1._id, accountCode: '2010', name: 'Accounts Payable (Trade Suppliers)', type: 'Liability', balance: 741000, annualBudget: 0 },
    { organizationId: org1._id, accountCode: '2200', name: 'GST & Statutory Tax Payable', type: 'Liability', balance: 392000, annualBudget: 0 },
    { organizationId: org1._id, accountCode: '3010', name: 'Shareholders Equity & Retained Earnings', type: 'Equity', balance: 19450000, annualBudget: 0 },
    { organizationId: org1._id, accountCode: '4010', name: 'Enterprise SaaS & IoT Product Revenue', type: 'Revenue', balance: 12840000, annualBudget: 15000000 },
    { organizationId: org1._id, accountCode: '5010', name: 'Operating, Payroll & Cloud Expenses', type: 'Expense', balance: 7616500, annualBudget: 9200000 },
  ]);

  // Seed 6 months of General Ledger Transactions so Revenue vs Expense charts are rich and authentic
  const monthlySeries = [
    { m: '2026-07-15', rev: 1740000, exp: 1080000, desc: 'July Enterprise SaaS & Hardware Billing' },
    { m: '2026-08-15', rev: 1920000, exp: 1150000, desc: 'August Fleet & Supply Chain Contracts' },
    { m: '2026-09-15', rev: 2150000, exp: 1240000, desc: 'September Q2 Closing Deals & Renewals' },
    { m: '2026-10-15', rev: 2380000, exp: 1310000, desc: 'October Festive Industrial Expansion Orders' },
    { m: '2026-11-20', rev: 2690000, exp: 1445000, desc: 'November Multi-Plant IoT & ERP Rollouts' },
    { m: '2026-12-02', rev: 1960000, exp: 1391500, desc: 'December Early Q3 Enterprise Collections' },
  ];
  const txDocs = [];
  monthlySeries.forEach((row, idx) => {
    txDocs.push({
      organizationId: org1._id,
      txCode: `GL-REV-0${idx + 1}`,
      date: row.m,
      type: 'Income',
      category: 'Enterprise Sales',
      description: row.desc,
      amount: row.rev,
      reference: `INV-BATCH-0${idx + 1}`,
      department: 'Enterprise Sales & CRM',
    });
    txDocs.push({
      organizationId: org1._id,
      txCode: `GL-EXP-0${idx + 1}`,
      date: row.m,
      type: 'Expense',
      category: 'Operations & Payroll',
      description: `${row.m.slice(0, 7)} Consolidated Payroll, Cloud & Procurement`,
      amount: row.exp,
      reference: `EXP-BATCH-0${idx + 1}`,
      department: 'Finance & Compliance',
    });
  });
  await models.Transaction.insertMany(txDocs);

  // Projects, Kanban Tasks & Manufacturing Work Orders
  const projects = await models.Project.insertMany([
    {
      organizationId: org1._id,
      projectCode: 'PRJ-201',
      name: 'Eastern Steel Autonomous Warehouse Rollout',
      clientName: 'Eastern Precision Steel Corp (Demo)',
      manager: 'Devjoyti Ball',
      priority: 'Critical',
      status: 'Active',
      startDate: '2026-10-10',
      deadline: '2026-12-28',
      budget: 1450000,
      spent: 890000,
      progress: 72,
      teamMembers: ['Devjoyti Ball', 'Vikramaditya Roy', 'Rohan Chatterjee'],
    },
    {
      organizationId: org1._id,
      projectCode: 'PRJ-202',
      name: 'NEXORA AI v2.4 Predictive Forecasting Engine',
      clientName: 'Internal Product R&D',
      manager: 'Gaurav Singh',
      priority: 'High',
      status: 'Active',
      startDate: '2026-11-01',
      deadline: '2027-01-15',
      budget: 950000,
      spent: 410000,
      progress: 58,
      teamMembers: ['Gaurav Singh', 'Deepmanshu Raj', 'Devjoyti Ball'],
    },
    {
      organizationId: org1._id,
      projectCode: 'PRJ-203',
      name: 'MedVista Cold-Chain Compliance Integration',
      clientName: 'MedVista Diagnostics Chain (Demo)',
      manager: 'Deepmanshu Raj',
      priority: 'Medium',
      status: 'Completed',
      startDate: '2026-09-01',
      deadline: '2026-11-25',
      budget: 620000,
      spent: 585000,
      progress: 100,
      teamMembers: ['Deepmanshu Raj', 'Ananya Sen'],
    },
  ]);

  await models.Task.insertMany([
    { organizationId: org1._id, projectId: projects[0]._id, projectName: projects[0].name, title: 'Configure RFID Edge MQTT Broker Cluster', assignee: 'Devjoyti Ball', priority: 'Critical', stage: 'In Progress', dueDate: '2026-12-09', loggedHours: 14, estimatedHours: 20, domain: 'project' },
    { organizationId: org1._id, projectId: projects[0]._id, projectName: projects[0].name, title: 'ERP Automated Goods-Receipt Webhook Sync', assignee: 'Vikramaditya Roy', priority: 'High', stage: 'Review', dueDate: '2026-12-07', loggedHours: 11, estimatedHours: 12, domain: 'project' },
    { organizationId: org1._id, projectId: projects[1]._id, projectName: projects[1].name, title: 'Organization-Scoped Anomaly Detection Guardrails', assignee: 'Deepmanshu Raj', priority: 'High', stage: 'To Do', dueDate: '2026-12-16', loggedHours: 3, estimatedHours: 16, domain: 'project' },
    { organizationId: org1._id, projectId: projects[1]._id, projectName: projects[1].name, title: 'Executive PDF Financial Statement Exporter', assignee: 'Gaurav Singh', priority: 'Medium', stage: 'Done', dueDate: '2026-12-01', loggedHours: 10, estimatedHours: 10, domain: 'project' },
    // Manufacturing Work Orders & BOMs
    {
      organizationId: org1._id,
      projectName: 'Durgapur Assembly Line A1',
      title: 'WO-701: Assemble 60x NexEdge IoT Telemetry Gateways',
      description: 'SMT PCB assembly, industrial aluminum enclosure sealing, and burn-in QA test',
      assignee: 'Rohan Chatterjee',
      priority: 'High',
      stage: 'In Progress',
      dueDate: '2026-12-11',
      loggedHours: 26,
      estimatedHours: 40,
      domain: 'manufacturing',
      batchSize: 60,
      qualityStatus: 'Pending QC',
      bomItems: [
        { material: 'ARM Cortex-M7 Industrial SoC Module', qtyRequired: 60, unitCost: 9200 },
        { material: 'IP67 Die-Cast Aluminum Chassis', qtyRequired: 60, unitCost: 3400 },
        { material: 'LoRaWAN + 5G Sub-6GHz Antenna Array', qtyRequired: 120, unitCost: 1850 },
      ],
    },
    {
      organizationId: org1._id,
      projectName: 'Durgapur Assembly Line B2',
      title: 'WO-702: Calibrate 120x SmartTemp Cold-Chain Nodes',
      description: 'NIST-traceable thermal chamber calibration & lithium cell encapsulation',
      assignee: 'Rohan Chatterjee',
      priority: 'Medium',
      stage: 'Done',
      dueDate: '2026-11-29',
      loggedHours: 32,
      estimatedHours: 32,
      domain: 'manufacturing',
      batchSize: 120,
      qualityStatus: 'Passed QC',
      bomItems: [
        { material: 'Digital Precision Thermistor Probe', qtyRequired: 120, unitCost: 1150 },
        { material: '3.6V Li-SOCl2 Long-Life Industrial Battery', qtyRequired: 120, unitCost: 890 },
      ],
    },
  ]);

  // Marketing Campaigns
  await models.Campaign.insertMany([
    { organizationId: org1._id, name: 'Q4 Enterprise ERP Modernization Wave', channel: 'LinkedIn B2B', segment: 'Manufacturing & Logistics CXOs', budget: 160000, spent: 118000, impressions: 94500, clicks: 4820, leadsGenerated: 168, conversions: 29, roiPercent: 340, status: 'Active' },
    { organizationId: org1._id, name: 'NEXORA AI Financial Copilot Executive Webinar', channel: 'Product Webinar', segment: 'CFOs & Finance Controllers', budget: 65000, spent: 54000, impressions: 38200, clicks: 2910, leadsGenerated: 142, conversions: 22, roiPercent: 410, status: 'Active' },
    { organizationId: org1._id, name: 'GST & Automated e-Invoicing Drip Sequence', channel: 'Email Automation', segment: 'Mid-Market Operations Heads', budget: 35000, spent: 28000, impressions: 62000, clicks: 5190, leadsGenerated: 96, conversions: 18, roiPercent: 295, status: 'Completed' },
  ]);

  // Documents (with extracted text for AI Document Intelligence!)
  await models.Document.insertMany([
    {
      organizationId: org1._id,
      title: 'FY 2026-27 Q3 Enterprise Master Service Agreement — Eastern Steel',
      fileName: 'Eastern_Steel_MSA_2026.pdf',
      category: 'Contracts',
      version: 'v2.1',
      accessLevel: 'Management Only',
      sizeBytes: 428500,
      uploadedBy: 'Gaurav Singh',
      extractedText: 'Master Service Agreement between DDG Synergy Technologies Pvt. Ltd. and Eastern Precision Steel Corp. Total contract value INR 18,70,300 inclusive of 18% GST. Uptime SLA commitment: 99.95% monthly availability. Payment terms: 70% upfront upon hardware delivery, 30% within 30 days of UAT sign-off. Penalty clause capped at 5% of quarterly subscription.',
      aiSummary: 'Enterprise MSA worth INR 18.70 Lakhs with Eastern Precision Steel Corp featuring a 99.95% uptime SLA and 70/30 milestone billing.',
      tags: ['MSA', 'Enterprise', 'SLA'],
    },
    {
      organizationId: org1._id,
      title: 'Data Security & Workspace Isolation Policy',
      fileName: 'NEXORA_Security_SOP_v3.pdf',
      category: 'SOP & Engineering',
      version: 'v3.0',
      accessLevel: 'Organization-Wide',
      sizeBytes: 312000,
      uploadedBy: 'Devjoyti Ball',
      extractedText: 'Standard Operating Procedure for Data Security: every business record belongs to exactly one organization and can only be opened by a member of that organization. Passwords are stored only as salted one-way hashes on managed servers. Sessions expire automatically and are renewed securely. Each user is assigned a single business role, and every privileged action is written to an immutable audit trail that administrators can review.',
      aiSummary: 'Security governance policy covering organization-level data isolation, hashed credentials, secure sessions, role-based permissions and audit logging.',
      tags: ['Security', 'Access Control', 'Compliance'],
    },
    {
      organizationId: org1._id,
      title: 'Q3 Financial Audit & Cash Flow Reserve Report',
      fileName: 'Q3_Financial_Reserve_Audit.pdf',
      category: 'Financial',
      version: 'v1.4',
      accessLevel: 'Confidential',
      sizeBytes: 518000,
      uploadedBy: 'Deepmanshu Raj',
      extractedText: 'Consolidated 6-month revenue stands at INR 1,28,40,000 against total operating expenditure of INR 76,16,500, yielding a net operating profit of INR 52,23,500 (40.68% net margin). Cash reserves in HDFC Corporate Operating Account equal INR 84,50,000. Recommendation: Reallocate INR 4.5 Lakhs from spot GPU instances to reserved annual cloud capacity.',
      aiSummary: 'Six-month revenue reached INR 1.28 Cr with INR 52.23 Lakhs net profit (40.7% margin) and INR 84.5 Lakhs cash reserve.',
      tags: ['Audit', 'Finance', 'Q3'],
    },
  ]);

  // Support Tickets
  await models.SupportTicket.insertMany([
    {
      organizationId: org1._id,
      ticketNumber: 'TKT-9041',
      subject: 'RFID Bulk Batch Sync Latency on Warehouse Dock #3',
      customerName: 'Eastern Precision Steel Corp (Demo)',
      customerEmail: 'smalhotra@epsc-demo.in',
      category: 'Technical Issue',
      priority: 'High',
      status: 'In Progress',
      assignedTo: 'Devjoyti Ball',
      slaHours: 4,
      messages: [
        { sender: 'Siddharth Malhotra', body: 'When scanning 200+ pallets simultaneously on Dock #3, the stock update takes around 9 seconds.', isInternal: false },
        { sender: 'Devjoyti Ball', body: 'Reworked the batch update; scan latency has dropped to under half a second in testing. Applying the fix tonight.', isInternal: false },
      ],
    },
    {
      organizationId: org1._id,
      ticketNumber: 'TKT-9042',
      subject: 'Request GST Credit Note Split for Invoice INV-2026-903',
      customerName: 'Bharat Heavy Logistics Ltd. (Demo)',
      customerEmail: 'riyer@bhl-demo.in',
      category: 'Billing & Invoice',
      priority: 'Medium',
      status: 'Open',
      assignedTo: 'Deepmanshu Raj',
      slaHours: 12,
      messages: [{ sender: 'Rajeshwari Iyer', body: 'Please split state GSTIN billing across our Karnataka and Maharashtra branches.', isInternal: false }],
    },
    {
      organizationId: org1._id,
      ticketNumber: 'TKT-9039',
      subject: 'Role Permission Setup for External Auditors',
      customerName: 'Kaveri FinServe Holdings (Demo)',
      customerEmail: 'amenon@kaverifin-demo.in',
      category: 'Onboarding',
      priority: 'Low',
      status: 'Resolved',
      assignedTo: 'Gaurav Singh',
      slaHours: 24,
      messages: [{ sender: 'Gaurav Singh', body: 'Configured read-only Accountant role scope and shared security guide.', isInternal: false }],
    },
  ]);

  // Notifications & Collaboration Announcements / Meetings
  await models.Notification.insertMany([
    {
      organizationId: org1._id,
      kind: 'Announcement',
      title: 'Q4 Enterprise Sprint & Annual Audit Readiness',
      message: 'All department heads please finalize December procurement approvals and inventory reconciliation before 20 December 2026.',
      authorName: 'Gaurav Singh',
      department: 'All Departments',
      replies: [{ authorName: 'Deepmanshu Raj', message: 'Finance ledger reconciliation is 95% complete ahead of schedule.' }],
    },
    {
      organizationId: org1._id,
      kind: 'Meeting',
      title: 'Architecture Review with Project Supervisor & Stakeholders',
      message: 'Live walkthrough of NEXORA AI forecasting, access control and cloud deployment.',
      authorName: 'Devjoyti Ball',
      department: 'Engineering & AI',
      eventDate: '2026-12-15 11:00 AM',
    },
    {
      organizationId: org1._id,
      kind: 'Alert',
      title: 'Low Inventory Threshold Triggered (3 SKUs)',
      message: 'NXR-RFID-210 (9 left), NXR-SNS-105 (12 left), and NXR-PRN-330 (0 left) are below reorder levels.',
      authorName: 'NEXORA AI Monitor',
      department: 'Supply Chain & Manufacturing',
      link: '/app/inventory',
    },
    {
      organizationId: org1._id,
      kind: 'Approval',
      title: 'Purchase Order PO-2026-884 Awaiting Sign-Off',
      message: 'OptiWave Photonics PO worth INR 6,51,360 requires Executive approval.',
      authorName: 'Rohan Chatterjee',
      department: 'Finance & Compliance',
      link: '/app/procurement',
    },
  ]);

  // Subscription & Billing History
  await models.Subscription.create({
    organizationId: org1._id,
    plan: 'enterprise',
    billingCycle: 'annual',
    gateway: 'razorpay',
    amount: 99999,
    currency: 'INR',
    status: 'active',
    billingHistory: [
      {
        invoiceId: 'SUB-INV-2026-001',
        gatewayOrderId: 'order_NxrEnt2026Q1',
        gatewayPaymentId: 'pay_NxrVerified9981',
        plan: 'enterprise',
        amount: 99999,
        currency: 'INR',
        paidAt: new Date('2026-04-01'),
        status: 'Paid',
      },
    ],
  });

  // Seed Secondary Organization (org2) minimal distinct data so switching organizations proves 100% tenant isolation!
  await models.Customer.create({
    organizationId: org2._id,
    customerCode: 'APX-101',
    name: 'Vikram Sethi',
    company: 'MetroMart Superstores India (Demo)',
    email: 'vsethi@metromart-demo.in',
    segment: 'Enterprise',
    city: 'Mumbai',
    lifetimeValue: 5400000,
    status: 'Active',
  });
  await models.Transaction.create({
    organizationId: org2._id,
    txCode: 'APX-GL-01',
    date: '2026-11-25',
    type: 'Income',
    category: 'Retail Distribution',
    description: 'November Western Region Omnichannel Settlement',
    amount: 4250000,
  });
  await models.Subscription.create({
    organizationId: org2._id,
    plan: 'professional',
    billingCycle: 'monthly',
    gateway: 'stripe',
    amount: 9999,
    currency: 'INR',
    status: 'active',
  });

  await models.AuditLog.create({
    organizationId: org1._id,
    actorId: gaurav._id,
    actorName: 'Gaurav Singh',
    actorRole: 'Organization Owner',
    action: 'ORGANIZATION_INITIALIZED',
    module: 'system',
    details: 'Initialized the NEXORA workspace with access policies and demonstration records.',
  });

  console.log('[NEXORA Seed] Multi-tenant seed completed successfully.');
}

module.exports = { seedIfEmpty };
