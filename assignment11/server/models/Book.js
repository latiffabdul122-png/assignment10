import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    status: { type: String, enum: ['unread', 'reading', 'completed'], default: 'unread' },
  },
  { timestamps: true }
);

bookSchema.index({ owner: 1, title: 1 }, { unique: true });

export default mongoose.model('Book', bookSchema);
