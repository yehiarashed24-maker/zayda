import { Feedback } from '../models/Feedback.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

export const submitFeedback = asyncHandler(async (req, res) => {
  const { rating, deliveryProcess, improvement, locale } = req.body;

  if (!rating && !deliveryProcess && !improvement) {
    throw new ApiError(400, 'Please provide a rating, delivery rating, or comment');
  }

  const feedback = await Feedback.create({
    user: req.user ? req.user._id : null,
    rating,
    deliveryProcess,
    improvement,
    locale,
  });

  return sendResponse(res, 201, 'Feedback received successfully', { feedback });
});

export const listFeedback = asyncHandler(async (_req, res) => {
  const items = await Feedback.find()
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(100);
  return sendResponse(res, 200, 'Feedback retrieved', { items });
});
