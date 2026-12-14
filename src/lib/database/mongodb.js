import mongoose from 'mongoose';
import logger from '@/lib/logger';
import { isDatabaseConfigured, requireDatabaseUri } from '@/lib/config/env';
import { DatabaseConnectionError } from '@/lib/errors/AppError';

const globalForMongoose = globalThis;

if (!globalForMongoose._travelgoMongoose) {
  globalForMongoose._travelgoMongoose = {
    conn: null,
    promise: null,
  };
}

/**
 * Establishes and caches a reusable MongoDB Atlas connection via Mongoose.
 * Prevents duplicate connections across Next.js App Router hot reloads.
 */
export async function connectToDatabase() {
  const cache = globalForMongoose._travelgoMongoose;

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!isDatabaseConfigured()) {
    throw new DatabaseConnectionError(
      'MongoDB Atlas is not configured. Set MONGODB_URI in environment variables.'
    );
  }

  if (!cache.promise) {
    const uri = requireDatabaseUri();
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };

    logger.info('Initializing MongoDB Atlas connection...');
    cache.promise = mongoose
      .connect(uri, opts)
      .then((mongooseInstance) => {
        logger.info('MongoDB Atlas connected successfully');
        return mongooseInstance;
      })
      .catch((err) => {
        cache.promise = null;
        logger.error({ errName: err?.name, errMessage: err?.message }, 'MongoDB Atlas connection failed');
        throw new DatabaseConnectionError('Unable to connect to MongoDB Atlas');
      });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (err) {
    cache.promise = null;
    if (err instanceof DatabaseConnectionError) throw err;
    throw new DatabaseConnectionError('Unable to establish database connection');
  }
}

export function getConnectionStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const readyState = mongoose.connection?.readyState ?? 0;
  return {
    configured: isDatabaseConfigured(),
    readyState,
    status: states[readyState] || 'unknown',
  };
}

export default connectToDatabase;
