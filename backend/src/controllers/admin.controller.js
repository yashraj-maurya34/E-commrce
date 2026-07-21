import Order from '../models/order.model.js';
import Product from '../models/product.model.js';
import User from '../models/user.model.js';
import asyncHandler from '../utils/asyncHandler.js';

const paidRevenueMatch = {
  status: { $ne: 'cancelled' }
};

export const adminSummary = asyncHandler(async (_req, res) => {
  const [totalUsers, totalProducts, totalOrders, revenueResult, lowStockProducts, recentOrders] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: paidRevenueMatch },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }
    ]),
    Product.find({ isActive: true, countInStock: { $lte: 5 } })
      .select('name countInStock price category')
      .sort({ countInStock: 1 })
      .limit(8),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(8)
  ]);

  res.json({
    totals: {
      users: totalUsers,
      products: totalProducts,
      orders: totalOrders,
      revenue: revenueResult[0]?.totalRevenue || 0
    },
    lowStockProducts,
    recentOrders
  });
});

export const salesReport = asyncHandler(async (req, res) => {
  const days = Math.min(Number(req.query.days) || 30, 365);
  const from = new Date();
  from.setDate(from.getDate() - days);

  const daily = await Order.aggregate([
    { $match: { ...paidRevenueMatch, createdAt: { $gte: from } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
        items: { $sum: { $sum: '$items.quantity' } }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const byStatus = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
    { $sort: { count: -1 } }
  ]);

  const topProducts = await Order.aggregate([
    { $match: { createdAt: { $gte: from }, status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        name: { $first: '$items.name' },
        quantity: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
      }
    },
    { $sort: { revenue: -1 } },
    { $limit: 8 }
  ]);

  res.json({ daily, byStatus, topProducts });
});