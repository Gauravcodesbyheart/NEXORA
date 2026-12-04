// Rebuilds the demonstration dataset from scratch and persists it to the snapshot file.
// Usage: npm run reseed
const { connectDatabase, exportSnapshot } = require('../config/database');
const { seedIfEmpty } = require('./seedDemoData');
const models = require('../models');

(async () => {
  await connectDatabase();
  for (const key of Object.keys(models)) {
    const model = models[key];
    if (model && model.collection) await model.deleteMany({});
  }
  await seedIfEmpty({ force: true });
  await exportSnapshot();
  const counts = {
    users: await models.User.countDocuments(),
    customers: await models.Customer.countDocuments(),
    invoices: await models.Invoice.countDocuments(),
    documents: await models.Document.countDocuments(),
  };
  console.log('[NEXORA Reseed] Snapshot rebuilt:', JSON.stringify(counts));
  process.exit(0);
})().catch((err) => {
  console.error('[NEXORA Reseed] Failed:', err.message);
  process.exit(1);
});
