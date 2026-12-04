// NEXORA production preview server: serves the built client and proxies API calls
// to the backend, so the whole app is reachable on a single port (8080).
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PREVIEW_PORT || 8080);
const DIST = path.join(__dirname, 'dist');
const BACKEND = { host: process.env.API_HOST || '127.0.0.1', port: Number(process.env.API_PORT || 5000) };

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
};

const PROXY_PREFIXES = ['/api', '/uploads', '/socket.io'];

const server = http.createServer((req, res) => {
  const url = req.url || '/';

  if (PROXY_PREFIXES.some((p) => url.startsWith(p))) {
    const proxyReq = http.request(
      { host: BACKEND.host, port: BACKEND.port, path: url, method: req.method, headers: { ...req.headers, host: `${BACKEND.host}:${BACKEND.port}` } },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on('error', (err) => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Backend unavailable', error: err.message }));
    });
    req.pipe(proxyReq);
    return;
  }

  const clean = decodeURIComponent(url.split('?')[0]);
  let filePath = path.join(DIST, clean);
  if (!filePath.startsWith(DIST)) filePath = path.join(DIST, 'index.html');

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // SPA fallback: every client route resolves to index.html
      filePath = path.join(DIST, 'index.html');
    }
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Client build not found. Run "npm run build" in /client.');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const isHtml = ext === '.html';
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=31536000, immutable',
      });
      res.end(data);
    });
  });
});

// WebSocket upgrade passthrough for Socket.IO
server.on('upgrade', (req, socket, head) => {
  const upstream = require('net').connect(BACKEND.port, BACKEND.host, () => {
    upstream.write(
      `${req.method} ${req.url} HTTP/1.1\r\n` +
        Object.entries({ ...req.headers, host: `${BACKEND.host}:${BACKEND.port}` })
          .map(([k, v]) => `${k}: ${v}`)
          .join('\r\n') +
        '\r\n\r\n'
    );
    if (head && head.length) upstream.write(head);
    upstream.pipe(socket);
    socket.pipe(upstream);
  });
  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`NEXORA preview server on http://0.0.0.0:${PORT} (static: ${DIST}, api -> ${BACKEND.host}:${BACKEND.port})`);
});
