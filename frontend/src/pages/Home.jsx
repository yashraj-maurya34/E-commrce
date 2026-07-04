import React from 'react';
import { ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Home() {
  const [products, setProducts] = useState({ featured: [], latest: [], best: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/products/featured'),
      api.get('/products/latest'),
      api.get('/products/best-sellers')
    ])
      .then(([featured, latest, best]) => {
        setProducts({
          featured: featured.data.products,
          latest: latest.data.products,
          best: best.data.products
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    ['Electronics', 'https://images.unsplash.com/photo-1498049794561-7780e7231661'],
    ['Fashion', 'https://images.unsplash.com/photo-1445205170230-053b83016050'],
    ['Footwear', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff'],
    ['Home', 'https://images.unsplash.com/photo-1484101403633-562f891dc89a']
  ];

  const ProductSection = ({ title, label, items }) => (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="label">{label}</p>
          <h2 className="text-2xl font-black">{title}</h2>
        </div>
        <Link to="/products" className="text-sm font-bold text-ocean">View all</Link>
      </div>
      {loading ? (
        <Spinner />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </section>
  );

  return (
    <>
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-[1.05fr_0.95fr] md:items-center lg:py-16">
          <div className="space-y-6">
            <p className="text-sm font-black uppercase text-clay">Curated essentials</p>
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-ink md:text-6xl">
              Modern Commerce
            </h1>
            <p className="max-w-xl text-lg text-ink/65">
              Shop premium products with secure payments, real-time inventory, order tracking and fast fulfilment.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary">
                Shop Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/cart" className="btn-secondary">
                View Cart
              </Link>
            </div>
          </div>
          <div className="min-h-[320px] overflow-hidden rounded-md">
            <img
              src="https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=1200&q=80"
              alt="Online shopping checkout"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
      <section className="border-y border-ink/10 bg-paper">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 md:grid-cols-3">
          <div className="flex items-center gap-3"><Truck className="h-5 w-5 text-ocean" /> Free shipping over Rs. 999</div>
          <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-moss" /> Razorpay verified payments</div>
          <div className="flex items-center gap-3"><ArrowRight className="h-5 w-5 text-clay" /> COD available across India</div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6">
          <p className="label">Categories</p>
          <h2 className="text-2xl font-black">Shop by category</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(([name, image]) => (
            <Link key={name} to={`/products?category=${name}`} className="group overflow-hidden rounded-md bg-white">
              <img src={`${image}?auto=format&fit=crop&w=600&q=80`} alt={name} className="aspect-[4/3] w-full object-cover transition group-hover:scale-105" />
              <p className="p-4 font-black">{name}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase text-white/60">Limited offer</p>
            <h2 className="text-2xl font-black">Extra 10% off prepaid orders</h2>
          </div>
          <Link to="/products" className="btn-secondary">Shop the promo</Link>
        </div>
      </section>
      <ProductSection label="Featured" title="Popular products" items={products.featured} />
      <ProductSection label="Latest" title="New arrivals" items={products.latest} />
      <ProductSection label="Best sellers" title="Top rated picks" items={products.best} />
    </>
  );
}
