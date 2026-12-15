import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    profile: {
      level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
      goals: { type: String, default: '', maxlength: 500 },
      learningStyle: {
        type: String,
        enum: ['visual', 'reading', 'hands-on', 'conversational'],
        default: 'conversational',
      },
      interests: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
