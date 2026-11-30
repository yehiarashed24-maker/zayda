import { Review } from '../models/Review.js';
import { Order } from '../models/Order.js';
import { Store } from '../models/Store.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

export const createReview = asyncHandler(async (req, res) => {
  const { orderId, rating, comment } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  if (!order.customer.equals(req.user._id)) {
    throw new ApiError(403, 'You can only review orders you placed');
  }
  if (order.orderStatus !== 'DELIVERED') {
    throw new ApiError(400, 'You can only review a store after the order is DELIVERED');
  }

  const existing = await Review.findOne({ order: order._id });
  if (existing) {
    throw new ApiError(409, 'You have already submitted a review for this order');
  }

  const review = await Review.create({
    customer: req.user._id,
    store: order.store,
    order: order._id,
    rating,
    comment,
  });

  // Recalculate store aggregate rating
  const stats = await Review.aggregate([
    { $match: { store: order.store } },
    { $group: { _id: '$store', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats[0]) {
    await Store.findByIdAndUpdate(order.store, {
      averageRating: Number(stats[0].avg.toFixed(2)),
      reviewCount: stats[0].count,
    });
  }

  await review.populate('customer', 'name avatar');
  return sendResponse(res, 201, 'Review submitted successfully', { review });
});

export const listStoreReviews = asyncHandler(async (req, res) => {
  const items = await Review.find({ store: req.params.storeId })
    .populate('customer', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(50);

  return sendResponse(res, 200, 'Store reviews retrieved', { items });
});
