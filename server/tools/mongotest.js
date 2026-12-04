const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

let uri = process.argv[2];
if (!uri) {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const line = fs.readFileSync(envPath, 'utf8').split(/\r?\n/).find((l) => l.startsWith('MONGODB_URI='));
    if (line) uri = line.slice('MONGODB_URI='.length).trim();
  }
}
if (!uri) { console.log('No connection string in server/.env and none given.'); process.exit(1); }

(async () => {
  console.log('Testing :', uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:****@'));
  console.log('SRV used:', uri.startsWith('mongodb+srv://') ? 'yes (needs working DNS)' : 'no (direct hosts)');
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
  const started = Date.now();
  try {
    await client.connect();
    console.log('[OK] connected in ' + (Date.now() - started) + ' ms');
    const admin = client.db().admin();
    console.log('[OK] server version:', (await admin.serverStatus()).version);
    console.log('[OK] databases:', (await admin.listDatabases()).databases.map((d) => d.name).join(', '));
    const dbName = (uri.split('/')[3] || '').split('?')[0] || 'test';
    const db = client.db(dbName);
    const cols = await db.listCollections().toArray();
    if (!cols.length) console.log('[i]  no collections yet - the API creates them on first start');
    for (const c of cols.slice(0, 12)) console.log('[OK] ' + dbName + '.' + c.name + ': ' + (await db.collection(c.name).countDocuments()) + ' docs');
    console.log('\nRESULT: setup is correct - usable locally and on Render.');
  } catch (err) {
    console.log('\n[FAIL]', err.message);
    const srv = uri.startsWith('mongodb+srv://');
    const hints = {
      ECONNREFUSED: srv ? 'DNS blocks SRV: use the mongodb:// 3-host string, or set DNS 8.8.8.8.' : 'Nothing listening there.',
      ENOTFOUND: 'Cluster hostname wrong.',
      'bad auth': 'Wrong username/password, or special characters in the password.',
      MongoServerSelectionError: 'Cluster unreachable: Network Access missing 0.0.0.0/0, or 27017 blocked.',
      'not authorized': 'User lacks "Read and write to any database".',
    };
    for (const [k, v] of Object.entries(hints)) if (String(err.message).includes(k)) { console.log('       fix:', v); break; }
    process.exit(1);
  } finally { await client.close().catch(() => {}); }
})();
