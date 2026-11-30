import { assertProductionSecrets, env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { createApp } from './src/app.js';

async function connectWithDevFallback() {
  try {
    await connectDB();
    console.log(`Connected to MongoDB at ${env.mongodbUri}`);
  } catch (err) {
    if (env.isProduction) {
      throw err;
    }

    console.warn(
      `Local MongoDB unavailable (${err.message}). Starting in-memory MongoDB for development...`
    );
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    await connectDB(mongod.getUri());

    const { seedDemoData } = await import('./src/utils/seedDemo.js');
    const summary = await seedDemoData();
    console.log('In-memory MongoDB ready with DEMO data:', summary);
  }
}

async function bootstrap() {
  assertProductionSecrets();
  await connectWithDevFallback();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`ZAYDA API server running on http://localhost:${env.port}`);
    console.log(`Swagger docs available at http://localhost:${env.port}/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start ZAYDA backend:', err);
  process.exit(1);
});
