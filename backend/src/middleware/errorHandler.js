import multer from 'multer';
import mongoose from 'mongoose';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Image file is too large. Maximum allowed size is 5MB.';
    } else {
      message = `Upload error: ${err.message}`;
    }
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Database validation failed';
    details = Object.values(err.errors).map((e) => ({
      path: e.path,
      message: e.message,
    }));
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid identifier for field "${err.path}"`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const dupFields = Object.keys(err.keyPattern || {}).join(', ');
    message = dupFields
      ? `Duplicate value for field(s): ${dupFields}`
      : 'Resource already exists';
  }

  if (statusCode >= 500 && env.isProduction) {
    message = 'Internal server error';
    details = null;
  }

  const response = {
    success: false,
    message,
  };

  if (details) {
    response.details = details;
  }

  if (!env.isProduction && statusCode >= 500 && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}
