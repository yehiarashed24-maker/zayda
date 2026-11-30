import { Order } from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

export const listAssignedOrders = asyncHandler(async (req, res) => {
  // Delivery personnel may ONLY access orders explicitly assigned to them
  const items = await Order.find({ assignedDeliveryPerson: req.user._id })
    .populate('store', 'name address city phone')
    .populate('customer', 'name phone')
    .select(
      'orderNumber items subtotal deliveryFee totalAmount deliveryMethod deliveryAddress customerPhone notes paymentMethod paymentStatus orderStatus store customer createdAt updatedAt'
    )
    .sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Assigned delivery orders retrieved', { items });
});

const ALLOWED_DELIVERY_TRANSITIONS = {
  READY_FOR_PICKUP: ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
};

export const updateDeliveryOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  if (!order.assignedDeliveryPerson || !order.assignedDeliveryPerson.equals(req.user._id)) {
    throw new ApiError(403, 'You can only update orders assigned to you');
  }

  const nextStatus = req.body.status;
  const allowedNext = ALLOWED_DELIVERY_TRANSITIONS[order.orderStatus] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Cannot transition assigned order from ${order.orderStatus} to ${nextStatus}`
    );
  }

  order.orderStatus = nextStatus;
  if (nextStatus === 'DELIVERED') {
    order.paymentStatus = 'PAID';
  }
  await order.save();

  return sendResponse(res, 200, 'Delivery order status updated', { order });
});
