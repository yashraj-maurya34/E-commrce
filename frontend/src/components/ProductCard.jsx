import React from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { user, toggleWishlist } = useAuth();
  const wished = user?.wishlist?.some((item) => (item._id || item).toString() === product._id);

  return (
    <article className="overflow-hidden rounded-md border border-ink/10 bg-white">
      <div className="relative">
      <Link to={`/products/${product.slug}`}>
        <div className="aspect-[4/3] bg-ink/5">
          <img
            src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1557821552-17105176677c'}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>
      </Link>
        {user && (
          <button
            className={`absolute right-3 top-3 rounded-md bg-white p-2 shadow-sm ${wished ? 'text-red-600' : 'text-ink'}`}
            onClick={() => toggleWishlist(product._id, wished)}
            title={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className="h-4 w-4" fill={wished ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>
      <div className="space-y-3 p-4">
        <div>
          <p className="text-xs font-bold uppercase text-moss">{product.category}</p>
          <Link to={`/products/${product.slug}`} className="line-clamp-2 font-bold hover:text-ocean">
            {product.name}
          </Link>
          <p className="mt-1 flex items-center gap-1 text-sm text-ink/60">
            <Star className="h-4 w-4 fill-current text-clay" /> {Number(product.rating || 0).toFixed(1)} ({product.numReviews || 0})
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-black">₹{product.price.toLocaleString('en-IN')}</p>
            {product.compareAtPrice && (
              <p className="text-xs text-ink/45 line-through">
                ₹{product.compareAtPrice.toLocaleString('en-IN')}
              </p>
            )}
          </div>
          <button
            className="btn-primary px-3"
            onClick={() => addItem(product)}
            disabled={product.countInStock < 1}
            title="Add to cart"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
