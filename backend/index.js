import express from 'express';
import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { createApp } from './src/app.js';

const coreApp = createApp();
const app = express();
let seededPromise = null;

async function ensureSeededIfEnabled() {
  if (!env.autoSeedDemo) return;
  if (!seededPromise) {
    seededPromise = (async () => {
      const { Store } = await import('./src/models/Store.js');
      const count = await Store.estimatedDocumentCount();
      if (count === 0) {
        const { seedDemoData } = await import('./src/utils/seedDemo.js');
        await seedDemoData();
      }
    })().catch((err) => {
      seededPromise = null;
      throw err;
    });
  }
  await seededPromise;
}

app.get('/api/health', (req, res, next) => {
  if (!process.env.MONGODB_URI) {
    return res.status(200).json({
      success: true,
      message: 'ZAYDA API is healthy (Zero-DB Demo mode)',
      data: { demoMode: true, timestamp: new Date().toISOString() },
    });
  }
  return next();
});

app.use('/api', async (req, res, next) => {
  if (!process.env.MONGODB_URI) {
    return res.status(503).json({
      success: false,
      code: 'DEMO_NO_DB',
      message: 'MONGODB_URI is not configured; using built-in MVP demo mode.',
    });
  }

  try {
    await connectDB();
    await ensureSeededIfEnabled();
    return next();
  } catch (err) {
    console.error('Vercel backend DB initialization error:', err);
    return res.status(503).json({
      success: false,
      code: 'DEMO_NO_DB',
      message: 'Database unavailable; falling back to built-in demo mode.',
    });
  }
});

app.use(coreApp);

export default app;
