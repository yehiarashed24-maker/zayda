import { PlatformSetting } from '../models/PlatformSetting.js';
import { env } from '../config/env.js';

export async function getPlatformSettings() {
  let settings = await PlatformSetting.findOne({ key: 'default' });
  if (!settings) {
    settings = await PlatformSetting.create({
      key: 'default',
      commissionPercent: env.platformCommissionPercent,
      defaultDeliveryFee: env.defaultDeliveryFee,
      courierCost: env.defaultCourierCost,
    });
  }
  return settings;
}

export async function updatePlatformSettings(updates) {
  const settings = await getPlatformSettings();
  if (updates.commissionPercent !== undefined) {
    settings.commissionPercent = updates.commissionPercent;
  }
  if (updates.defaultDeliveryFee !== undefined) {
    settings.defaultDeliveryFee = updates.defaultDeliveryFee;
  }
  if (updates.courierCost !== undefined) {
    settings.courierCost = updates.courierCost;
  }
  await settings.save();
  return settings;
}
