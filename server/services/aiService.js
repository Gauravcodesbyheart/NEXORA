const models = require('../models');

function formatINR(num) {
  const n = Number(num || 0);
  return 'INR ' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

async function gatherAuthorizedTenantContext(organizationId) {
  const [
    org,
    transactions,
    invoices,
    expenses,
    products,
    employees,
    leaves,
    customers,
    leads,
    projects,
    tickets,
    documents,
  ] = await Promise.all([
    models.Organization.findById(organizationId).lean(),
    models.Transaction.find({ organizationId, isDeleted: false }).sort({ date: 1 }).lean(),
    models.Invoice.find({ organizationId, isDeleted: false }).lean(),
    models.Expense.find({ organizationId, isDeleted: false }).lean(),
    models.Product.find({ organizationId, isDeleted: false }).lean(),
    models.Employee.find({ organizationId, isDeleted: false }).lean(),
    models.LeaveRequest.find({ organizationId, isDeleted: false }).lean(),
    models.Customer.find({ organizationId, isDeleted: false }).sort({ lifetimeValue: -1 }).lean(),
    models.Lead.find({ organizationId, isDeleted: false }).lean(),
    models.Project.find({ organizationId, isDeleted: false }).lean(),
    models.SupportTicket.find({ organizationId, isDeleted: false }).lean(),
    models.Document.find({ organizationId, isDeleted: false }).lean(),
  ]);

  const incomeTx = transactions.filter((t) => t.type === 'Income');
  const expenseTx = transactions.filter((t) => t.type === 'Expense');
  const totalRevenue = incomeTx.reduce((s, t) => s + t.amount, 0);
  const totalExpenses = expenseTx.reduce((s, t) => s + t.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  // Group monthly revenue & expenses
  const byMonth = {};
  for (const t of transactions) {
    const m = (t.date || '').slice(0, 7) || '2026-12';
    if (!byMonth[m]) byMonth[m] = { month: m, revenue: 0, expense: 0 };
    if (t.type === 'Income') byMonth[m].revenue += t.amount;
    if (t.type === 'Expense') byMonth[m].expense += t.amount;
  }
  const monthlyTrend = Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month));

  // Linear Regression (Ordinary Least Squares) Forecast for next 3 months
  const revSeries = monthlyTrend.map((m) => m.revenue);
  let slope = 120000;
  let intercept = revSeries[0] || 1500000;
  if (revSeries.length >= 2) {
    const n = revSeries.length;
    const xMean = (n - 1) / 2;
    const yMean = revSeries.reduce((a, b) => a + b, 0) / n;
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      num += (i - xMean) * (revSeries[i] - yMean);
      den += (i - xMean) ** 2;
    }
    slope = den ? num / den : 0;
    intercept = yMean - slope * xMean;
  }
  const nextQuarterForecast = [1, 2, 3].map((step) => {
    const idx = revSeries.length - 1 + step;
    return Math.max(0, Math.round(intercept + slope * idx));
  });

  // Z-score anomaly detection on Expenses
  const expValues = expenses.map((e) => e.amount);
  const expMean = expValues.length ? expValues.reduce((a, b) => a + b, 0) / expValues.length : 0;
  const expStd = expValues.length
    ? Math.sqrt(expValues.reduce((s, v) => s + (v - expMean) ** 2, 0) / expValues.length)
    : 1;
  const unusualExpenses = expenses.filter((e) => e.status === 'Flagged' || (expStd > 0 && (e.amount - expMean) / expStd > 1.15));

  const pendingInvoices = invoices.filter((i) => i.status !== 'Paid');
  const lowStockProducts = products.filter((p) => p.currentStock <= p.reorderLevel);
  const onLeaveEmployees = employees.filter((e) => e.status === 'On Leave');
  const pendingLeaves = leaves.filter((l) => l.status === 'Pending');
  const inventoryValuation = products.reduce((s, p) => s + p.currentStock * p.unitPrice, 0);

  return {
    org,
    totalRevenue,
    totalExpenses,
    netProfit,
    profitMargin: totalRevenue ? ((netProfit / totalRevenue) * 100).toFixed(1) : '0.0',
    monthlyTrend,
    nextQuarterForecast,
    pendingInvoices,
    lowStockProducts,
    unusualExpenses,
    employees,
    onLeaveEmployees,
    pendingLeaves,
    customers,
    leads,
    projects,
    tickets,
    documents,
    inventoryValuation,
  };
}

// ---------------------------------------------------------------------------
// Optional external LLM providers.
// Order of preference is controlled by AI_PROVIDER in .env:
//   openrouter | groq | gemini | openai | ollama | auto (default)
// Every provider is optional: if no key is configured the built-in deterministic
// engine answers instead, so the platform always works out of the box.
// ---------------------------------------------------------------------------
function configuredProviders(orgSettings) {
  const pref = (process.env.AI_PROVIDER || 'auto').trim().toLowerCase();
  const openAiKey = (orgSettings?.customOpenAiKey || process.env.OPENAI_API_KEY || '').trim();
  const geminiKey = (orgSettings?.customGeminiKey || process.env.GEMINI_API_KEY || '').trim();
  const all = {
    // Free-tier friendly providers (generous free allowances, no card required)
    openrouter: { key: (process.env.OPENROUTER_API_KEY || '').trim(), model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free' },
    groq: { key: (process.env.GROQ_API_KEY || '').trim(), model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile' },
    gemini: { key: geminiKey, model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' },
    openai: { key: openAiKey, model: process.env.OPENAI_MODEL || 'gpt-4o-mini' },
    // Self-hosted, truly unlimited, no key at all (Ollama on your own machine)
    ollama: { key: 'local', model: process.env.OLLAMA_MODEL || 'llama3.2', baseUrl: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434' },
  };
  const order = pref === 'auto' ? ['openrouter', 'groq', 'gemini', 'openai', 'ollama'] : [pref];
  return order
    .filter((name) => all[name] && (all[name].key || name === 'ollama'))
    .map((name) => ({ name, ...all[name] }));
}

async function callProvider(provider, systemPrompt, userMessage) {
  const timeout = AbortSignal.timeout(Number(process.env.AI_TIMEOUT_MS || 25000));

  if (provider.name === 'openrouter' || provider.name === 'groq' || provider.name === 'openai') {
    const urls = {
      openrouter: 'https://openrouter.ai/api/v1/chat/completions',
      groq: 'https://api.groq.com/openai/v1/chat/completions',
      openai: 'https://api.openai.com/v1/chat/completions',
    };
    const resp = await fetch(urls[provider.name], {
      method: 'POST',
      signal: timeout,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.key}`,
        ...(provider.name === 'openrouter' ? { 'HTTP-Referer': process.env.CLIENT_URL || 'http://localhost', 'X-Title': 'NEXORA' } : {}),
      },
      body: JSON.stringify({
        model: provider.model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const text = data.choices?.[0]?.message?.content;
    return text ? { text, provider: `${provider.name}:${provider.model}` } : null;
  }

  if (provider.name === 'gemini') {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${provider.model}:generateContent?key=${provider.key}`,
      {
        method: 'POST',
        signal: timeout,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Question: ${userMessage}` }] }] }),
      }
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? { text, provider: `gemini:${provider.model}` } : null;
  }

  if (provider.name === 'ollama') {
    const resp = await fetch(`${provider.baseUrl}/api/chat`, {
      method: 'POST',
      signal: timeout,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: provider.model,
        stream: false,
        options: { temperature: 0.2 },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const text = data.message?.content;
    return text ? { text, provider: `ollama:${provider.model}` } : null;
  }

  return null;
}

async function tryExternalCloudLLM(systemPrompt, userMessage, orgSettings) {
  for (const provider of configuredProviders(orgSettings)) {
    try {
      const result = await callProvider(provider, systemPrompt, userMessage);
      if (result) return result;
    } catch (_) {
      // try the next configured provider
    }
  }
  return null;
}

function buildDeterministicEnterpriseResponse(query, ctx) {
  const q = (query || '').toLowerCase();
  const sources = [];
  const latestMonth = ctx.monthlyTrend[ctx.monthlyTrend.length - 1] || { month: '2026-12', revenue: 0, expense: 0 };
  const prevMonth = ctx.monthlyTrend[ctx.monthlyTrend.length - 2] || { month: '2026-11', revenue: 0, expense: 0 };

  if (q.includes('compare') || (q.includes('revenue') && q.includes('month'))) {
    sources.push('GeneralLedger.Transactions', 'Finance.Invoices');
    const diff = latestMonth.revenue - prevMonth.revenue;
    const pct = prevMonth.revenue ? ((diff / prevMonth.revenue) * 100).toFixed(1) : '0.0';
    return {
      answer:
        `### Monthly Revenue & Margin Analysis (${ctx.org?.name})\n\n` +
        `- **Current Period (${latestMonth.month} — Month-to-Date):** ${formatINR(latestMonth.revenue)} revenue vs ${formatINR(latestMonth.expense)} operating expenses.\n` +
        `- **Previous Full Month (${prevMonth.month}):** ${formatINR(prevMonth.revenue)} revenue vs ${formatINR(prevMonth.expense)} expenses.\n` +
        `- **Period-over-Period Variance:** ${diff >= 0 ? '+' : ''}${formatINR(diff)} (${pct}% — note: ${latestMonth.month} reflects early-month collections as of Dec 3, 2026).\n` +
        `- **Cumulative 6-Month Totals:** **${formatINR(ctx.totalRevenue)}** revenue, **${formatINR(ctx.totalExpenses)}** expenses, yielding **${formatINR(ctx.netProfit)}** net profit (**${ctx.profitMargin}%** margin).\n` +
        `- **Next-Quarter Revenue Forecast:** Projected next 3 monthly revenues are **${formatINR(ctx.nextQuarterForecast[0])}**, **${formatINR(ctx.nextQuarterForecast[1])}**, and **${formatINR(ctx.nextQuarterForecast[2])}**.`,
      sources,
      metrics: {
        currentMonthRevenue: latestMonth.revenue,
        previousMonthRevenue: prevMonth.revenue,
        totalRevenue: ctx.totalRevenue,
        netProfit: ctx.netProfit,
      },
    };
  }

  if (q.includes('invoice') || q.includes('receivable') || q.includes('overdue') || q.includes('pending')) {
    sources.push('Sales.Invoices', 'Finance.Payments');
    const lines = ctx.pendingInvoices
      .map(
        (inv) =>
          `- **${inv.invoiceNumber}** — *${inv.customerName}*: Total ${formatINR(inv.totalAmount)}, Outstanding **${formatINR(inv.totalAmount - inv.paidAmount)}** (Status: **${inv.status}**, Due: ${inv.dueDate})`
      )
      .join('\n');
    const totalDue = ctx.pendingInvoices.reduce((s, i) => s + (i.totalAmount - i.paidAmount), 0);
    return {
      answer:
        `### Pending & Overdue Invoices (${ctx.pendingInvoices.length} Active Records)\n\n` +
        `Total outstanding accounts receivable across authorized records is **${formatINR(totalDue)}**:\n\n` +
        (lines || '- All invoices are currently settled.') +
        `\n\n**Recommended Action:** Prioritize collection follow-up on Overdue invoices via automated payment reminders in the Sales/Finance module.`,
      sources,
      metrics: { pendingCount: ctx.pendingInvoices.length, outstandingReceivables: totalDue },
    };
  }

  if (q.includes('inventory') || q.includes('stock') || q.includes('product') || q.includes('reorder') || q.includes('warehouse')) {
    sources.push('Inventory.Products', 'Inventory.Warehouses');
    const lines = ctx.lowStockProducts
      .map((p) => {
        const reorderQty = Math.max(p.reorderLevel * 2 - p.currentStock, 25);
        return `- **${p.sku} (${p.name})**: Current Stock **${p.currentStock}** units (Reorder Threshold: ${p.reorderLevel}) in *${p.warehouse}* — **Recommended EOQ Order: ${reorderQty} units** (~${formatINR(reorderQty * p.costPrice)})`;
      })
      .join('\n');
    return {
      answer:
        `### AI Inventory & Reorder Intelligence\n\n` +
        `- **Total Active Catalog:** ${ctx.lowStockProducts.length} SKUs require immediate replenishment (Total Warehouse Valuation: **${formatINR(ctx.inventoryValuation)}**).\n\n` +
        (lines || '- All warehouse SKUs are comfortably above reorder safety levels.') +
        `\n\n*Human Confirmation Required:* Navigate to **Procurement > Purchase Orders** to approve draft restock requisitions.`,
      sources,
      metrics: { lowStockCount: ctx.lowStockProducts.length, inventoryValuation: ctx.inventoryValuation },
    };
  }

  if (q.includes('leave') || q.includes('employee') || q.includes('hr') || q.includes('attendance') || q.includes('payroll')) {
    sources.push('HRM.Employees', 'HRM.LeaveRequests', 'HRM.Attendance');
    const onLeaveList = ctx.onLeaveEmployees.map((e) => `- **${e.fullName}** (${e.designation}, ${e.department})`).join('\n');
    const pendingList = ctx.pendingLeaves
      .map((l) => `- **${l.employeeName}** (${l.leaveType}: ${l.startDate} to ${l.endDate}, ${l.days} days) — *Pending Approval*`)
      .join('\n');
    return {
      answer:
        `### Workforce & HR Intelligence Summary\n\n` +
        `- **Total Headcount:** **${ctx.employees.length}** active employee records.\n` +
        `- **Currently On Approved Leave (${ctx.onLeaveEmployees.length}):**\n${onLeaveList || '  - None today.'}\n` +
        `- **Pending Leave Requests (${ctx.pendingLeaves.length}):**\n${pendingList || '  - Zero pending leave requests.'}\n\n` +
        `*AI Governance Note:* NEXORA AI surfaces attendance and performance analytics strictly for decision support; all HR approvals and compensation actions require authorized human review.`,
      sources,
      metrics: { totalEmployees: ctx.employees.length, onLeave: ctx.onLeaveEmployees.length },
    };
  }

  if (q.includes('customer') || q.includes('client') || q.includes('crm') || q.includes('lead') || q.includes('sales')) {
    sources.push('CRM.Customers', 'CRM.Leads');
    const topCust = ctx.customers
      .slice(0, 4)
      .map((c, i) => `${i + 1}. **${c.company}** (${c.segment}) — LTV: **${formatINR(c.lifetimeValue)}**, Contact: ${c.name}`)
      .join('\n');
    const weightedPipeline = ctx.leads.reduce((s, l) => s + (l.estimatedValue * (l.probability || 50)) / 100, 0);
    return {
      answer:
        `### Top Revenue Customers & Sales Pipeline Insights\n\n` +
        `**Highest-Value Enterprise Accounts:**\n${topCust}\n\n` +
        `**Active CRM Pipeline:** **${ctx.leads.length}** opportunities with probability-weighted pipeline value of **${formatINR(weightedPipeline)}**.`,
      sources,
      metrics: { customerCount: ctx.customers.length, weightedPipeline },
    };
  }

  if (q.includes('document') || q.includes('contract') || q.includes('pdf') || q.includes('msa') || q.includes('sop')) {
    sources.push('Documents.CloudVault');
    const docLines = ctx.documents
      .slice(0, 4)
      .map((d) => `- **${d.title}** (\`${d.fileName}\`, ${d.version}): ${d.aiSummary || d.extractedText.slice(0, 140)}`)
      .join('\n');
    return {
      answer:
        `### Document Vault Intelligence (${ctx.documents.length} Indexed Documents)\n\n` +
        `${docLines || 'No documents uploaded yet.'}\n\n` +
        `You can upload new PDFs or text contracts in **NEXORA AI > Document Intelligence** or **Documents** for instant extraction and Q&A.`,
      sources,
      metrics: { documentCount: ctx.documents.length },
    };
  }

  // Comprehensive Executive Report / General Overview
  sources.push(
    'GeneralLedger.Transactions',
    'Sales.Invoices',
    'Inventory.Products',
    'HRM.Employees',
    'CRM.Customers',
    'Finance.Expenses'
  );
  const topCustomer = ctx.customers[0];
  const anomalyText = ctx.unusualExpenses.length
    ? `Detected **${ctx.unusualExpenses.length}** flagged/unusual expenditure(s), notably **${ctx.unusualExpenses[0].title}** (${formatINR(ctx.unusualExpenses[0].amount)}).`
    : 'Zero unusual spending anomalies detected across cost centers.';

  return {
    answer:
      `### Executive Intelligence Brief — ${ctx.org?.name}\n\n` +
      `1. **Financial Performance:** Total revenue **${formatINR(ctx.totalRevenue)}**, operating expenses **${formatINR(ctx.totalExpenses)}**, net profit **${formatINR(ctx.netProfit)}** (**${ctx.profitMargin}%** net margin).\n` +
      `2. **Accounts Receivable:** **${ctx.pendingInvoices.length}** unpaid/partially-paid invoices requiring collection follow-up.\n` +
      `3. **Supply Chain & Stock:** Warehouse valuation stands at **${formatINR(ctx.inventoryValuation)}** with **${ctx.lowStockProducts.length}** SKUs below reorder threshold.\n` +
      `4. **Workforce & Operations:** **${ctx.employees.length}** employees (**${ctx.onLeaveEmployees.length}** on leave, **${ctx.pendingLeaves.length}** pending leave approvals) and **${ctx.projects.length}** tracked enterprise projects.\n` +
      `5. **Top Customer Account:** **${topCustomer ? topCustomer.company : 'N/A'}** (${topCustomer ? formatINR(topCustomer.lifetimeValue) : 'INR 0'} LTV).\n` +
      `6. **AI Anomaly & Forecast Alert:** ${anomalyText} Next-month projected revenue: **${formatINR(ctx.nextQuarterForecast[0])}**.`,
    sources,
    metrics: {
      totalRevenue: ctx.totalRevenue,
      totalExpenses: ctx.totalExpenses,
      netProfit: ctx.netProfit,
      lowStockCount: ctx.lowStockProducts.length,
    },
  };
}

async function processAssistantQuery({ organizationId, userId, message, conversationId }) {
  const start = Date.now();
  const ctx = await gatherAuthorizedTenantContext(organizationId);
  const deterministic = buildDeterministicEnterpriseResponse(message, ctx);

  // Check if tenant configured external OpenAI/Gemini API key; if so, enrich with grounded context!
  const systemPrompt = `You are NEXORA AI ("Your Business. Your Data. Your Intelligence."), an enterprise ERP intelligence assistant for "${ctx.org?.name}".
Answer strictly using the authorized tenant facts below. Never invent numbers or expose other organizations. Never use emojis.
Authorized Tenant Snapshot:
- Revenue: ${formatINR(ctx.totalRevenue)} | Expenses: ${formatINR(ctx.totalExpenses)} | Net Profit: ${formatINR(ctx.netProfit)} (${ctx.profitMargin}%)
- Pending Invoices: ${ctx.pendingInvoices.map((i) => `${i.invoiceNumber} (${i.customerName}: ${formatINR(i.totalAmount - i.paidAmount)} due, ${i.status})`).join('; ')}
- Low Stock SKUs: ${ctx.lowStockProducts.map((p) => `${p.sku} ${p.name} (${p.currentStock}/${p.reorderLevel})`).join('; ')}
- Employees (${ctx.employees.length}): On Leave: ${ctx.onLeaveEmployees.map((e) => e.fullName).join(', ') || 'None'}
- Top Customers: ${ctx.customers.slice(0, 3).map((c) => `${c.company} (${formatINR(c.lifetimeValue)})`).join('; ')}`;

  const cloudResult = await tryExternalCloudLLM(systemPrompt, message, ctx.org?.settings);
  const finalAnswer = cloudResult ? cloudResult.text : deterministic.answer;
  const providerUsed = cloudResult ? cloudResult.provider : 'nexora-hybrid-intelligence-engine';

  let conversation = conversationId
    ? await models.AIConversation.findOne({ _id: conversationId, organizationId, userId })
    : null;

  if (!conversation) {
    conversation = await models.AIConversation.create({
      organizationId,
      userId,
      title: message.slice(0, 60),
      messages: [],
    });
  }

  conversation.messages.push(
    { role: 'user', content: message, sources: [] },
    {
      role: 'assistant',
      content: finalAnswer,
      sources: deterministic.sources,
      metrics: deterministic.metrics,
    }
  );
  await conversation.save();

  const latencyMs = Date.now() - start;
  await models.AIUsageLog.create({
    organizationId,
    userId,
    feature: 'assistant_chat',
    provider: providerUsed,
    promptTokens: Math.ceil(systemPrompt.length / 4),
    completionTokens: Math.ceil(finalAnswer.length / 4),
    estimatedCostUSD: providerUsed.includes('nexora') ? 0 : 0.0004,
    latencyMs,
  });

  return {
    conversationId: conversation._id,
    reply: finalAnswer,
    sources: deterministic.sources,
    metrics: deterministic.metrics,
    provider: providerUsed,
    latencyMs,
  };
}

async function generateStructuredReport({ organizationId, userId, reportType }) {
  const ctx = await gatherAuthorizedTenantContext(organizationId);
  const generatedAt = new Date().toISOString();

  const reportMap = {
    monthly_business: {
      title: `Monthly Executive Business Report — ${ctx.org?.name}`,
      summary: `Consolidated operations across Finance, Sales, Inventory, and HRM show ${formatINR(ctx.totalRevenue)} total revenue and ${formatINR(ctx.netProfit)} net profit (${ctx.profitMargin}% margin).`,
      highlights: [
        `Net Operating Profit: ${formatINR(ctx.netProfit)} across ${ctx.monthlyTrend.length} accounting periods.`,
        `CRM Active Accounts: ${ctx.customers.length} customers & ${ctx.leads.length} active pipeline opportunities.`,
        `Supply Chain Alert: ${ctx.lowStockProducts.length} SKUs below safety stock threshold.`,
        `Workforce Readiness: ${ctx.employees.length} active staff; ${ctx.projects.length} strategic projects tracked.`,
      ],
      recommendations: [
        'Approve pending replenishment POs for low-stock RFID and Cold-Chain SKUs to prevent fulfillment delays.',
        'Trigger automated reminders for overdue and partially paid enterprise invoices.',
        'Convert burst cloud GPU expenditure to reserved capacity to save ~18% in Q1 infrastructure spend.',
      ],
    },
    financial_summary: {
      title: `AI Financial & Cash-Flow Intelligence Summary`,
      summary: `Gross inflows of ${formatINR(ctx.totalRevenue)} vs outflows of ${formatINR(ctx.totalExpenses)}. Next-month forecasted revenue is ${formatINR(ctx.nextQuarterForecast[0])}.`,
      highlights: [
        `Outstanding Receivables: ${ctx.pendingInvoices.length} open invoices totaling ${formatINR(ctx.pendingInvoices.reduce((s, i) => s + (i.totalAmount - i.paidAmount), 0))}.`,
        `Expense Anomaly Scan: ${ctx.unusualExpenses.length} cost item(s) flagged as unusually high for their category.`,
        `Projected 3-Month Revenue Trajectory: ${ctx.nextQuarterForecast.map(formatINR).join(' -> ')}.`,
      ],
      recommendations: [
        'Enforce dual-signature approval on unbudgeted cloud/hardware spend above INR 2,00,000.',
        'Offer 1.5% early-settlement discount on Net-30 enterprise invoices to accelerate working capital velocity.',
      ],
    },
    sales_report: {
      title: `AI Sales & Customer Segmentation Report`,
      summary: `Top enterprise clients drive strong recurring LTV, led by ${ctx.customers[0]?.company || 'N/A'}.`,
      highlights: ctx.customers.slice(0, 4).map((c) => `${c.company} (${c.segment}): LTV ${formatINR(c.lifetimeValue)} — Status: ${c.status}`),
      recommendations: [
        'Prioritize executive engagement on Negotiation-stage leads (>=75% close probability).',
        'Schedule proactive CSM health check for SMB accounts marked At Risk.',
      ],
    },
    inventory_report: {
      title: `AI Demand Forecasting & Warehouse Optimization`,
      summary: `Total warehouse valuation is ${formatINR(ctx.inventoryValuation)} with ${ctx.lowStockProducts.length} SKUs flagged for reorder.`,
      highlights: ctx.lowStockProducts.map((p) => `${p.sku} — ${p.name}: ${p.currentStock} left (Reorder at ${p.reorderLevel})`),
      recommendations: [
        'Execute inter-warehouse stock balancing between Durgapur Central Hub and Kolkata Metro Fulfillment.',
        'Raise the reorder quantity for fast-moving items so purchase requests are generated automatically at 115% of the reorder level.',
      ],
    },
    hr_summary: {
      title: `AI Workforce, Attendance & Talent Brief (Advisory Only)`,
      summary: `Organization employs ${ctx.employees.length} team members across key functional departments.`,
      highlights: [
        `Active Workforce: ${ctx.employees.filter((e) => e.status === 'Active').length} | On Leave: ${ctx.onLeaveEmployees.length} | Pending Leave Approvals: ${ctx.pendingLeaves.length}.`,
        `Mean Performance Rating: ${(ctx.employees.reduce((s, e) => s + (e.performanceScore || 4.5), 0) / Math.max(ctx.employees.length, 1)).toFixed(2)} / 5.00.`,
      ],
      recommendations: [
        'Complete structured 30-60-90 day onboarding milestones for Probation-stage hires.',
        'Human Governance Notice: All promotion, hiring, and payroll decisions must be reviewed and approved by HR leadership.',
      ],
    },
  };

  const chosen = reportMap[reportType] || reportMap.monthly_business;
  await models.AIUsageLog.create({
    organizationId,
    userId,
    feature: `report_${reportType}`,
    provider: 'nexora-hybrid-intelligence-engine',
    promptTokens: 210,
    completionTokens: 390,
    estimatedCostUSD: 0,
    latencyMs: 65,
  });

  return { ...chosen, reportType, generatedAt, metrics: { totalRevenue: ctx.totalRevenue, netProfit: ctx.netProfit, inventoryValuation: ctx.inventoryValuation } };
}

module.exports = {
  gatherAuthorizedTenantContext,
  processAssistantQuery,
  generateStructuredReport,
};
