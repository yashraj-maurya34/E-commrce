import Product from '../models/product.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const listProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 12, 48);
  const keyword = req.query.keyword
    ? { $text: { $search: req.query.keyword } }
    : {};
  const category = req.query.category ? { category: req.query.category } : {};
  const price = {};
  if (req.query.minPrice) price.$gte = Number(req.query.minPrice);
  if (req.query.maxPrice) price.$lte = Number(req.query.maxPrice);
  const rating = req.query.rating ? { rating: { $gte: Number(req.query.rating) } } : {};
  const filter = {
    isActive: true,
    ...keyword,
    ...category,
    ...rating,
    ...(Object.keys(price).length ? { price } : {})
  };
  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
    latest: { createdAt: -1 }
  };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[req.query.sort] || { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter)
  ]);

  res.json({ products, page, pages: Math.ceil(total / limit), total });
});

export const featuredProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find({ isActive: true, featured: true }).limit(8);
  res.json({ products });
});

export const latestProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(8);
  res.json({ products });
});

export const bestSellerProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find({ isActive: true })
    .sort({ rating: -1, numReviews: -1 })
    .limit(8);
  res.json({ products });
});

export const productCategories = asyncHandler(async (_req, res) => {
  const categories = await Product.distinct('category', { isActive: true });
  res.json({ categories: categories.sort() });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true });
  if (!product) throw new AppError('Product not found', 404);
  const related = await Product.find({
    _id: { $ne: product._id },
    isActive: true,
    category: product.category
  }).limit(4);
  res.json({ product, related });
});

export const createProduct = asyncHandler(async (req, res) => {
  const slug = req.body.slug || slugify(req.body.name);
  const product = await Product.create({ ...req.body, slug });
  res.status(201).json({ product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  if (req.body.name && !req.body.slug) req.body.slug = slugify(req.body.name);
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!product) throw new AppError('Product not found', 404);
  res.json({ product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!product) throw new AppError('Product not found', 404);
  res.json({ message: 'Product archived' });
});

export const createReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product || !product.isActive) throw new AppError('Product not found', 404);

  const alreadyReviewed = product.reviews.some(
    (review) => review.user.toString() === req.user._id.toString()
  );
  if (alreadyReviewed) throw new AppError('You already reviewed this product', 400);

  product.reviews.push({
    user: req.user._id,
    name: req.user.name,
    rating: Number(req.body.rating),
    comment: req.body.comment
  });
  product.numReviews = product.reviews.length;
  product.rating =
    product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length;
  await product.save();
  res.status(201).json({ product });
});
