const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

function streamInvoicePDF(res, invoice, org) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, 595.28, 95).fill('#10172A');
  doc.fillColor('#00B8FF').fontSize(22).font('Helvetica-Bold').text('NEXORA', 50, 30);
  doc.fillColor('#CBD5E1').fontSize(9).font('Helvetica').text('The All-in-One Business Operating System', 50, 56);
  doc.fillColor('#FFFFFF').fontSize(18).font('Helvetica-Bold').text('TAX INVOICE', 400, 36, { align: 'right', width: 145 });

  doc.fillColor('#182235').fontSize(12).font('Helvetica-Bold').text(org.name, 50, 120);
  doc.fillColor('#64748B').fontSize(9).font('Helvetica')
    .text(org.address || '', 50, 138)
    .text(`GSTIN / Tax ID: ${org.taxId || 'N/A'} | Email: ${org.email || ''}`, 50, 152);

  doc.fillColor('#182235').fontSize(10).font('Helvetica-Bold').text(`Invoice #: ${invoice.invoiceNumber}`, 360, 120);
  doc.font('Helvetica').fillColor('#475569')
    .text(`Issue Date: ${invoice.issueDate}`, 360, 136)
    .text(`Due Date: ${invoice.dueDate}`, 360, 150)
    .text(`Status: ${invoice.status}`, 360, 164);

  doc.moveTo(50, 190).lineTo(545, 190).strokeColor('#E2E8F0').stroke();

  doc.fillColor('#182235').fontSize(10).font('Helvetica-Bold').text('Bill To:', 50, 205);
  doc.font('Helvetica').fillColor('#334155')
    .text(invoice.customerName, 50, 220)
    .text(invoice.customerEmail || '', 50, 234);

  // Table Header
  const tableTop = 270;
  doc.rect(50, tableTop, 495, 24).fill('#F1F5F9');
  doc.fillColor('#182235').fontSize(9).font('Helvetica-Bold');
  doc.text('Item Description', 60, tableTop + 7);
  doc.text('Qty', 310, tableTop + 7, { width: 40, align: 'right' });
  doc.text('Unit Price', 360, tableTop + 7, { width: 80, align: 'right' });
  doc.text('Amount (INR)', 450, tableTop + 7, { width: 85, align: 'right' });

  let y = tableTop + 34;
  doc.font('Helvetica').fillColor('#334155').fontSize(9);
  for (const item of invoice.items || []) {
    doc.text(item.description || 'Enterprise Line Item', 60, y, { width: 245 });
    doc.text(String(item.quantity || 1), 310, y, { width: 40, align: 'right' });
    doc.text((item.unitPrice || 0).toLocaleString('en-IN'), 360, y, { width: 80, align: 'right' });
    doc.text((item.amount || 0).toLocaleString('en-IN'), 450, y, { width: 85, align: 'right' });
    y += 24;
  }

  doc.moveTo(50, y + 8).lineTo(545, y + 8).strokeColor('#E2E8F0').stroke();
  y += 22;

  doc.font('Helvetica').fillColor('#475569').text('Subtotal:', 350, y, { width: 90, align: 'right' });
  doc.text(`INR ${(invoice.subtotal || 0).toLocaleString('en-IN')}`, 450, y, { width: 85, align: 'right' });
  y += 18;
  doc.text('GST / Tax:', 350, y, { width: 90, align: 'right' });
  doc.text(`INR ${(invoice.taxAmount || 0).toLocaleString('en-IN')}`, 450, y, { width: 85, align: 'right' });
  y += 20;
  doc.font('Helvetica-Bold').fillColor('#1769FF').fontSize(11).text('Grand Total:', 340, y, { width: 100, align: 'right' });
  doc.text(`INR ${(invoice.totalAmount || 0).toLocaleString('en-IN')}`, 445, y, { width: 90, align: 'right' });
  y += 20;
  doc.font('Helvetica').fillColor('#0F766E').fontSize(9).text('Paid to Date:', 350, y, { width: 90, align: 'right' });
  doc.text(`INR ${(invoice.paidAmount || 0).toLocaleString('en-IN')}`, 450, y, { width: 85, align: 'right' });

  doc.fillColor('#94A3B8').fontSize(8).text(
    'Generated securely by NEXORA — The All-in-One Business Operating System. Authorized tenant-isolated financial document.',
    50,
    760,
    { align: 'center', width: 495 }
  );
  doc.end();
}

function streamAnalyticsPDF(res, org, summary) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="NEXORA_Executive_Analytics_Report.pdf"');
  doc.pipe(res);

  doc.rect(0, 0, 595.28, 90).fill('#10172A');
  doc.fillColor('#00B8FF').fontSize(20).font('Helvetica-Bold').text('NEXORA EXECUTIVE REPORT', 50, 28);
  doc.fillColor('#CBD5E1').fontSize(10).font('Helvetica').text(`${org.name} | Generated ${new Date().toISOString().slice(0, 10)}`, 50, 54);

  let y = 120;
  doc.fillColor('#182235').fontSize(13).font('Helvetica-Bold').text('1. Core Key Performance Indicators', 50, y);
  y += 24;
  const kpis = [
    ['Total Revenue', `INR ${summary.totalRevenue.toLocaleString('en-IN')}`],
    ['Total Operating Expenses', `INR ${summary.totalExpenses.toLocaleString('en-IN')}`],
    ['Net Operating Profit', `INR ${summary.netProfit.toLocaleString('en-IN')} (${summary.profitMargin}%)`],
    ['Warehouse Valuation', `INR ${summary.inventoryValuation.toLocaleString('en-IN')}`],
    ['Active Workforce', `${summary.employees.length} Employees`],
    ['Enterprise Customers', `${summary.customers.length} Active Accounts`],
  ];
  doc.fontSize(10).font('Helvetica');
  for (const [k, v] of kpis) {
    doc.fillColor('#475569').text(k, 60, y);
    doc.fillColor('#182235').font('Helvetica-Bold').text(v, 280, y);
    doc.font('Helvetica');
    y += 20;
  }

  y += 18;
  doc.fillColor('#182235').fontSize(13).font('Helvetica-Bold').text('2. Monthly Financial Ledger Trend', 50, y);
  y += 22;
  for (const m of summary.monthlyTrend) {
    doc.fontSize(9.5).font('Helvetica').fillColor('#334155').text(
      `${m.month}   |   Revenue: INR ${m.revenue.toLocaleString('en-IN')}   |   Expenses: INR ${m.expense.toLocaleString('en-IN')}   |   Surplus: INR ${(m.revenue - m.expense).toLocaleString('en-IN')}`,
      60,
      y
    );
    y += 18;
  }

  y += 18;
  doc.fillColor('#182235').fontSize(13).font('Helvetica-Bold').text('3. AI Next-Quarter Revenue Forecast', 50, y);
  y += 22;
  doc.fontSize(10).font('Helvetica').fillColor('#1769FF').text(
    `Projected Monthly Revenues: ${summary.nextQuarterForecast.map((v) => 'INR ' + v.toLocaleString('en-IN')).join('  ->  ')}`,
    60,
    y
  );

  doc.end();
}

async function streamAnalyticsExcel(res, org, summary) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'NEXORA Enterprise OS';

  const ws1 = wb.addWorksheet('Executive Summary');
  ws1.columns = [
    { header: 'Metric', key: 'metric', width: 34 },
    { header: 'Value', key: 'value', width: 28 },
  ];
  ws1.addRows([
    { metric: 'Organization', value: org.name },
    { metric: 'Plan Tier', value: org.plan.toUpperCase() },
    { metric: 'Total Revenue (INR)', value: summary.totalRevenue },
    { metric: 'Total Expenses (INR)', value: summary.totalExpenses },
    { metric: 'Net Profit (INR)', value: summary.netProfit },
    { metric: 'Net Margin (%)', value: Number(summary.profitMargin) },
    { metric: 'Inventory Valuation (INR)', value: summary.inventoryValuation },
    { metric: 'Active Employees', value: summary.employees.length },
    { metric: 'Active Customers', value: summary.customers.length },
  ]);

  const ws2 = wb.addWorksheet('Monthly Cash Flow');
  ws2.columns = [
    { header: 'Month', key: 'month', width: 16 },
    { header: 'Revenue (INR)', key: 'revenue', width: 20 },
    { header: 'Expense (INR)', key: 'expense', width: 20 },
    { header: 'Net Surplus (INR)', key: 'net', width: 20 },
  ];
  summary.monthlyTrend.forEach((m) => ws2.addRow({ ...m, net: m.revenue - m.expense }));

  const ws3 = wb.addWorksheet('Customers');
  ws3.columns = [
    { header: 'Code', key: 'customerCode', width: 14 },
    { header: 'Company', key: 'company', width: 32 },
    { header: 'Contact', key: 'name', width: 22 },
    { header: 'Segment', key: 'segment', width: 16 },
    { header: 'Lifetime Value (INR)', key: 'lifetimeValue', width: 22 },
    { header: 'Status', key: 'status', width: 14 },
  ];
  summary.customers.forEach((c) => ws3.addRow(c));

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="NEXORA_Enterprise_Analytics.xlsx"');
  await wb.xlsx.write(res);
  res.end();
}

module.exports = {
  streamInvoicePDF,
  streamAnalyticsPDF,
  streamAnalyticsExcel,
};
