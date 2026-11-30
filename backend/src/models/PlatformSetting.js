import mongoose from 'mongoose';

const platformSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    commissionPercent: {
      type: Number,
      required: true,
      min: 0,
      max: 50,
      default: 15,
    },
    defaultDeliveryFee: {
      type: Number,
      required: true,
      min: 0,
      default: 25,
    },
    courierCost: {
      type: Number,
      required: true,
      min: 0,
      default: 15,
    },
  },
  { timestamps: true }
);

export const PlatformSetting = mongoose.model('PlatformSetting', platformSettingSchema);
