/**
 * Dev convenience: start the API with a local MongoDB that requires no install.
 * Uses the `mongodb-memory-server` binary, persisting data under
 * `backend/.dev-data` so your books survive restarts.
 *
 * Run: `npm run dev:local --workspace backend`
 * For a real MongoDB instead, use `npm run dev --workspace backend` with MONGODB_URI set.
 */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

const here = dirname(fileURLToPath(import.meta.url));
const dbPath = resolve(here, '..', '.dev-data');
mkdirSync(dbPath, { recursive: true });

const mongod = await MongoMemoryServer.create({
  instance: { port: 27018, dbName: 'reading-list', dbPath, storageEngine: 'wiredTiger' },
});

process.env.MONGODB_URI = mongod.getUri('reading-list');
console.log(`[dev] local MongoDB ready at ${process.env.MONGODB_URI}`);

const shutdown = async () => {
  await mongod.stop({ doCleanup: false });
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await import('../src/server.ts');
