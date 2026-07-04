import Order from '../models/order.model.js';
import Product from '../models/product.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const priceSummary = (items) => {
  const itemsPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice >= 999 ? 0 : 79;
  const taxPrice = Number((itemsPrice * 0.18).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));
  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
};

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, paymentResult } = req.body;
  if (!items?.length) throw new AppError('Order must contain at least one item', 400);

  const productIds = items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true });
  const mapped = items.map((item) => {
    const product = products.find((p) => p._id.toString() === item.product);
    if (!product) throw new AppError('A product in your cart is unavailable', 400);
    if (product.countInStock < item.quantity) {
      throw new AppError(`${product.name} does not have enough stock`, 400);
    }
    return {
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url,
      price: product.price,
      quantity: item.quantity
    };
  });

  const summary = priceSummary(mapped);
  const order = await Order.create({
    user: req.user._id,
    items: mapped,
    shippingAddress,
    paymentMethod,
    paymentResult,
    ...summary,
    isPaid: paymentMethod === 'cod' ? false : Boolean(paymentResult?.razorpayPaymentId),
    paidAt: paymentResult?.razorpayPaymentId ? new Date() : undefined,
    status: paymentResult?.razorpayPaymentId ? 'paid' : 'pending'
  });

  await Promise.all(
    mapped.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { countInStock: -item.quantity } })
    )
  );

  res.status(201).json({ order });
});

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new AppError('Order not found', 404);
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to view this order', 403);
  }
  res.json({ order });
});

export const listOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);

  order.status = req.body.status || order.status;
  if (order.status === 'delivered') order.deliveredAt = new Date();
  await order.save();
  res.json({ order });
});
