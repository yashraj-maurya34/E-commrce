import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 80 },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true, index: true },
    description: { type: String, trim: true, maxlength: 500 },
    image: {
      url: String,
      publicId: String
    },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    isActive: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

categorySchema.index({ name: 'text', description: 'text' });

export default mongoose.model('Category', categorySchema);