// server/models/Certificate.js
import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true, // e.g. CH-MOD-2026-001
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipientName: { type: String, required: true, trim: true, maxlength: 80 },
    username: { type: String, required: true, lowercase: true, trim: true, index: true },
    college: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    roleTitle: {
      type: String,
      default: 'Campus Lead & Content Moderator',
      trim: true,
      maxlength: 100,
    },
    tenureText: {
      type: String,
      default: '1 Semester (3+ Months)',
      trim: true,
      maxlength: 80,
    },
    // Total verified contribution counted at issuance time
    resourcesCount: { type: Number, required: true, min: 0 },
    moderatedCount: { type: Number, default: 0, min: 0 },
    authoredCount: { type: Number, default: 0, min: 0 },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    issuedAt: { type: Date, default: Date.now },
    revoked: { type: Boolean, default: false },
    revokedReason: { type: String, default: '', trim: true, maxlength: 200 },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

certificateSchema.index({ user: 1, revoked: 1, issuedAt: -1 });

export const Certificate = mongoose.model('Certificate', certificateSchema);