import mongoose from 'mongoose';

export const PRODUCT_TYPES = ['END_OF_DAY_SURPLUS', 'NEAR_EXPIRY'];
export const PRODUCT_CATEGORIES = [
  'meals',
  'bakery',
  'pastries',
  'groceries',
  'dairy',
  'produce',
  'beverages',
  'snacks',
  'personal_care',
  'beauty',
  'skincare',
  'haircare',
  'pet_care',
  'flowers_plants',
  'nutrition_supplements',
  'other',
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1500,
    },
    images: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      required: true,
      index: true,
    },
    productType: {
      type: String,
      enum: PRODUCT_TYPES,
      required: true,
      index: true,
    },
    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: true,
      index: true,
    },
    originalPrice: {
      type: Number,
      required: true,
      min: [0.01, 'Original price must be positive'],
    },
    discountedPrice: {
      type: Number,
      required: true,
      min: [0.01, 'Discounted price must be positive'],
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
      index: true,
    },
    quantityAvailable: {
      type: Number,
      required: true,
      min: [0, 'Quantity available cannot be negative'],
    },
    quantitySold: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiryDate: {
      type: Date,
      default: null,
      index: true,
    },
    preparationDate: {
      type: Date,
      default: null,
    },
    pickupDeadline: {
      type: Date,
      default: null,
    },
    storageInstructions: {
      type: String,
      default: '',
      trim: true,
      maxlength: 400,
    },
    allergens: {
      type: [String],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

productSchema.pre('validate', function validateProduct(next) {
  if (this.discountedPrice > this.originalPrice) {
    return next(new Error('Discounted price must not exceed original price'));
  }

  if (this.productType === 'NEAR_EXPIRY' && !this.expiryDate) {
    return next(new Error('Near-expiry products must include an expiryDate'));
  }

  // Compute accurate discount percentage from authoritative prices
  this.discountPercentage = Math.round(
    ((this.originalPrice - this.discountedPrice) / this.originalPrice) * 100
  );

  // Availability reflects real inventory and non-expired status
  const now = new Date();
  const isExpired = this.expiryDate ? this.expiryDate <= now : false;
  this.isAvailable = this.isActive && this.quantityAvailable > 0 && !isExpired;

  return next();
});

productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ isActive: 1, isAvailable: 1, productType: 1, category: 1, discountedPrice: 1 });

export const Product = mongoose.model('Product', productSchema);
