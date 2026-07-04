import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/db.js';
import Product from './models/product.model.js';
import User from './models/user.model.js';

const products = [
  {
    name: 'AeroFlex Running Shoes',
    slug: 'aeroflex-running-shoes',
    brand: 'AeroFlex',
    category: 'Footwear',
    description: 'Lightweight knit running shoes with responsive cushioning.',
    price: 3499,
    compareAtPrice: 4999,
    countInStock: 24,
    featured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff' }]
  },
  {
    name: 'Studio Wireless Headphones',
    slug: 'studio-wireless-headphones',
    brand: 'Pulse',
    category: 'Electronics',
    description: 'Noise isolating wireless headphones with 40 hour battery life.',
    price: 5999,
    compareAtPrice: 7999,
    countInStock: 18,
    featured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e' }]
  },
  {
    name: 'Everyday Cotton Jacket',
    slug: 'everyday-cotton-jacket',
    brand: 'Northline',
    category: 'Fashion',
    description: 'Structured cotton jacket designed for daily wear.',
    price: 2799,
    compareAtPrice: 3999,
    countInStock: 30,
    featured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5' }]
  }
];

await connectDB();
await Product.deleteMany();
await Product.insertMany(products);

const adminEmail = 'admin@example.com';
const exists = await User.findOne({ email: adminEmail });
if (!exists) {
  await User.create({
    name: 'Store Admin',
    email: adminEmail,
    password: 'Admin@12345',
    role: 'admin'
  });
}

console.log('Seed complete. Admin: admin@example.com / Admin@12345');
process.exit(0);
