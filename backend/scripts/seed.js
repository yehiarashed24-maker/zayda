import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { seedDemoData } from '../src/utils/seedDemo.js';

dotenv.config();

async function seed() {
  await connectDB();
  console.log('Connected to MongoDB. Seeding ZAYDA DEMO data...');
  const summary = await seedDemoData();
  console.log('Seeded DEMO data successfully:', summary);
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
