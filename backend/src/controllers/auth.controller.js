import User from '../models/user.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';
import crypto from 'crypto';

const sendAuth = (user, statusCode, res) => {
  const token = signToken(user._id);
  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    addresses: user.addresses,
    wishlist: user.wishlist
  };
  res.status(statusCode).json({ token, user: safeUser });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new AppError('Email is already registered', 409);
  const user = await User.create({ name, email, password });
  sendAuth(user, 201, res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  sendAuth(user, 200, res);
});

export const me = asyncHandler(async (req, res) => {
  await req.user.populate('wishlist');
  res.json({ user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'addresses'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  await req.user.save();
  res.json({ user: req.user });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw new AppError('No account found with that email', 404);

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  res.json({
    message: 'Password reset link generated',
    resetUrl: `${clientUrl}/reset-password/${resetToken}`
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  }).select('+password');

  if (!user) throw new AppError('Reset link is invalid or expired', 400);
  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  sendAuth(user, 200, res);
});

export const getWishlist = asyncHandler(async (req, res) => {
  await req.user.populate('wishlist');
  res.json({ products: req.user.wishlist });
});

export const addWishlist = asyncHandler(async (req, res) => {
  const productId = req.params.productId;
  if (!req.user.wishlist.some((id) => id.toString() === productId)) {
    req.user.wishlist.push(productId);
    await req.user.save({ validateBeforeSave: false });
  }
  await req.user.populate('wishlist');
  res.json({ wishlist: req.user.wishlist });
});

export const removeWishlist = asyncHandler(async (req, res) => {
  req.user.wishlist = req.user.wishlist.filter((id) => id.toString() !== req.params.productId);
  await req.user.save({ validateBeforeSave: false });
  await req.user.populate('wishlist');
  res.json({ wishlist: req.user.wishlist });
});
