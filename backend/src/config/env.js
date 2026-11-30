import dotenv from 'dotenv';

dotenv.config();

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  port: toNumber(process.env.PORT, 5001),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongodbUri:
    process.env.MONGODB_URI ||
    (process.env.NODE_ENV === 'production' ? '' : 'mongodb://127.0.0.1:27017/zayda'),
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-insecure-jwt-secret-change-me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  enableDemoAuth: process.env.ENABLE_DEMO_AUTH === 'true' || process.env.NODE_ENV !== 'production',
  autoSeedDemo: process.env.AUTO_SEED_DEMO === 'true',
  courierAccessCode: process.env.COURIER_ACCESS_CODE || 'ZAYDA-DELIVERY',
  adminBootstrapEmails: (process.env.ADMIN_BOOTSTRAP_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  frontendUrl:
    process.env.FRONTEND_URL ||
    'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174',
  platformCommissionPercent: toNumber(process.env.PLATFORM_COMMISSION_PERCENT, 15),
  defaultDeliveryFee: toNumber(process.env.DEFAULT_DELIVERY_FEE, 25),
  defaultCourierCost: toNumber(process.env.DEFAULT_COURIER_COST, 15),
};

export function assertProductionSecrets() {
  if (!env.isProduction) return;
  const required = ['MONGODB_URI', 'JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
}
