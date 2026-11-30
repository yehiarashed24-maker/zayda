import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    deliveryProcess: {
      type: String,
      enum: ['', 'excellent', 'good', 'fair', 'poor'],
      default: '',
    },
    improvement: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    locale: {
      type: String,
      enum: ['ar', 'en'],
      default: 'ar',
    },
  },
  { timestamps: true }
);

export const Feedback = mongoose.model('Feedback', feedbackSchema);
