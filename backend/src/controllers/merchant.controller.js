import { Store } from '../models/Store.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { restoreOrderInventory } from '../services/order.service.js';

async function requireApprovedMerchantStore(userId) {
  const store = await Store.findOne({ owner: userId });
  if (!store) {
    throw new ApiError(404, 'Merchant store not found');
  }
  if (!store.isApproved || store.applicationStatus !== 'APPROVED') {
    throw new ApiError(403, 'Your merchant store must be approved by an admin first');
  }
  if (!store.isActive) {
    throw new ApiError(403, 'Your merchant store is currently suspended');
  }
  return store;
}

export const submitMerchantApplication = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin' || req.user.role === 'delivery') {
    throw new ApiError(400, 'Admin or delivery accounts cannot apply as merchants');
  }

  const existing = await Store.findOne({ owner: req.user._id });
  if (existing) {
    if (existing.applicationStatus === 'APPROVED') {
      throw new ApiError(409, 'You already have an approved merchant store');
    }
    if (existing.applicationStatus === 'PENDING') {
      throw new ApiError(409, 'You already have a pending merchant application');
    }
    // Allow re-applying if previously rejected
    Object.assign(existing, {
      ...req.body,
      applicationStatus: 'PENDING',
      isApproved: false,
      rejectionReason: '',
    });
    await existing.save();
    return sendResponse(res, 200, 'Merchant application resubmitted for admin approval', {
      store: existing,
    });
  }

  const store = await Store.create({
    ...req.body,
    owner: req.user._id,
    applicationStatus: 'PENDING',
    isApproved: false,
    isActive: true,
  });

  return sendResponse(res, 201, 'Merchant application submitted and pending admin approval', {
    store,
  });
});

export const getMerchantProfile = asyncHandler(async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  return sendResponse(res, 200, 'Merchant profile retrieved successfully', {
    user: req.user.toSafeJSON(),
    store: store || null,
  });
});

export const updateMerchantStore = asyncHandler(async (req, res) => {
  const store = await requireApprovedMerchantStore(req.user._id);
  const allowedFields = [
    'name',
    'description',
    'category',
    'address',
    'city',
    'phone',
    'openingHours',
    'logo',
    'coverImage',
  ];
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      store[field] = req.body[field];
    }
  }
  await store.save();

  return sendResponse(res, 200, 'Store details updated successfully', { store });
});

export const getMerchantDashboard = asyncHandler(async (req, res) => {
  const store = await requireApprovedMerchantStore(req.user._id);

  const [products, orders] = await Promise.all([
    Product.find({ store: store._id, isActive: true }),
    Order.find({ store: store._id }),
  ]);

  const completedOrders = orders.filter((o) => o.orderStatus === 'DELIVERED');
  const activeOrders = orders.filter((o) =>
    ['PENDING', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(
      o.orderStatus
    )
  );

  const grossSales = completedOrders.reduce(
    (sum, o) => sum + Number(o.financials?.grossOrderValue || o.subtotal || 0),
    0
  );
  const netEarnings = completedOrders.reduce(
    (sum, o) => sum + Number(o.financials?.merchantNetEarnings || 0),
    0
  );
  const totalCommission = completedOrders.reduce(
    (sum, o) => sum + Number(o.financials?.platformCommission || 0),
    0
  );

  return sendResponse(res, 200, 'Merchant dashboard loaded successfully', {
    store,
    stats: {
      totalProducts: products.length,
      availableProducts: products.filter((p) => p.isAvailable && p.quantityAvailable > 0).length,
      totalOrders: orders.length,
      activeOrders: activeOrders.length,
      completedOrders: completedOrders.length,
      grossSales: Number(grossSales.toFixed(2)),
      platformCommission: Number(totalCommission.toFixed(2)),
      netEarnings: Number(netEarnings.toFixed(2)),
    },
  });
});

export const listMerchantProducts = asyncHandler(async (req, res) => {
  const store = await requireApprovedMerchantStore(req.user._id);
  const items = await Product.find({ store: store._id, isActive: true }).sort({ createdAt: -1 });
  return sendResponse(res, 200, 'Merchant products retrieved successfully', { items });
});

export const createMerchantProduct = asyncHandler(async (req, res) => {
  const store = await requireApprovedMerchantStore(req.user._id);

  const payload = {
    ...req.body,
    store: store._id,
    expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : null,
    preparationDate: req.body.preparationDate ? new Date(req.body.preparationDate) : null,
    pickupDeadline: req.body.pickupDeadline ? new Date(req.body.pickupDeadline) : null,
  };

  // Prevent inventing an expiry date for END_OF_DAY_SURPLUS unless merchant supplied one
  if (payload.productType === 'END_OF_DAY_SURPLUS' && !req.body.expiryDate) {
    payload.expiryDate = null;
  }

  const product = await Product.create(payload);
  return sendResponse(res, 201, 'Product created successfully', { product });
});

export const updateMerchantProduct = asyncHandler(async (req, res) => {
  const store = await requireApprovedMerchantStore(req.user._id);
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  if (!product.store.equals(store._id)) {
    throw new ApiError(403, 'You can only update products belonging to your own store');
  }

  const allowedFields = [
    'name',
    'description',
    'images',
    'category',
    'productType',
    'originalPrice',
    'discountedPrice',
    'quantityAvailable',
    'expiryDate',
    'preparationDate',
    'pickupDeadline',
    'storageInstructions',
    'allergens',
    'isFeatured',
    'isActive',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (['expiryDate', 'preparationDate', 'pickupDeadline'].includes(field)) {
        product[field] = req.body[field] ? new Date(req.body[field]) : null;
      } else {
        product[field] = req.body[field];
      }
    }
  }

  await product.save();
  return sendResponse(res, 200, 'Product updated successfully', { product });
});

export const deleteMerchantProduct = asyncHandler(async (req, res) => {
  const store = await requireApprovedMerchantStore(req.user._id);
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  if (!product.store.equals(store._id)) {
    throw new ApiError(403, 'You can only delete products belonging to your own store');
  }

  product.isActive = false;
  product.isAvailable = false;
  await product.save();

  return sendResponse(res, 200, 'Product removed from marketplace');
});

export const listMerchantOrders = asyncHandler(async (req, res) => {
  const store = await requireApprovedMerchantStore(req.user._id);
  const filter = { store: store._id };
  if (req.query.status) {
    filter.orderStatus = req.query.status;
  }

  const items = await Order.find(filter)
    .populate('customer', 'name email phone')
    .populate('assignedDeliveryPerson', 'name phone')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Merchant orders retrieved successfully', { items });
});

const ALLOWED_MERCHANT_TRANSITIONS = {
  PENDING: ['ACCEPTED', 'REJECTED'],
  ACCEPTED: ['PREPARING', 'REJECTED'],
  PREPARING: ['READY_FOR_PICKUP'],
  READY_FOR_PICKUP: ['DELIVERED'], // Only allowed when deliveryMethod === 'PICKUP'
};

export const updateMerchantOrderStatus = asyncHandler(async (req, res) => {
  const store = await requireApprovedMerchantStore(req.user._id);
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  if (!order.store.equals(store._id)) {
    throw new ApiError(403, 'You can only manage orders belonging to your own store');
  }

  const nextStatus = req.body.status;
  const allowedNext = ALLOWED_MERCHANT_TRANSITIONS[order.orderStatus] || [];

  if (!allowedNext.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Cannot transition order from ${order.orderStatus} to ${nextStatus}`
    );
  }

  if (nextStatus === 'DELIVERED' && order.deliveryMethod !== 'PICKUP') {
    throw new ApiError(
      400,
      'Only PICKUP orders can be marked DELIVERED by the merchant. Delivery orders must be completed by the assigned delivery person.'
    );
  }

  order.orderStatus = nextStatus;

  if (nextStatus === 'REJECTED') {
    await restoreOrderInventory(order);
  }
  if (nextStatus === 'DELIVERED') {
    order.paymentStatus = 'PAID';
  }

  await order.save();
  return sendResponse(res, 200, 'Order status updated successfully', { order });
});
