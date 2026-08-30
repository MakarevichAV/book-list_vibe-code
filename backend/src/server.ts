import mongoose from 'mongoose';
import { createApp } from './app';

const PORT = Number(process.env.PORT ?? 3000);
const MONGODB_URI =
  process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/reading-list';

async function main(): Promise<void> {
  await mongoose.connect(MONGODB_URI);
  console.log(`Connected to MongoDB at ${MONGODB_URI}`);

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Reading List Tracker API listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
