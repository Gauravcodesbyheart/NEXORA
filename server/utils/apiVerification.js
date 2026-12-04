/**
 * NEXORA End-to-End API, Multi-Tenancy, RBAC, AI & Export Verification Suite
 */
const BASE = 'http://127.0.0.1:5000/api/v1';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : await res.arrayBuffer();
  return { status: res.status, contentType, body };
}

async function runTests() {
  const results = [];
  const check = (id, name, cond, detail = '') => {
    results.push({ id, name, passed: Boolean(cond), detail });
    if (!cond) throw new Error(`FAILED [${id}] ${name}: ${detail}`);
  };

  // T1: Health check
  const health = await fetch('http://127.0.0.1:5000/api/health').then((r) => r.json());
  check('T1', 'Health Endpoint & Uptime', health.status === 'healthy', JSON.stringify(health));

  // T2: Invalid Login rejected
  const badLogin = await req('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@nexora.io', password: 'WrongPassword123' }),
  });
  check('T2', 'Reject Invalid Credentials (401)', badLogin.status === 401);

  // T3: Valid Login as Gaurav Singh (Organization Owner)
  const login = await req('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@nexora.io', password: 'Nexora@2026' }),
  });
  check('T3', 'Login with Valid Credentials & JWT Issuance', login.status === 200 && Boolean(login.body.accessToken));
  const token = login.body.accessToken;
  const org1Id = login.body.organization._id;
  const org2Id = login.body.organizations.find((o) => o._id !== org1Id)?._id;
  const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'x-organization-id': org1Id };

  // T4: Executive Dashboard KPIs
  const dash = await req('/dashboard', { headers: authHeaders });
  check('T4', 'Executive Dashboard Real Aggregation', dash.status === 200 && dash.body.kpis.totalRevenue > 0);

  // T5: Verify all 14 ERP Modules Read Endpoints
  const endpoints = [
    '/employees',
    '/departments',
    '/attendance',
    '/leaves',
    '/payroll',
    '/customers',
    '/leads',
    '/finance/transactions',
    '/finance/expenses',
    '/finance/accounts',
    '/finance/payments',
    '/inventory/products',
    '/inventory/warehouses',
    '/inventory/movements',
    '/sales/orders',
    '/sales/invoices',
    '/procurement/suppliers',
    '/procurement/purchase-orders',
    '/projects',
    '/tasks',
    '/manufacturing/work-orders',
    '/marketing/campaigns',
    '/documents',
    '/support/tickets',
    '/notifications',
    '/analytics/overview',
    '/subscriptions/current',
  ];
  for (const ep of endpoints) {
    const r = await req(ep, { headers: authHeaders });
    check(`MOD_${ep}`, `GET ${ep}`, r.status === 200);
  }

  // T6: Real CRUD Creation + Update + Soft Delete on CRM Lead
  const createdLead = await req('/leads', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      title: 'Automated E2E Verification Deal',
      contactName: 'Test Buyer',
      company: 'TestCorp India',
      email: 'buyer@testcorp.in',
      estimatedValue: 320000,
    }),
  });
  check('T6_CREATE', 'Create CRM Lead Record', createdLead.status === 201 && createdLead.body.data._id);
  const leadId = createdLead.body.data._id;

  const updatedLead = await req(`/leads/${leadId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ stage: 'Negotiation', probability: 85 }),
  });
  check('T6_UPDATE', 'Update CRM Lead Stage', updatedLead.status === 200 && updatedLead.body.data.stage === 'Negotiation');

  const deletedLead = await req(`/leads/${leadId}`, { method: 'DELETE', headers: authHeaders });
  check('T6_DELETE', 'Soft Delete CRM Lead', deletedLead.status === 200);

  // T7: Multi-Tenant Data Isolation Verification (Org 1 vs Org 2)
  const org1Cust = await req('/customers', { headers: authHeaders });
  const org2Cust = await req('/customers', {
    headers: { Authorization: `Bearer ${token}`, 'x-organization-id': org2Id },
  });
  check(
    'T7_ISOLATION',
    'Strict Multi-Tenant Data Isolation Between Org 1 & Org 2',
    org1Cust.body.total !== org2Cust.body.total && org2Cust.body.data[0]?.customerCode === 'APX-101'
  );

  // T8: NEXORA AI Conversational Assistant & Report Generation
  const aiChat = await req('/ai/chat', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ message: 'Which products have low inventory and what is our monthly revenue?' }),
  });
  check('T8_AI_CHAT', 'NEXORA AI Grounded Copilot Response', aiChat.status === 200 && aiChat.body.reply.length > 50);

  const aiRep = await req('/ai/report', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ reportType: 'monthly_business' }),
  });
  check('T8_AI_REPORT', 'NEXORA AI Executive Report Synthesizer', aiRep.status === 200 && aiRep.body.data.highlights.length > 0);

  // T9: PDF Invoice & Excel Analytics Binary Exports
  const invList = await req('/sales/invoices', { headers: authHeaders });
  const firstInvId = invList.body.data[0]._id;
  const pdfRes = await req(`/sales/invoices/${firstInvId}/pdf`, { headers: authHeaders });
  check('T9_PDF', 'Automated PDFKit Tax Invoice Stream', pdfRes.status === 200 && pdfRes.contentType.includes('pdf'));

  const xlsxRes = await req('/analytics/export/excel', { headers: authHeaders });
  check('T9_XLSX', 'ExcelJS Multi-Sheet Analytics Export', xlsxRes.status === 200 && xlsxRes.body.byteLength > 1000);

  // T10: Emoji Zero-Tolerance Source Scan across Client & Server
  const fs = require('fs');
  const path = require('path');
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  function scanDir(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'uploads' || entry.name === 'data') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scanDir(full);
      else if (/\.(js|jsx|ts|tsx|css|html)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        if (emojiRegex.test(content)) {
          throw new Error(`Emoji detected in ${full}`);
        }
      }
    }
  }
  scanDir(path.join(__dirname, '..', '..', 'client', 'src'));
  scanDir(path.join(__dirname, '..'));
  check('T10_NO_EMOJI', 'Zero Emojis Across Entire Codebase', true);

  console.log(`\nALL ${results.length} AUTOMATED E2E VERIFICATION CHECKS PASSED SUCCESSFULLY!`);
}

runTests().catch((err) => {
  console.error('VERIFICATION ERROR:', err);
  process.exit(1);
});
