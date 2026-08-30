import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod: MongoMemoryServer | undefined;

/** Start an in-memory MongoDB and connect Mongoose to it. Call in `beforeAll`. */
export async function connect(): Promise<void> {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}

/** Wipe every collection between tests. Call in `afterEach`. */
export async function clear(): Promise<void> {
  const { collections } = mongoose.connection;
  for (const name of Object.keys(collections)) {
    await collections[name]?.deleteMany({});
  }
}

/** Disconnect and stop the in-memory server. Call in `afterAll`. */
export async function close(): Promise<void> {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await mongod?.stop();
}
