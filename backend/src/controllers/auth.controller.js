import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { authenticateWithGoogle, issueAppJwt } from '../services/auth.service.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Store } from '../models/Store.js';

const DEMO_GOOGLE_IDS = {
  customer: 'demo-google-customer-001',
  merchant: 'demo-google-merchant-001',
  delivery: 'demo-google-delivery-001',
  admin: 'demo-google-admin-001',
};

export const googleLogin = asyncHandler(async (req, res) => {
  const { idToken } = req.body;
  const result = await authenticateWithGoogle(idToken);
  return sendResponse(res, 200, 'Signed in with Google successfully', result);
});

/**
 * Development/Demo-only instant role sign-in for Judges & MVP walkthroughs.
 * Strictly disabled in production (returns 404).
 */
export const demoLogin = asyncHandler(async (req, res) => {
  if (!env.enableDemoAuth) {
    throw new ApiError(404, 'Demo login is disabled in production');
  }

  const { role } = req.body;
  const googleId = DEMO_GOOGLE_IDS[role];
  const user = await User.findOne({ googleId });

  if (!user) {
    throw new ApiError(404, `Demo ${role} account not seeded yet`);
  }

  const token = issueAppJwt(user);
  const store = await Store.findOne({ owner: user._id }).select(
    'name category city applicationStatus isApproved isActive'
  );

  return sendResponse(res, 200, `Signed in as demo ${role}`, {
    token,
    user: user.toSafeJSON(),
    store: store || null,
  });
});

export const courierLogin = asyncHandler(async (req, res) => {
  if (!env.enableDemoAuth && !process.env.COURIER_ACCESS_CODE) {
    throw new ApiError(503, 'Courier login code is not configured');
  }

  const { phone, courierCode } = req.body;
  if (courierCode !== env.courierAccessCode) {
    throw new ApiError(401, 'Invalid courier phone or access code');
  }

  const user = await User.findOne({ phone, role: 'delivery', isActive: true });
  if (!user) {
    throw new ApiError(401, 'Invalid courier phone or access code');
  }

  const token = issueAppJwt(user);
  return sendResponse(res, 200, 'Signed in to courier portal', {
    token,
    user: user.toSafeJSON(),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id }).select(
    'name category city applicationStatus isApproved isActive'
  );
  return sendResponse(res, 200, 'Authenticated user profile retrieved', {
    user: req.user.toSafeJSON(),
    store: store || null,
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  // Explicitly allow only safe profile fields (never role, googleId, or isActive)
  const { name, phone } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();

  return sendResponse(res, 200, 'Profile updated successfully', {
    user: req.user.toSafeJSON(),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  // Stateless JWT logout; client discards stored token
  return sendResponse(res, 200, 'Logged out successfully');
});
