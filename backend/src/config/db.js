import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI, or optionally start an in-memory
 * MongoDB instance when USE_IN_MEMORY_DB=true for local demos without mongod.
 */
export async function connectDB() {
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let uri = process.env.MONGO_URI;

  if (useMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Connected to in-memory MongoDB instance');
  }

  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  const conn = await mongoose.connect(uri);
  if (!useMemory) {
    console.log(`MongoDB connected: ${conn.connection.host}`);
  }
  return conn;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
