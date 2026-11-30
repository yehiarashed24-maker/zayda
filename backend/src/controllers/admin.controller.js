import { User } from '../models/User.js';
import { Store } from '../models/Store.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { getPlatformSettings, updatePlatformSettings } from '../services/settings.service.js';

export const getAdminStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalMerchants,
    totalDelivery,
    totalStores,
    pendingApplications,
    activeProducts,
    orders,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'merchant' }),
    User.countDocuments({ role: 'delivery' }),
    Store.countDocuments({ isApproved: true }),
    Store.countDocuments({ applicationStatus: 'PENDING' }),
    Product.countDocuments({ isActive: true, isAvailable: true }),
    Order.find().select('orderStatus subtotal totalAmount financials'),
  ]);

  const completedOrders = orders.filter((o) => o.orderStatus === 'DELIVERED');
  const grossOrderValue = completedOrders.reduce(
    (s, o) => s + Number(o.financials?.grossOrderValue || o.subtotal || 0),
    0
  );
  const platformCommissionRevenue = completedOrders.reduce(
    (s, o) => s + Number(o.financials?.platformCommission || 0),
    0
  );
  const platformContributionMargin = completedOrders.reduce(
    (s, o) => s + Number(o.financials?.platformContributionMargin || 0),
    0
  );

  return sendResponse(res, 200, 'Platform statistics retrieved', {
    stats: {
      totalUsers,
      totalMerchants,
      totalDelivery,
      totalStores,
      pendingApplications,
      activeProducts,
      totalOrders: orders.length,
      completedOrders: completedOrders.length,
      grossOrderValue: Number(grossOrderValue.toFixed(2)),
      platformCommissionRevenue: Number(platformCommissionRevenue.toFixed(2)),
      platformContributionMargin: Number(platformContributionMargin.toFixed(2)),
    },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(100);
  return sendResponse(res, 200, 'Users retrieved', {
    items: users.map((u) => u.toSafeJSON()),
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (user._id.equals(req.user._id) && req.body.isActive === false) {
    throw new ApiError(400, 'Admins cannot suspend their own account');
  }

  if (req.body.isActive !== undefined) user.isActive = req.body.isActive;
  if (req.body.role !== undefined) user.role = req.body.role;
  await user.save();

  return sendResponse(res, 200, 'User updated successfully', {
    user: user.toSafeJSON(),
  });
});

export const listMerchantApplications = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    filter.applicationStatus = req.query.status;
  }
  const items = await Store.find(filter)
    .populate('owner', 'name email phone role isActive')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Merchant applications retrieved', { items });
});

export const reviewMerchantApplication = asyncHandler(async (req, res) => {
  const store = await Store.findById(req.params.storeId);
  if (!store) throw new ApiError(404, 'Merchant application not found');

  const { status, rejectionReason } = req.body;
  store.applicationStatus = status;

  if (status === 'APPROVED') {
    store.isApproved = true;
    store.isActive = true;
    store.rejectionReason = '';
    await User.findByIdAndUpdate(store.owner, { role: 'merchant' });
  } else {
    store.isApproved = false;
    store.rejectionReason = rejectionReason || 'Application did not meet criteria';
  }

  await store.save();
  await store.populate('owner', 'name email phone role');

  return sendResponse(res, 200, `Merchant application ${status.toLowerCase()}`, { store });
});

export const listAllOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.orderStatus = req.query.status;

  const items = await Order.find(filter)
    .populate('customer', 'name email phone')
    .populate('store', 'name city')
    .populate('assignedDeliveryPerson', 'name email phone')
    .sort({ createdAt: -1 })
    .limit(100);

  return sendResponse(res, 200, 'Orders retrieved', { items });
});

export const assignDeliveryPerson = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  if (order.deliveryMethod !== 'DELIVERY') {
    throw new ApiError(400, 'Pickup orders do not require delivery assignment');
  }

  if (['DELIVERED', 'CANCELLED', 'REJECTED'].includes(order.orderStatus)) {
    throw new ApiError(400, `Cannot assign delivery to an order in ${order.orderStatus} status`);
  }

  const courier = await User.findById(req.body.deliveryPersonId);
  if (!courier || courier.role !== 'delivery' || !courier.isActive) {
    throw new ApiError(400, 'Selected user must be an active delivery person');
  }

  order.assignedDeliveryPerson = courier._id;
  await order.save();
  await order.populate('assignedDeliveryPerson', 'name email phone');

  return sendResponse(res, 200, 'Delivery person assigned successfully', { order });
});

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await getPlatformSettings();
  return sendResponse(res, 200, 'Platform settings retrieved', { settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await updatePlatformSettings(req.body);
  return sendResponse(res, 200, 'Platform settings updated', { settings });
});
