import mongoose from 'mongoose';

const wishlistItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }
  },
  { _id: false, timestamps: true }
);

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    items: [wishlistItemSchema]
  },
  { timestamps: true }
);

wishlistSchema.index({ user: 1, 'items.product': 1 });

export default mongoose.model('Wishlist', wishlistSchema);