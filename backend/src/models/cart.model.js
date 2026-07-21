import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, max: 99, default: 1 },
    priceSnapshot: { type: Number, required: true, min: 0 }
  },
  { _id: false, timestamps: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    items: [cartItemSchema],
    couponCode: { type: String, trim: true, uppercase: true },
    expiresAt: { type: Date, index: { expires: '30d' } }
  },
  { timestamps: true }
);

cartSchema.index({ user: 1, 'items.product': 1 });

export default mongoose.model('Cart', cartSchema);