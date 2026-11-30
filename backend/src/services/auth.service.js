import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const VALID_GOOGLE_ISSUERS = new Set([
  'accounts.google.com',
  'https://accounts.google.com',
]);

let customVerifier = null;

/**
 * Test hook to inject a deterministic Google token verifier in automated tests.
 */
export function setGoogleTokenVerifierForTest(verifierFn) {
  customVerifier = verifierFn;
}

export async function verifyGoogleIdToken(idToken) {
  if (customVerifier) {
    return customVerifier(idToken);
  }

  if (!env.googleClientId) {
    throw new ApiError(500, 'Google OAuth Client ID is not configured on the server');
  }

  const client = new OAuth2Client(env.googleClientId);
  let ticket;
  try {
    ticket = await client.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
  } catch {
    throw new ApiError(401, 'Invalid or expired Google ID token');
  }

  const payload = ticket.getPayload();
  if (!payload) {
    throw new ApiError(401, 'Unable to read Google identity payload');
  }

  if (!VALID_GOOGLE_ISSUERS.has(payload.iss)) {
    throw new ApiError(401, 'Invalid Google token issuer');
  }

  if (payload.aud !== env.googleClientId) {
    throw new ApiError(401, 'Google token audience mismatch');
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (payload.exp && payload.exp <= nowSeconds) {
    throw new ApiError(401, 'Google ID token has expired');
  }

  if (!payload.email_verified || !payload.email) {
    throw new ApiError(403, 'A verified Google email address is required');
  }

  if (!payload.sub) {
    throw new ApiError(401, 'Missing Google subject identifier');
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split('@')[0],
    avatar: payload.picture || '',
    emailVerified: Boolean(payload.email_verified),
  };
}

export function issueAppJwt(user) {
  if (!env.jwtSecret) {
    throw new ApiError(500, 'JWT_SECRET is not configured on the server');
  }
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function authenticateWithGoogle(idToken) {
  const googleProfile = await verifyGoogleIdToken(idToken);

  if (!googleProfile.emailVerified) {
    throw new ApiError(403, 'Google email must be verified');
  }

  let user = await User.findOne({ googleId: googleProfile.googleId });

  if (!user) {
    const isBootstrapAdmin = env.adminBootstrapEmails.includes(googleProfile.email);
    user = await User.create({
      googleId: googleProfile.googleId,
      email: googleProfile.email,
      name: googleProfile.name,
      avatar: googleProfile.avatar,
      role: isBootstrapAdmin ? 'admin' : 'customer',
      isActive: true,
    });
  } else {
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been suspended');
    }
    // Keep email/avatar fresh from Google while never letting Google overwrite role
    let dirty = false;
    if (googleProfile.email && user.email !== googleProfile.email) {
      user.email = googleProfile.email;
      dirty = true;
    }
    if (googleProfile.avatar && user.avatar !== googleProfile.avatar) {
      user.avatar = googleProfile.avatar;
      dirty = true;
    }
    if (dirty) await user.save();
  }

  const token = issueAppJwt(user);
  return { token, user: user.toSafeJSON() };
}
