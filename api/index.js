import { env } from '../backend/src/config/env.js';
import { connectDB } from '../backend/src/config/db.js';
import { createApp } from '../backend/src/app.js';

const app = createApp();
let seededPromise = null;

async function ensureSeededIfEnabled() {
  if (!env.autoSeedDemo) return;
  if (!seededPromise) {
    seededPromise = (async () => {
      const { Store } = await import('../backend/src/models/Store.js');
      const count = await Store.estimatedDocumentCount();
      if (count === 0) {
        const { seedDemoData } = await import('../backend/src/utils/seedDemo.js');
        await seedDemoData();
      }
    })().catch((err) => {
      seededPromise = null;
      throw err;
    });
  }
  await seededPromise;
}

/**
 * Vercel Serverless Function entrypoint wrapping the ZAYDA Express app.
 */
export default async function handler(req, res) {
  const pathOnly = (req.url || '').split('?')[0];
  if (pathOnly === '/api/health') {
    if (!process.env.MONGODB_URI) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(
        JSON.stringify({
          success: true,
          message: 'ZAYDA API is healthy (Zero-DB Demo mode)',
          data: { demoMode: true, timestamp: new Date().toISOString() },
        })
      );
    }
    return app(req, res);
  }

  if (!process.env.MONGODB_URI) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(
      JSON.stringify({
        success: false,
        code: 'DEMO_NO_DB',
        message: 'MONGODB_URI is not configured; using built-in MVP demo mode.',
      })
    );
  }

  try {
    await connectDB();
    await ensureSeededIfEnabled();
    return app(req, res);
  } catch (err) {
    console.error('Vercel API initialization error:', err);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(
      JSON.stringify({
        success: false,
        code: 'DEMO_NO_DB',
        message: 'Database unavailable; falling back to built-in demo mode.',
      })
    );
  }
}
