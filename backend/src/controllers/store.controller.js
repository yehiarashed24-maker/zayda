import { Store } from '../models/Store.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/sanitize.js';
import { buildCityRegex } from '../utils/cityMatcher.js';

export const listStores = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const skip = (page - 1) * limit;

  const filter = { isApproved: true, isActive: true };
  const cityRegex = buildCityRegex(req.query.city);
  if (cityRegex) {
    filter.city = cityRegex;
  }
  if (req.query.category) {
    filter.category = req.query.category;
  }
  if (req.query.q && String(req.query.q).trim()) {
    const regex = new RegExp(escapeRegex(String(req.query.q).trim()), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { city: regex }];
  }

  const [items, total] = await Promise.all([
    Store.find(filter).sort({ averageRating: -1, createdAt: -1 }).skip(skip).limit(limit),
    Store.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Stores retrieved successfully', {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

export const getStoreById = asyncHandler(async (req, res) => {
  const store = await Store.findOne({
    _id: req.params.id,
    isApproved: true,
    isActive: true,
  });

  if (!store) {
    throw new ApiError(404, 'Store not found');
  }

  const reviews = await Review.find({ store: store._id })
    .populate('customer', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(20);

  return sendResponse(res, 200, 'Store retrieved successfully', { store, reviews });
});

export const getStoreProducts = asyncHandler(async (req, res) => {
  const store = await Store.findOne({
    _id: req.params.id,
    isApproved: true,
    isActive: true,
  });

  if (!store) {
    throw new ApiError(404, 'Store not found');
  }

  const now = new Date();
  const items = await Product.find({
    store: store._id,
    isActive: true,
    isAvailable: true,
    quantityAvailable: { $gt: 0 },
    $or: [{ expiryDate: null }, { expiryDate: { $gt: now } }],
  })
    .populate('store', 'name category city address')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Store products retrieved successfully', { store, items });
});
