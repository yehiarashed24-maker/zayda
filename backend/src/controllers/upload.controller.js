import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { uploadImageBuffer } from '../services/upload.service.js';

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Image file is required (field name: "image")');
  }

  const folder = req.query.type === 'store' ? 'zayda/stores' : 'zayda/products';
  const uploaded = await uploadImageBuffer(req.file.buffer, folder);

  return sendResponse(res, 201, 'Image uploaded successfully', uploaded);
});
