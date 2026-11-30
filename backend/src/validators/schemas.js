import { z } from 'zod';
import { STORE_CATEGORIES } from '../models/Store.js';
import { PRODUCT_CATEGORIES, PRODUCT_TYPES } from '../models/Product.js';
import { DELIVERY_METHODS, PAYMENT_METHODS } from '../models/Order.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const googleAuthSchema = z.object({
  idToken: z.string().min(10, 'Google ID token is required'),
});

export const demoLoginSchema = z.object({
  role: z.enum(['customer', 'merchant', 'admin', 'delivery']),
});

export const courierLoginSchema = z.object({
  phone: z.string().trim().min(6, 'Courier phone number is required').max(30),
  courierCode: z.string().trim().min(3, 'Courier access code is required').max(60),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional(),
});

export const merchantApplicationSchema = z.object({
  name: z.string().trim().min(2, 'Store name is required').max(140),
  description: z.string().trim().max(1000).optional().default(''),
  category: z.enum(STORE_CATEGORIES),
  address: z.string().trim().min(5, 'Store address is required').max(300),
  city: z.string().trim().min(2, 'City is required').max(80),
  phone: z.string().trim().min(7, 'Phone number is required').max(30),
  openingHours: z.string().trim().max(120).optional().default('09:00 - 23:00'),
  logo: z.string().url().optional().or(z.literal('')).default(''),
  coverImage: z.string().url().optional().or(z.literal('')).default(''),
});

export const merchantStoreUpdateSchema = merchantApplicationSchema.partial();

const baseProductFields = {
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(1500).optional().default(''),
  images: z.array(z.string().min(1)).max(5).optional().default([]),
  category: z.enum(PRODUCT_CATEGORIES),
  productType: z.enum(PRODUCT_TYPES),
  originalPrice: z.coerce.number().positive('Original price must be positive'),
  discountedPrice: z.coerce.number().positive('Discounted price must be positive'),
  quantityAvailable: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
  expiryDate: z.string().datetime({ offset: true }).or(z.string().min(8)).nullable().optional(),
  preparationDate: z.string().datetime({ offset: true }).or(z.string().min(8)).nullable().optional(),
  pickupDeadline: z.string().datetime({ offset: true }).or(z.string().min(8)).nullable().optional(),
  storageInstructions: z.string().trim().max(400).optional().default(''),
  allergens: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
  isFeatured: z.boolean().optional(),
};

export const createProductSchema = z
  .object(baseProductFields)
  .superRefine((data, ctx) => {
    if (data.discountedPrice > data.originalPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['discountedPrice'],
        message: 'Discounted price must not exceed original price',
      });
    }
    if (data.productType === 'NEAR_EXPIRY' && !data.expiryDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expiryDate'],
        message: 'Near-expiry products must include an expiryDate',
      });
    }
    if (data.expiryDate) {
      const parsed = new Date(data.expiryDate);
      if (Number.isNaN(parsed.getTime()) || parsed <= new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['expiryDate'],
          message: 'Product expiryDate must be a valid future date',
        });
      }
    }
  });

export const updateProductSchema = z
  .object({
    ...baseProductFields,
    quantityAvailable: z.coerce.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
  })
  .partial()
  .superRefine((data, ctx) => {
    if (
      data.originalPrice !== undefined &&
      data.discountedPrice !== undefined &&
      data.discountedPrice > data.originalPrice
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['discountedPrice'],
        message: 'Discounted price must not exceed original price',
      });
    }
    if (data.expiryDate) {
      const parsed = new Date(data.expiryDate);
      if (Number.isNaN(parsed.getTime()) || parsed <= new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['expiryDate'],
          message: 'Product expiryDate must be a valid future date',
        });
      }
    }
  });

export const createOrderSchema = z
  .object({
    items: z
      .array(
        z.object({
          productId: z.string().regex(objectIdRegex, 'Invalid productId'),
          quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(100),
        })
      )
      .min(1, 'Cart cannot be empty')
      .max(50),
    deliveryMethod: z.enum(DELIVERY_METHODS),
    deliveryAddress: z.string().trim().max(400).optional().default(''),
    customerPhone: z.string().trim().min(7, 'Phone number is required').max(30),
    notes: z.string().trim().max(500).optional().default(''),
    paymentMethod: z.enum(PAYMENT_METHODS).optional(),
    idempotencyKey: z.string().trim().min(8).max(120).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryMethod === 'DELIVERY' && data.deliveryAddress.trim().length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deliveryAddress'],
        message: 'Delivery address is required for DELIVERY orders',
      });
    }
  });

export const merchantOrderStatusSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED', 'PREPARING', 'READY_FOR_PICKUP', 'DELIVERED']),
});

export const deliveryOrderStatusSchema = z.object({
  status: z.enum(['OUT_FOR_DELIVERY', 'DELIVERED']),
});

export const adminMerchantDecisionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  rejectionReason: z.string().trim().max(300).optional().default(''),
});

export const adminUserUpdateSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(['customer', 'merchant', 'admin', 'delivery']).optional(),
});

export const adminAssignDeliverySchema = z.object({
  deliveryPersonId: z.string().regex(objectIdRegex, 'Invalid deliveryPersonId'),
});

export const adminSettingsSchema = z.object({
  commissionPercent: z.coerce.number().min(0).max(50).optional(),
  defaultDeliveryFee: z.coerce.number().min(0).max(500).optional(),
  courierCost: z.coerce.number().min(0).max(500).optional(),
});

export const createReviewSchema = z.object({
  orderId: z.string().regex(objectIdRegex, 'Invalid orderId'),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().default(''),
});

export const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(0).max(5).optional().default(0),
  deliveryProcess: z.enum(['', 'excellent', 'good', 'fair', 'poor']).optional().default(''),
  improvement: z.string().trim().max(1000).optional().default(''),
  locale: z.enum(['ar', 'en']).optional().default('ar'),
});

export const aiChatSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        text: z.string().max(1500),
      })
    )
    .max(12)
    .optional()
    .default([]),
});
