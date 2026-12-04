require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const { Server } = require('socket.io');

const { connectDatabase } = require('./config/database');
const { seedIfEmpty } = require('./utils/seedDemoData');
const v1Routes = require('./routes/v1');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: true, credentials: true },
});
app.set('io', io);

io.on('connection', (socket) => {
  socket.on('join-org', (orgId) => {
    if (orgId) socket.join(`org:${orgId}`);
  });
});

// Enterprise Security & Performance Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false, // Allows preview iframe embedding cleanly
    frameguard: false,
  })
);
app.use(cors({ origin: true, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(morgan('tiny'));

app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// OpenAPI / Swagger Specification
const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'NEXORA — Enterprise Business Operating System API',
    version: '1.0.0',
    description:
      'Multi-tenant REST API for NEXORA ERP, CRM, HRM, Finance, Inventory, Procurement, Projects, Manufacturing, Marketing, Documents, Support, Analytics, NEXORA AI, and SaaS Billing.',
  },
  servers: [{ url: '/api/v1', description: 'Version 1 Production API' }],
  paths: {
    '/auth/login': { post: { summary: 'Authenticate user and issue tenant-scoped JWT' } },
    '/auth/register': { post: { summary: 'Register new organization workspace and owner account' } },
    '/organizations/switch': { post: { summary: 'Switch active multi-tenant organization workspace' } },
    '/dashboard': { get: { summary: 'Retrieve real-time executive KPIs, cash flow charts, and alerts' } },
    '/employees': { get: { summary: 'List HRM employees' }, post: { summary: 'Register employee' } },
    '/customers': { get: { summary: 'List CRM customers' }, post: { summary: 'Create customer' } },
    '/leads': { get: { summary: 'List sales pipeline leads' }, post: { summary: 'Create lead' } },
    '/finance/transactions': { get: { summary: 'List general ledger transactions' }, post: { summary: 'Post journal transaction' } },
    '/inventory/products': { get: { summary: 'List warehouse SKUs' }, post: { summary: 'Create product SKU' } },
    '/sales/invoices': { get: { summary: 'List customer tax invoices' }, post: { summary: 'Issue invoice' } },
    '/procurement/purchase-orders': { get: { summary: 'List supplier purchase orders' }, post: { summary: 'Create PO' } },
    '/projects': { get: { summary: 'List enterprise projects' }, post: { summary: 'Create project' } },
    '/manufacturing/work-orders': { get: { summary: 'List BOM & shop-floor work orders' } },
    '/marketing/campaigns': { get: { summary: 'List omnichannel marketing campaigns' } },
    '/documents': { get: { summary: 'List cloud vault documents' } },
    '/support/tickets': { get: { summary: 'List SLA helpdesk tickets' } },
    '/analytics/overview': { get: { summary: 'Cross-module BI & audit telemetry' } },
    '/ai/chat': { post: { summary: 'Conversational NEXORA AI grounded in authorized tenant records' } },
    '/ai/report': { post: { summary: 'Generate structured executive AI report' } },
    '/subscriptions/current': { get: { summary: 'Retrieve SaaS plan limits, usage, and Razorpay/Stripe status' } },
  },
};

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.get('/api/docs.json', (_req, res) => res.json(openApiSpec));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    product: 'NEXORA — The All-in-One Business Operating System',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.use('/api/v1', v1Routes);

// Centralized Error Handler
app.use((err, _req, res, _next) => {
  console.error('[NEXORA API Error]:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Enterprise Server Error',
  });
});

const PORT = Number(process.env.PORT || 5000);

async function bootstrap() {
  const dbInfo = await connectDatabase();
  await seedIfEmpty();
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[NEXORA Server] Listening on http://0.0.0.0:${PORT} (DB Mode: ${dbInfo.mode})`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
