import { Order } from '../models/Order.js';
import { Store } from '../models/Store.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { createOrderForCustomer, restoreOrderInventory } from '../services/order.service.js';
import { getPlatformSettings } from '../services/settings.service.js';

export const getCheckoutConfig = asyncHandler(async (_req, res) => {
  const settings = await getPlatformSettings();
  return sendResponse(res, 200, 'Checkout configuration retrieved', {
    defaultDeliveryFee: settings.defaultDeliveryFee,
    supportedPaymentMethods: ['CASH_ON_DELIVERY', 'CASH_ON_PICKUP'],
    supportedDeliveryMethods: ['DELIVERY', 'PICKUP'],
  });
});

export const createOrder = asyncHandler(async (req, res) => {
  const { order, deduplicated } = await createOrderForCustomer(req.user, req.body);
  return sendResponse(
    res,
    deduplicated ? 200 : 201,
    deduplicated ? 'Order already submitted' : 'Order placed successfully',
    { order }
  );
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const items = await Order.find({ customer: req.user._id })
    .populate('store', 'name city address phone')
    .populate('assignedDeliveryPerson', 'name phone')
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Orders retrieved successfully', { items });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('store', 'name city address phone owner')
    .populate('customer', 'name email phone')
    .populate('assignedDeliveryPerson', 'name phone');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  const userId = req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  const isCustomer = order.customer && order.customer._id.toString() === userId;
  const isDelivery =
    order.assignedDeliveryPerson && order.assignedDeliveryPerson._id.toString() === userId;

  let isMerchantOwner = false;
  if (req.user.role === 'merchant') {
    const store = await Store.findOne({ owner: req.user._id }).select('_id');
    isMerchantOwner = Boolean(store && store._id.equals(order.store._id));
  }

  if (!isAdmin && !isCustomer && !isDelivery && !isMerchantOwner) {
    throw new ApiError(403, 'You do not have permission to view this order');
  }

  return sendResponse(res, 200, 'Order retrieved successfully', { order });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  if (!order.customer.equals(req.user._id)) {
    throw new ApiError(403, 'You can only cancel your own orders');
  }
  if (order.orderStatus !== 'PENDING') {
    throw new ApiError(400, 'Only PENDING orders can be cancelled by the customer');
  }

  order.orderStatus = 'CANCELLED';
  await restoreOrderInventory(order);
  await order.save();

  return sendResponse(res, 200, 'Order cancelled and inventory restored', { order });
});
