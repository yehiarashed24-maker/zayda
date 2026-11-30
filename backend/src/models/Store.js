import mongoose from 'mongoose';

export const STORE_CATEGORIES = [
  'restaurant',
  'bakery',
  'cafe',
  'supermarket',
  'grocery',
  'personal_care',
  'beauty',
  'skincare',
  'haircare',
  'pet_care',
  'flowers_plants',
  'nutrition_supplements',
];
export const APPLICATION_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];

const storeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    category: {
      type: String,
      enum: STORE_CATEGORIES,
      required: true,
      index: true,
    },
    logo: {
      type: String,
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
    },
    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
      maxlength: 80,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
      },
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    openingHours: {
      type: String,
      default: '09:00 - 23:00',
      trim: true,
      maxlength: 120,
    },
    applicationStatus: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'PENDING',
      index: true,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    isApproved: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

storeSchema.index({ name: 'text', description: 'text', city: 'text' });
storeSchema.index({ isApproved: 1, isActive: 1, city: 1, category: 1 });

export const Store = mongoose.model('Store', storeSchema);
