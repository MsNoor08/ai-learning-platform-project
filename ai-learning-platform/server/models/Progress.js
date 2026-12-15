import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    topic: { type: String, required: true, trim: true, maxlength: 100 },
    mastery: { type: Number, default: 0, min: 0, max: 100 },
    sessions: { type: Number, default: 0 },
    lastStudied: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, topic: 1 }, { unique: true });

export default mongoose.model('Progress', progressSchema);
