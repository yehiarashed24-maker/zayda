import mongoose from 'mongoose';
import { env } from './env.js';

const GLOBAL_DB_KEY = '__zaydaMongooseConnectPromise';

export async function connectDB(uri = env.mongodbUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!globalThis[GLOBAL_DB_KEY]) {
    mongoose.set('strictQuery', true);
    globalThis[GLOBAL_DB_KEY] = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: env.isProduction ? 10000 : 2500,
      })
      .then(() => mongoose.connection)
      .catch((err) => {
        globalThis[GLOBAL_DB_KEY] = null;
        throw err;
      });
  }

  return globalThis[GLOBAL_DB_KEY];
}

export async function disconnectDB() {
  globalThis[GLOBAL_DB_KEY] = null;
  await mongoose.disconnect();
}
