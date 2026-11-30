import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Store } from '../models/Store.js';
import { Order } from '../models/Order.js';
import { getPlatformSettings } from './settings.service.js';
import { escapeRegex } from '../utils/sanitize.js';
import { buildCityRegex } from '../utils/cityMatcher.js';

function formatProductSummary(p) {
  return {
    id: p._id.toString(),
    name: p.name,
    category: p.category,
    productType: p.productType,
    originalPrice: p.originalPrice,
    discountedPrice: p.discountedPrice,
    discountPercentage: p.discountPercentage,
    quantityAvailable: p.quantityAvailable,
    expiryDate: p.expiryDate ? p.expiryDate.toISOString() : null,
    pickupDeadline: p.pickupDeadline ? p.pickupDeadline.toISOString() : null,
    storageInstructions: p.storageInstructions || null,
    allergens: Array.isArray(p.allergens) && p.allergens.length > 0 ? p.allergens : null,
    store: p.store
      ? {
          id: p.store._id?.toString(),
          name: p.store.name,
          city: p.store.city,
          category: p.store.category,
        }
      : null,
  };
}

async function getApprovedStoreIds(city) {
  const filter = { isApproved: true, isActive: true };
  const cityRegex = buildCityRegex(city);
  if (cityRegex) {
    filter.city = cityRegex;
  }
  const stores = await Store.find(filter).select('_id');
  return stores.map((s) => s._id);
}

export async function searchProducts(args = {}) {
  const now = new Date();
  const limit = Math.min(10, Math.max(1, Number(args.limit) || 6));
  const approvedStoreIds = await getApprovedStoreIds(args.city);

  const filter = {
    isActive: true,
    isAvailable: true,
    quantityAvailable: { $gt: 0 },
    store: { $in: approvedStoreIds },
    $or: [{ expiryDate: null }, { expiryDate: { $gt: now } }],
  };

  if (args.category) filter.category = args.category;
  if (args.productType) filter.productType = args.productType;
  if (args.maxPrice !== undefined && Number.isFinite(Number(args.maxPrice))) {
    filter.discountedPrice = { $lte: Number(args.maxPrice) };
  }
  if (args.query && String(args.query).trim()) {
    const regex = new RegExp(escapeRegex(String(args.query).trim()), 'i');
    filter.$and = [{ $or: [{ name: regex }, { description: regex }] }];
  }

  const products = await Product.find(filter)
    .populate('store', 'name city category')
    .sort({ discountedPrice: 1, discountPercentage: -1 })
    .limit(limit);

  return {
    count: products.length,
    products: products.map(formatProductSummary),
  };
}

export async function getAvailableOffers(args = {}) {
  return searchProducts({
    productType: args.productType,
    maxPrice: args.maxPrice,
    city: args.city,
    limit: args.limit || 8,
  });
}

export async function getProductDetails(args = {}) {
  const now = new Date();
  let product = null;

  if (args.productId && mongoose.Types.ObjectId.isValid(args.productId)) {
    product = await Product.findById(args.productId).populate(
      'store',
      'name city address category phone openingHours isApproved isActive'
    );
  } else if (args.productName) {
    const regex = new RegExp(escapeRegex(String(args.productName).trim()), 'i');
    const approvedIds = await getApprovedStoreIds();
    product = await Product.findOne({
      name: regex,
      isActive: true,
      store: { $in: approvedIds },
    }).populate('store', 'name city address category phone openingHours isApproved isActive');
  }

  if (
    !product ||
    !product.isActive ||
    !product.store ||
    !product.store.isApproved ||
    !product.store.isActive
  ) {
    return { found: false, message: 'Product not found.' };
  }

  const isExpired = Boolean(product.expiryDate && product.expiryDate <= now);
  if (isExpired) {
    return {
      found: false,
      message: 'This product has expired and is no longer available for sale.',
    };
  }

  return {
    found: true,
    product: {
      ...formatProductSummary(product),
      description: product.description,
      allergenInfoAvailable: Array.isArray(product.allergens) && product.allergens.length > 0,
      storageInfoAvailable: Boolean(product.storageInstructions),
    },
  };
}

export async function searchStores(args = {}) {
  const limit = Math.min(10, Math.max(1, Number(args.limit) || 6));
  const filter = { isApproved: true, isActive: true };

  if (args.city) filter.city = new RegExp(`^${escapeRegex(args.city)}$`, 'i');
  if (args.category) filter.category = args.category;
  if (args.query && String(args.query).trim()) {
    const regex = new RegExp(escapeRegex(String(args.query).trim()), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  const stores = await Store.find(filter).sort({ averageRating: -1 }).limit(limit);
  return {
    count: stores.length,
    stores: stores.map((s) => ({
      id: s._id.toString(),
      name: s.name,
      category: s.category,
      city: s.city,
      address: s.address,
      openingHours: s.openingHours,
      averageRating: s.averageRating,
    })),
  };
}

export async function getCustomerOrders(user) {
  if (!user) {
    return {
      authenticated: false,
      message: 'User must sign in with Google to view their personal orders.',
    };
  }

  const orders = await Order.find({ customer: user._id })
    .populate('store', 'name city')
    .sort({ createdAt: -1 })
    .limit(5);

  return {
    authenticated: true,
    count: orders.length,
    orders: orders.map((o) => ({
      orderNumber: o.orderNumber,
      storeName: o.store?.name || 'Store',
      orderStatus: o.orderStatus,
      deliveryMethod: o.deliveryMethod,
      totalAmount: o.totalAmount,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
      createdAt: o.createdAt.toISOString(),
    })),
  };
}

export async function getOrderStatus(user, args = {}) {
  if (!user) {
    return {
      authenticated: false,
      message: 'User must sign in with Google to check their order status.',
    };
  }

  const filter = { customer: user._id };
  if (args.orderNumber) {
    filter.orderNumber = String(args.orderNumber).trim().toUpperCase();
  }

  const order = await Order.findOne(filter)
    .populate('store', 'name city address')
    .sort({ createdAt: -1 });

  if (!order) {
    return { found: false, message: 'No matching order found for this account.' };
  }

  return {
    found: true,
    order: {
      orderNumber: order.orderNumber,
      storeName: order.store?.name || 'Store',
      orderStatus: order.orderStatus,
      deliveryMethod: order.deliveryMethod,
      totalAmount: order.totalAmount,
      paymentStatus: order.paymentStatus,
      updatedAt: order.updatedAt.toISOString(),
    },
  };
}

export async function getDeliveryInformation() {
  const settings = await getPlatformSettings();
  return {
    defaultDeliveryFeeEGP: settings.defaultDeliveryFee,
    supportedDeliveryMethods: ['DELIVERY', 'PICKUP'],
    supportedPaymentMethods: ['CASH_ON_DELIVERY', 'CASH_ON_PICKUP'],
    estimatedDeliveryTimeNote:
      'Delivery timing depends on store preparation and courier assignment; no fixed ETA is guaranteed.',
  };
}

export const aiToolDeclarations = [
  {
    name: 'searchProducts',
    description:
      'Search currently available, non-expired ZAYDA products by keyword, category, productType (END_OF_DAY_SURPLUS or NEAR_EXPIRY), maximum discounted price (in EGP), or city.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'Search keyword for product name or description' },
        category: {
          type: 'STRING',
          description:
            'One of: meals, bakery, pastries, groceries, dairy, produce, beverages, snacks, personal_care, beauty, skincare, haircare, pet_care, flowers_plants, nutrition_supplements, other',
        },
        productType: {
          type: 'STRING',
          description: 'Either END_OF_DAY_SURPLUS or NEAR_EXPIRY',
        },
        maxPrice: { type: 'NUMBER', description: 'Maximum discounted price in EGP' },
        city: { type: 'STRING', description: 'City name filter' },
        limit: { type: 'NUMBER', description: 'Max number of products to return (up to 10)' },
      },
    },
  },
  {
    name: 'getAvailableOffers',
    description: 'Get currently available discounted offers across approved ZAYDA stores.',
    parameters: {
      type: 'OBJECT',
      properties: {
        productType: { type: 'STRING', description: 'END_OF_DAY_SURPLUS or NEAR_EXPIRY' },
        maxPrice: { type: 'NUMBER', description: 'Optional max price in EGP' },
        city: { type: 'STRING', description: 'Optional city filter' },
      },
    },
  },
  {
    name: 'getProductDetails',
    description:
      'Get verified details for a specific product including allergens, storage instructions, expiry date, price, and inventory.',
    parameters: {
      type: 'OBJECT',
      properties: {
        productId: { type: 'STRING', description: 'MongoDB product ID if known' },
        productName: { type: 'STRING', description: 'Product name to look up' },
      },
    },
  },
  {
    name: 'searchStores',
    description: 'Search approved ZAYDA stores by name, city, or category.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'Store name keyword' },
        city: { type: 'STRING', description: 'City name' },
        category: {
          type: 'STRING',
          description:
            'One of: restaurant, bakery, cafe, supermarket, grocery, personal_care, beauty, skincare, haircare, pet_care, flowers_plants, nutrition_supplements',
        },
      },
    },
  },
  {
    name: 'getCustomerOrders',
    description: 'Retrieve recent orders belonging ONLY to the currently authenticated customer.',
    parameters: { type: 'OBJECT', properties: {} },
  },
  {
    name: 'getOrderStatus',
    description:
      'Check the status of a specific order (or the latest order) belonging ONLY to the currently authenticated customer.',
    parameters: {
      type: 'OBJECT',
      properties: {
        orderNumber: { type: 'STRING', description: 'Optional ZAYDA order number like ZYD-...' },
      },
    },
  },
  {
    name: 'getDeliveryInformation',
    description: 'Get official ZAYDA delivery fee, pickup/delivery options, and payment methods.',
    parameters: { type: 'OBJECT', properties: {} },
  },
];

export async function executeAiTool(name, args, user) {
  switch (name) {
    case 'searchProducts':
      return searchProducts(args);
    case 'getAvailableOffers':
      return getAvailableOffers(args);
    case 'getProductDetails':
      return getProductDetails(args);
    case 'searchStores':
      return searchStores(args);
    case 'getCustomerOrders':
      return getCustomerOrders(user);
    case 'getOrderStatus':
      return getOrderStatus(user, args);
    case 'getDeliveryInformation':
      return getDeliveryInformation();
    default:
      return { error: `Unknown tool: ${name}` };
  }
}
