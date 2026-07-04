import React from 'react';
import ProductCard from '../components/ProductCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Wishlist() {
  const { user } = useAuth();
  const products = user?.wishlist?.filter((item) => item?._id) || [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <p className="label">Account</p>
      <h1 className="mb-6 text-3xl font-black">Wishlist</h1>
      {products.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      ) : (
        <p className="rounded-md bg-white p-6">Your wishlist is empty.</p>
      )}
    </section>
  );
}
