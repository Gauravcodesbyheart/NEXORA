import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

OUT_DIR = '/home/user/NEXORA/docs/diagrams'
os.makedirs(OUT_DIR, exist_ok=True)

TEAL = '#0F4C5C'
LIGHT_BG = '#E6F2F4'
PEACH = '#FDE4CF'
MINT = '#D8F3DC'
NAVY = '#10172A'
BLUE = '#1769FF'

def draw_box(ax, x, y, w, h, text, fc=LIGHT_BG, ec=TEAL, tc='#10172A', fontsize=9.5, bold=True, shape='rect'):
    if shape == 'oval':
        p = patches.Ellipse((x + w/2, y + h/2), w, h, facecolor=fc, edgecolor=ec, linewidth=1.8)
    elif shape == 'diamond':
        pts = [(x + w/2, y + h), (x + w, y + h/2), (x + w/2, y), (x, y + h/2)]
        p = patches.Polygon(pts, closed=True, facecolor=fc, edgecolor=ec, linewidth=1.8)
    elif shape == 'round':
        p = patches.FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.02,rounding_size=0.12', facecolor=fc, edgecolor=ec, linewidth=1.8)
    else:
        p = patches.Rectangle((x, y), w, h, facecolor=fc, edgecolor=ec, linewidth=1.8)
    ax.add_patch(p)
    ax.text(x + w/2, y + h/2, text, ha='center', va='center', fontsize=fontsize,
            fontweight='bold' if bold else 'normal', color=tc, family='DejaVu Sans')

def arrow(ax, x1, y1, x2, y2, label=''):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle='->', color=TEAL, lw=1.6))
    if label:
        mx, my = (x1 + x2)/2, (y1 + y2)/2 + 0.15
        ax.text(mx, my, label, ha='center', va='bottom', fontsize=8, color='#334155')

# 1. Methodology Flowchart
fig, ax = plt.subplots(figsize=(11, 5.2), dpi=220)
ax.set_xlim(0, 12); ax.set_ylim(0, 6); ax.axis('off')
draw_box(ax, 0.3, 3.3, 1.3, 0.9, 'Start', fc='#1D7874', tc='white', shape='oval')
draw_box(ax, 2.0, 3.3, 1.9, 0.9, 'User Login &\nOrg Header', fc=LIGHT_BG)
draw_box(ax, 4.3, 3.1, 1.8, 1.3, 'Valid JWT &\nTenant?', fc=PEACH, shape='diamond')
draw_box(ax, 4.3, 5.0, 1.8, 0.7, '401 / 403\nAuth Error', fc='#FFE5EC', ec='#BE123C')
draw_box(ax, 6.6, 3.1, 1.8, 1.3, 'Verify 10-Role\nRBAC Policy', fc=PEACH, shape='diamond')

draw_box(ax, 9.0, 4.6, 2.6, 0.8, 'Owner/Admin: All 14\nModules & Billing', fc=LIGHT_BG, fontsize=8.5)
draw_box(ax, 9.0, 3.4, 2.6, 0.8, 'Dept/Finance/HR:\nScoped CRUD & PDF', fc=LIGHT_BG, fontsize=8.5)
draw_box(ax, 9.0, 2.2, 2.6, 0.8, 'NEXORA AI Copilot:\nOLS & Doc Intelligence', fc=MINT, fontsize=8.5)

draw_box(ax, 7.6, 0.5, 2.6, 0.9, 'Tenant-Scoped\nMongoDB + Audit Log', fc='#DBEAFE', ec=BLUE, shape='round')
draw_box(ax, 4.3, 0.5, 2.5, 0.9, 'Render Charts,\nPDF/Excel & UI', fc=LIGHT_BG)
draw_box(ax, 1.5, 0.5, 1.4, 0.9, 'Stop', fc='#F4A261', tc='#10172A', shape='oval')

arrow(ax, 1.6, 3.75, 2.0, 3.75)
arrow(ax, 3.9, 3.75, 4.3, 3.75)
arrow(ax, 5.2, 4.4, 5.2, 5.0, 'No')
arrow(ax, 4.3, 5.35, 2.95, 4.2)
arrow(ax, 6.1, 3.75, 6.6, 3.75, 'Yes')
arrow(ax, 8.4, 3.75, 9.0, 5.0)
arrow(ax, 8.4, 3.75, 9.0, 3.8)
arrow(ax, 8.4, 3.75, 9.0, 2.6)
arrow(ax, 10.3, 2.2, 8.9, 1.4)
arrow(ax, 7.6, 0.95, 6.8, 0.95)
arrow(ax, 4.3, 0.95, 2.9, 0.95)
plt.tight_layout()
plt.savefig(f'{OUT_DIR}/fig1_methodology_flowchart.png', bbox_inches='tight')
plt.close()

# 2. System Architecture Diagram
fig, ax = plt.subplots(figsize=(11, 5.4), dpi=220)
ax.set_xlim(0, 12); ax.set_ylim(0, 6); ax.axis('off')
draw_box(ax, 0.4, 4.4, 11.2, 1.2, 'PRESENTATION LAYER — React 18 + Vite + Tailwind CSS + Framer Motion + Recharts + Lucide SVG\n(16 Public Marketing Routes  |  14 ERP Modules  |  NEXORA AI Workspace  |  Light/Dark Theme)', fc='#EFF6FF', ec=BLUE, fontsize=9)
draw_box(ax, 0.4, 2.5, 11.2, 1.3, 'SECURITY & API GATEWAY — Node.js + Express.js (/api/v1) + Socket.IO\nHelmet  |  Rate Limiter  |  JWT Rotation  |  10-Role RBAC  |  Mandatory x-organization-id Tenant Guard', fc=LIGHT_BG, ec=TEAL, fontsize=9)
draw_box(ax, 0.4, 0.5, 3.5, 1.4, 'DATA PERSISTENCE\nMongoDB Atlas / Embedded\n33 Mongoose Schemas\nTenant Compound Indexes', fc=MINT, ec='#15803D', fontsize=8.5)
draw_box(ax, 4.25, 0.5, 3.5, 1.4, 'NEXORA AI ENGINE\nOLS Forecasting + Z-Score\nPDF Vault Text Q&A\nOpenAI / Gemini Hybrid', fc='#F3E8FF', ec='#762BFF', fontsize=8.5)
draw_box(ax, 8.1, 0.5, 3.5, 1.4, 'CLOUD & BILLING\nPDFKit + ExcelJS Exports\nRazorpay & Stripe HMAC\nDocker + GitHub Actions', fc=PEACH, ec='#C2410C', fontsize=8.5)
arrow(ax, 6.0, 4.4, 6.0, 3.8, 'HTTPS / REST / WS')
arrow(ax, 2.15, 2.5, 2.15, 1.9)
arrow(ax, 6.0, 2.5, 6.0, 1.9)
arrow(ax, 9.85, 2.5, 9.85, 1.9)
plt.tight_layout()
plt.savefig(f'{OUT_DIR}/fig2_system_architecture.png', bbox_inches='tight')
plt.close()

# 3. DFD Level 0 (Context Diagram)
fig, ax = plt.subplots(figsize=(10.5, 5.0), dpi=220)
ax.set_xlim(0, 11); ax.set_ylim(0, 5.6); ax.axis('off')
draw_box(ax, 4.0, 1.7, 3.0, 2.2, '0\nNEXORA\nMulti-Tenant\nERP & AI OS', fc='#CBE8E5', ec=TEAL, fontsize=10.5, shape='oval')
draw_box(ax, 0.4, 3.6, 2.4, 0.9, 'Organization\nOwner / Admin', fc=LIGHT_BG)
draw_box(ax, 0.4, 1.1, 2.4, 0.9, 'HR / Finance /\nInventory Mgr', fc=LIGHT_BG)
draw_box(ax, 8.2, 3.6, 2.4, 0.9, 'Employees &\nSales Team', fc=LIGHT_BG)
draw_box(ax, 8.2, 1.1, 2.4, 0.9, 'Customers &\nPayment Gateways', fc=LIGHT_BG)
arrow(ax, 2.8, 4.15, 4.15, 3.3, 'Org Config & RBAC')
arrow(ax, 4.15, 3.0, 2.8, 3.85, 'BI & Audit Logs')
arrow(ax, 2.8, 1.65, 4.15, 2.3, 'Ledger, Stock, Payroll')
arrow(ax, 8.2, 4.05, 6.85, 3.2, 'Tasks, Leads, AI')
arrow(ax, 6.85, 2.3, 8.2, 1.55, 'PDF Invoices & SLA')
plt.tight_layout()
plt.savefig(f'{OUT_DIR}/fig3_dfd_level0.png', bbox_inches='tight')
plt.close()

# 4. DFD Level 1
fig, ax = plt.subplots(figsize=(11, 5.4), dpi=220)
ax.set_xlim(0, 12); ax.set_ylim(0, 6); ax.axis('off')
draw_box(ax, 0.3, 2.4, 1.8, 1.1, 'Authorized\nTenant User', fc=LIGHT_BG)
draw_box(ax, 2.7, 4.2, 2.1, 1.0, '1.0\nAuth & RBAC\nTenant Guard', fc='#CBE8E5', shape='round')
draw_box(ax, 2.7, 2.4, 2.1, 1.0, '2.0\n14 ERP Modules\nCRUD Services', fc='#CBE8E5', shape='round')
draw_box(ax, 2.7, 0.6, 2.1, 1.0, '3.0\nNEXORA AI &\nPDF/XLSX Engine', fc='#CBE8E5', shape='round')

draw_box(ax, 6.2, 4.3, 2.5, 0.8, 'D1: Orgs, Users & Roles', fc=PEACH)
draw_box(ax, 6.2, 2.5, 2.5, 0.8, 'D2: HRM, CRM & Stock', fc=PEACH)
draw_box(ax, 6.2, 0.7, 2.5, 0.8, 'D3: Ledger, Docs & AI', fc=PEACH)

draw_box(ax, 9.4, 2.4, 2.2, 1.1, 'Executive UI,\nReports & Audit', fc=MINT)

arrow(ax, 2.1, 3.1, 2.7, 4.6)
arrow(ax, 2.1, 2.95, 2.7, 2.95)
arrow(ax, 2.1, 2.7, 2.7, 1.1)
arrow(ax, 4.8, 4.7, 6.2, 4.7)
arrow(ax, 4.8, 2.9, 6.2, 2.9)
arrow(ax, 4.8, 1.1, 6.2, 1.1)
arrow(ax, 8.7, 4.7, 9.5, 3.5)
arrow(ax, 8.7, 2.9, 9.4, 2.95)
arrow(ax, 8.7, 1.1, 9.5, 2.4)
plt.tight_layout()
plt.savefig(f'{OUT_DIR}/fig4_dfd_level1.png', bbox_inches='tight')
plt.close()

# 5. ER Diagram
fig, ax = plt.subplots(figsize=(11, 5.4), dpi=220)
ax.set_xlim(0, 12); ax.set_ylim(0, 6); ax.axis('off')
draw_box(ax, 4.6, 2.5, 2.8, 1.0, 'ORGANIZATION\n(_id, slug, plan, limits)', fc='#DBEAFE', ec=BLUE)
draw_box(ax, 0.5, 4.3, 2.7, 0.9, 'USER & ROLE\n(_id, email, memberships[])', fc=LIGHT_BG)
draw_box(ax, 8.8, 4.3, 2.7, 0.9, 'EMPLOYEE & PAYROLL\n(_id, orgId, dept, netPay)', fc=LIGHT_BG)
draw_box(ax, 0.5, 0.8, 2.7, 0.9, 'CUSTOMER & INVOICE\n(_id, orgId, total, status)', fc=LIGHT_BG)
draw_box(ax, 4.65, 0.5, 2.7, 0.9, 'PRODUCT & WAREHOUSE\n(_id, orgId, sku, stock)', fc=LIGHT_BG)
draw_box(ax, 8.8, 0.8, 2.7, 0.9, 'LEDGER & AI_LOG\n(_id, orgId, amount, query)', fc=LIGHT_BG)

draw_box(ax, 3.3, 3.6, 1.2, 0.7, 'Owns\n1 : N', fc=PEACH, shape='diamond', fontsize=8)
draw_box(ax, 7.5, 3.6, 1.2, 0.7, 'Employs\n1 : N', fc=PEACH, shape='diamond', fontsize=8)
draw_box(ax, 3.3, 1.7, 1.2, 0.7, 'Bills\n1 : N', fc=PEACH, shape='diamond', fontsize=8)
draw_box(ax, 5.4, 1.6, 1.2, 0.7, 'Stocks\n1 : N', fc=PEACH, shape='diamond', fontsize=8)
draw_box(ax, 7.5, 1.7, 1.2, 0.7, 'Audits\n1 : N', fc=PEACH, shape='diamond', fontsize=8)

ax.plot([3.2, 3.3], [4.6, 3.95], color=TEAL, lw=1.6); ax.plot([4.5, 4.8], [3.95, 3.5], color=TEAL, lw=1.6)
ax.plot([7.2, 7.5], [3.5, 3.95], color=TEAL, lw=1.6); ax.plot([8.7, 8.8], [3.95, 4.6], color=TEAL, lw=1.6)
ax.plot([3.2, 3.3], [1.3, 2.05], color=TEAL, lw=1.6); ax.plot([4.5, 4.8], [2.05, 2.5], color=TEAL, lw=1.6)
ax.plot([6.0, 6.0], [2.5, 2.3], color=TEAL, lw=1.6); ax.plot([6.0, 6.0], [1.6, 1.4], color=TEAL, lw=1.6)
ax.plot([7.2, 7.5], [2.5, 2.05], color=TEAL, lw=1.6); ax.plot([8.7, 8.8], [2.05, 1.3], color=TEAL, lw=1.6)
plt.tight_layout()
plt.savefig(f'{OUT_DIR}/fig5_er_diagram.png', bbox_inches='tight')
plt.close()

# 6. Six-Month Gantt Project Schedule
fig, ax = plt.subplots(figsize=(10, 4.0), dpi=220)
tasks = [
    ('Documentation & Final Viva Prep', 4.2, 1.8),
    ('Testing, RBAC Security & Cloud Docker', 3.5, 2.2),
    ('NEXORA AI & Billing Integration', 2.8, 1.8),
    ('MERN 14-Module Core Development', 1.8, 2.5),
    ('DB Schema, DFD/UML & UI Design', 1.0, 1.5),
    ('Literature Survey & Requirements', 0.0, 1.5),
]
for idx, (label, start, dur) in enumerate(tasks):
    ax.barh(idx, dur, left=start, height=0.52, color=BLUE if idx % 2 == 0 else '#0F4C5C', edgecolor='white')
ax.set_yticks(range(len(tasks)))
ax.set_yticklabels([t[0] for t in tasks], fontsize=9)
ax.set_xticks([0, 1, 2, 3, 4, 5, 6])
ax.set_xticklabels(['M0 (Start)', 'Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'], fontsize=9)
ax.set_title('Six-Month B.Tech Final Year Project Execution Schedule (Team DDG Synergy)', fontsize=10.5, fontweight='bold', color=NAVY)
ax.grid(axis='x', linestyle='--', alpha=0.4)
plt.tight_layout()
plt.savefig(f'{OUT_DIR}/fig6_gantt_schedule.png', bbox_inches='tight')
plt.close()

# 7. UML Use Case / Sequence Interaction Diagram
fig, ax = plt.subplots(figsize=(10.5, 4.6), dpi=220)
ax.set_xlim(0, 11); ax.set_ylim(0, 5); ax.axis('off')
draw_box(ax, 0.5, 1.8, 2.0, 1.4, 'Organization\nOwner / Manager\n(Actor)', fc=PEACH, shape='round')
for idx, uc in enumerate([
    'Authenticate & Switch Multi-Tenant Org',
    'Manage HRM, CRM, Finance & Inventory CRUD',
    'Generate Automated GST PDF & Excel BI Reports',
    'Query NEXORA AI Copilot & PDF Document Vault',
    'Verify Razorpay / Stripe SaaS Plan Upgrade',
]):
    y = 4.1 - idx * 0.85
    draw_box(ax, 4.2, y, 5.8, 0.62, uc, fc=LIGHT_BG, shape='oval', fontsize=8.8)
    arrow(ax, 2.5, 2.5, 4.2, y + 0.31)
plt.tight_layout()
plt.savefig(f'{OUT_DIR}/fig7_uml_usecase.png', bbox_inches='tight')
plt.close()

print('Generated all 7 technical diagrams cleanly!')
