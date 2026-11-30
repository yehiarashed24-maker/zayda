import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { chatWithZaydaAi } from '../services/ai.service.js';

export const aiChat = asyncHandler(async (req, res) => {
  const { message, history } = req.body;
  // Identity comes strictly from authenticated middleware (req.user), never from request body
  const result = await chatWithZaydaAi({
    message,
    history,
    user: req.user || null,
  });

  return sendResponse(res, 200, 'AI response generated', result);
});
