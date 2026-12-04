const fs = require('fs'), path = require('path'), net = require('net'), os = require('os');
const ROOT = path.join(__dirname, '..');
const out = [];
const ok = (l, d) => out.push(['OK  ', l, d]);
const bad = (l, d, f) => out.push(['FAIL', l, d, f]);
const answered = (port) => new Promise((r) => {
  const s = net.connect({ host: '127.0.0.1', port });
  s.setTimeout(1200);
  s.once('connect', () => { s.destroy(); r(true); });
  s.once('error', () => r(false));
  s.once('timeout', () => { s.destroy(); r(false); });
});

(async () => {
  const major = Number(process.versions.node.split('.')[0]);
  major >= 18 ? ok('Node.js version', process.version) : bad('Node.js version', process.version + ' is too old', 'Install Node 18+ from https://nodejs.org');

  fs.existsSync(path.join(ROOT, 'node_modules', 'express'))
    ? ok('Backend dependencies', 'installed')
    : bad('Backend dependencies', 'node_modules missing', 'Run "npm install" in ' + ROOT);

  fs.existsSync(path.join(ROOT, '..', 'client', 'node_modules', 'vite'))
    ? ok('Frontend dependencies', 'installed')
    : bad('Frontend dependencies', 'client/node_modules missing', 'Run "npm install" in the client folder');

  let port = 5000;
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) bad('server/.env', 'missing', 'Copy server/.env.example to server/.env');
  else {
    const env = fs.readFileSync(envPath, 'utf8');
    const m = env.match(/^PORT=(\d+)/m); if (m) port = Number(m[1]);
    ok('server/.env', 'found (PORT=' + port + ')');
    const uri = (env.match(/^MONGODB_URI=(.*)$/m) || [, ''])[1].trim();
    uri ? ok('Database mode', 'external MongoDB (MONGODB_URI set)')
        : ok('Database mode', 'built-in database (no cloud cluster needed)');
  }

  const clientEnv = path.join(ROOT, '..', 'client', '.env');
  fs.existsSync(clientEnv)
    ? bad('client/.env', 'present - overrides the local proxy', 'Rename it to client.env.disabled for local use')
    : ok('client/.env', 'absent (local proxy in use)');

  const lock = path.join(ROOT, 'data', 'mongo-tmp', 'db', 'mongod.lock');
  const up = await answered(port);
  if (!fs.existsSync(lock)) ok('Database folder', 'clean');
  else if (up) ok('Database folder', 'in use by the running API (normal)');
  else bad('Database folder', 'stale lock, no API running', 'Delete ' + path.join(ROOT, 'data', 'mongo-tmp') + ' then: npm start');

  up ? ok('Port ' + port, 'listening (API appears to be running)')
     : ok('Port ' + port, 'free - start the API with npm start');

  const cache = [path.join(os.homedir(), '.cache', 'mongodb-binaries'), path.join(os.homedir(), 'AppData', 'Local', 'mongodb-binaries')]
    .find((d) => fs.existsSync(d) && fs.readdirSync(d).length);
  ok('Embedded database engine', cache ? 'cached in ' + cache : 'not downloaded yet (first start fetches ~90 MB)');

  console.log('\n============================================================');
  console.log(' NEXORA STARTUP DOCTOR');
  console.log('============================================================');
  let problems = 0;
  for (const r of out) {
    console.log('[' + r[0] + '] ' + r[1] + ': ' + r[2]);
    if (r[0] === 'FAIL') { problems++; if (r[3]) console.log('        fix: ' + r[3]); }
  }
  console.log('============================================================');
  console.log(problems === 0 ? ' Verdict: this machine can run NEXORA.  cd server && npm start' : ' Verdict: ' + problems + ' item(s) need attention (see fix lines).');
  console.log(' Demo sign-in: admin@nexora.io / Nexora@2026');
  console.log('============================================================\n');
})();
