import React from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from "react-router-dom";
import api from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user, toggleWishlist } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${slug}`)
      .then(({ data }) => {
        setProduct(data.product);
        setRelated(data.related || []);
        setActiveImage(0);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const submitReview = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, review);
      setProduct(data.product);
      setReview({ rating: 5, comment: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Review failed');
    }
  };

  if (loading) return <section className="py-20"><Spinner /></section>;
  if (!product) return null;

  const images = product.images?.length ? product.images : [{ url: 'https://images.unsplash.com/photo-1557821552-17105176677c' }];
  const wished = user?.wishlist?.some((item) => (item._id || item).toString() === product._id);

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="overflow-hidden rounded-md bg-white">
            <img src={images[activeImage]?.url} alt={product.name} className="aspect-square w-full object-cover" />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {images.map((image, index) => (
              <button key={image.url} onClick={() => setActiveImage(index)} className={`overflow-hidden rounded-md border ${activeImage === index ? 'border-ocean' : 'border-ink/10'}`}>
                <img src={image.url} alt={`${product.name} ${index + 1}`} className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-5">
          <p className="label">{product.category}</p>
          <h1 className="text-3xl font-black md:text-5xl">{product.name}</h1>
          <p className="flex items-center gap-2 text-sm text-ink/60">
            <Star className="h-4 w-4 fill-current text-clay" /> {Number(product.rating || 0).toFixed(1)} rating from {product.numReviews || 0} reviews
          </p>
          <p className="text-3xl font-black text-ocean">Rs. {product.price.toLocaleString('en-IN')}</p>
          <p className="text-ink/70">{product.description}</p>
          <div className="grid max-w-sm grid-cols-2 gap-3">
            <label>
              <span className="label">Quantity</span>
              <input className="field mt-1" type="number" min="1" max={product.countInStock} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
            </label>
            <div>
              <span className="label">Stock</span>
              <p className="mt-3 font-bold">{product.countInStock} available</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
           <button
             className="btn-primary" disabled={product.countInStock < 1} onClick={() => {addItem(product, qty);  setShowCartDrawer(true);
  }}
>
  <ShoppingCart className="h-4 w-4" />
  Add to Cart
</button>
            {user && (
              <button className="btn-secondary" onClick={() => toggleWishlist(product._id, wished)}>
                <Heart className="h-4 w-4" fill={wished ? 'currentColor' : 'none'} /> {wished ? 'Saved' : 'Wishlist'}
              </button>
            )}
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <h2 className="text-2xl font-black">Reviews</h2>
          {product.reviews?.map((item) => (
            <article key={item._id} className="rounded-md border border-ink/10 bg-white p-4">
              <p className="font-bold">{item.name}</p>
              <p className="text-sm text-clay">{item.rating} / 5</p>
              <p className="mt-2 text-ink/70">{item.comment}</p>
            </article>
          ))}
          {!product.reviews?.length && <p className="rounded-md bg-white p-4">No reviews yet.</p>}
        </div>
        {user ? (
          <form onSubmit={submitReview} className="h-fit space-y-3 rounded-md border border-ink/10 bg-white p-5">
            <h3 className="text-xl font-black">Write a review</h3>
            {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <select className="field" value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
            </select>
            <textarea className="field min-h-28" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} required />
            <button className="btn-primary w-full">Submit review</button>
          </form>
        ) : (
          <Link to="/login" className="btn-secondary h-fit">Login to review</Link>
        )}
      </section>
      {!!related.length && (
        <section className="mx-auto max-w-7xl px-4 py-8">
          <h2 className="mb-5 text-2xl font-black">Related products</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item._id} product={item} />)}
          </div>
        </section>
      )}
      {showCartDrawer && (
  <div className="fixed inset-0 z-50 bg-black/40">

    <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-2xl p-6">

      {/* Header */}
      <div className="flex items-center justify-between border-b pb-3">
        <h2 className="text-xl font-bold text-green-600">
           Added to Cart
        </h2>

        <button
          onClick={() => setShowCartDrawer(false)}
          className="text-2xl font-bold"
        >
          
        </button>
      </div>

      {/* Product */}
      <div className="mt-6 flex gap-4">
        <img
          src={product.images?.[0]?.url}
          alt={product.name}
          className="h-24 w-24 rounded-lg object-cover"
        />

        <div>
          <h3 className="font-bold">{product.name}</h3>

          <p className="mt-2 text-lg font-semibold">
            ₹{product.price}
          </p>

          <p className="text-sm text-gray-500">
            Quantity : {qty}
          </p>
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-8 space-y-3">

        <button
          onClick={() => setShowCartDrawer(false)}
          className="w-full rounded-lg border py-3 font-semibold hover:bg-gray-100"
        >
          Continue Shopping
        </button>

        <button
          onClick={() => navigate("/cart")}
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Go to Cart
        </button>

      </div>

    </div>

  </div>
)}
    </>
  );
}
