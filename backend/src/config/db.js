import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (uri && uri.trim().length > 0) {
    try {
      await mongoose.connect(uri);
      console.log('✅ Connected to MongoDB via MONGODB_URI');
      return;
    } catch (err) {
      console.error('⚠️ Could not connect to remote MONGODB_URI:', err.message);
      console.log('🔄 Falling back to in-memory MongoDB for local development...');
    }
  }

  try {
    mongoMemoryServer = await MongoMemoryServer.create();
    const memoryUri = mongoMemoryServer.getUri();
    await mongoose.connect(memoryUri);
    console.log('✅ Connected to local development MongoDB (in-memory):', memoryUri);
  } catch (err) {
    console.error('❌ Failed to initialize MongoDB:', err.message);
    process.exit(1);
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
}
