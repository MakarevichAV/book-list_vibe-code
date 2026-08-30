import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app';

const PORT = Number(process.env.PORT ?? 3000);
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error(
    'MONGODB_URI is not set. Copy backend/.env.example to backend/.env and fill it in, ' +
      'or use `npm run dev:local` to run against a bundled MongoDB.',
  );
  process.exit(1);
}

/** Host:port of the connection string, without credentials, for logging. */
function safeHost(uri: string): string {
  try {
    return new URL(uri).host;
  } catch {
    return 'configured URI';
  }
}

async function main(): Promise<void> {
  await mongoose.connect(MONGODB_URI as string);
  console.log(`Connected to MongoDB (${safeHost(MONGODB_URI as string)})`);

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Reading List Tracker API listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
