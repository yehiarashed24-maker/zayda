import { Product } from '../models/Product.js';
import { Store } from '../models/Store.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/sanitize.js';
import { buildCityRegex } from '../utils/cityMatcher.js';

async function buildPublicProductFilter(query = {}) {
  const now = new Date();
  const storeFilter = { isApproved: true, isActive: true };
  const cityRegex = buildCityRegex(query.city);
  if (cityRegex) {
    storeFilter.city = cityRegex;
  }
  const approvedStores = await Store.find(storeFilter).select('_id');
  const approvedStoreIds = approvedStores.map((s) => s._id);

  const filter = {
    isActive: true,
    store: { $in: approvedStoreIds },
    $or: [{ expiryDate: null }, { expiryDate: { $gt: now } }],
  };

  // Default to available items unless explicitly requested otherwise
  if (query.available !== 'false') {
    filter.quantityAvailable = { $gt: 0 };
    filter.isAvailable = true;
  }

  if (query.store) {
    const requestedInApproved = approvedStoreIds.some((id) => id.toString() === query.store);
    filter.store = requestedInApproved ? query.store : null;
  }

  if (query.category) {
    const cats = String(query.category)
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    if (cats.length > 1) {
      filter.category = { $in: cats };
    } else if (cats.length === 1) {
      filter.category = cats[0];
    }
  }

  if (query.productType) {
    filter.productType = query.productType;
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.discountedPrice = {};
    if (query.minPrice !== undefined && query.minPrice !== '') {
      filter.discountedPrice.$gte = Number(query.minPrice);
    }
    if (query.maxPrice !== undefined && query.maxPrice !== '') {
      filter.discountedPrice.$lte = Number(query.maxPrice);
    }
    if (Object.keys(filter.discountedPrice).length === 0) {
      delete filter.discountedPrice;
    }
  }

  if (query.minDiscount !== undefined && query.minDiscount !== '') {
    filter.discountPercentage = { $gte: Number(query.minDiscount) };
  }

  if (query.q && String(query.q).trim()) {
    const regex = new RegExp(escapeRegex(String(query.q).trim()), 'i');
    filter.$and = [
      {
        $or: [{ name: regex }, { description: regex }],
      },
    ];
  }

  return filter;
}

function buildSort(sortParam) {
  switch (sortParam) {
    case 'price_asc':
      return { discountedPrice: 1 };
    case 'price_desc':
      return { discountedPrice: -1 };
    case 'discount_desc':
      return { discountPercentage: -1 };
    case 'expiry_asc':
      return { expiryDate: 1 };
    default:
      return { createdAt: -1 };
  }
}

export const listProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const skip = (page - 1) * limit;

  const filter = await buildPublicProductFilter(req.query);
  const sort = buildSort(req.query.sort);

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('store', 'name category city address phone openingHours averageRating')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Products retrieved successfully', {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 8));
  const filter = await buildPublicProductFilter({ available: 'true', city: req.query.city });

  const items = await Product.find(filter)
    .populate('store', 'name category city address averageRating')
    .sort({ isFeatured: -1, discountPercentage: -1, createdAt: -1 })
    .limit(limit);

  return sendResponse(res, 200, 'Featured products retrieved successfully', { items });
});

export const getNearExpiryProducts = asyncHandler(async (req, res) => {
  req.query.productType = 'NEAR_EXPIRY';
  if (!req.query.sort) req.query.sort = 'expiry_asc';
  return listProducts(req, res);
});

export const getSurplusProducts = asyncHandler(async (req, res) => {
  req.query.productType = 'END_OF_DAY_SURPLUS';
  return listProducts(req, res);
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate(
    'store',
    'name description category city address phone openingHours averageRating reviewCount isApproved isActive'
  );

  if (!product || !product.isActive || !product.store || !product.store.isApproved || !product.store.isActive) {
    throw new ApiError(404, 'Product not found');
  }

  return sendResponse(res, 200, 'Product retrieved successfully', { product });
});
