const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let memoryServer = null;
const SNAPSHOT_FILE = path.join(__dirname, '..', 'data', 'nexora_db_snapshot.json');

async function exportSnapshot() {
  try {
    if (mongoose.connection.readyState !== 1) return;
    const collections = await mongoose.connection.db.collections();
    const dump = {};
    for (const col of collections) {
      dump[col.collectionName] = await col.find({}).toArray();
    }
    fs.mkdirSync(path.dirname(SNAPSHOT_FILE), { recursive: true });
    fs.writeFileSync(SNAPSHOT_FILE, JSON.stringify(dump, null, 2), 'utf8');
  } catch (err) {
    console.error('[NEXORA DB] Snapshot save warning:', err.message);
  }
}

async function restoreSnapshotIfExists() {
  try {
    if (!fs.existsSync(SNAPSHOT_FILE)) return false;
    const raw = fs.readFileSync(SNAPSHOT_FILE, 'utf8');
    const dump = JSON.parse(raw);
    const keys = Object.keys(dump);
    if (!keys.length) return false;
    let totalDocs = 0;
    for (const colName of keys) {
      const docs = dump[colName];
      if (Array.isArray(docs) && docs.length > 0) {
        // Restore ObjectIds & Dates properly via EJSON-like revival
        const revived = docs.map((d) => reviveDoc(d));
        await mongoose.connection.db.collection(colName).deleteMany({});
        await mongoose.connection.db.collection(colName).insertMany(revived);
        totalDocs += revived.length;
      }
    }
    return totalDocs > 0;
  } catch (err) {
    console.error('[NEXORA DB] Snapshot restore warning:', err.message);
    return false;
  }
}

function reviveDoc(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(reviveDoc);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (
      typeof v === 'string' &&
      /^[0-9a-fA-F]{24}$/.test(v) &&
      (k === '_id' || k.endsWith('Id') || k === 'organization' || k === 'user' || k === 'createdBy' || k === 'assignedTo' || k === 'customer' || k === 'supplier' || k === 'department' || k === 'warehouse' || k === 'category' || k === 'project' || k === 'employee')
    ) {
      out[k] = new mongoose.Types.ObjectId(v);
    } else if (
      typeof v === 'string' &&
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)
    ) {
      out[k] = new Date(v);
    } else if (typeof v === 'object' && v !== null) {
      out[k] = reviveDoc(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

async function connectDatabase() {
  const atlasUri = process.env.MONGODB_URI;
  if (atlasUri && atlasUri.trim() !== '' && !atlasUri.includes('YOUR_MONGODB_ATLAS_URI')) {
    await mongoose.connect(atlasUri);
    console.log('[NEXORA DB] Connected to MongoDB Atlas / External MongoDB');
    return { mode: 'atlas', restored: true };
  }

  const os = require('os');
  const tmpRoot = path.join(__dirname, '..', 'data', 'mongo-tmp');
  const dbPath = path.join(tmpRoot, 'db');
  fs.mkdirSync(dbPath, { recursive: true });
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbPath, storageEngine: 'wiredTiger' },
    tmpDir: tmpRoot,
  });
  const uri = memoryServer.getUri();
  await mongoose.connect(uri, { dbName: 'nexora_erp' });
  console.log('[NEXORA DB] Connected to Embedded MongoDB Engine (Zero-Config Local Mode)');
  const restored = await restoreSnapshotIfExists();

  // Periodically persist changes in embedded mode
  setInterval(() => {
    exportSnapshot();
  }, 20000).unref();

  return { mode: 'embedded', restored };
}

module.exports = { connectDatabase, exportSnapshot };
