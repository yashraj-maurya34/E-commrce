import React from 'react';
import { Heart, LayoutDashboard, LogOut, Package, Search, ShoppingBag, ShieldCheck, User } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Header() {
  const { user, isAdmin, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate('/');
  };

  console.log("Header Items:", items);


  return (
    <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-base font-black">
          <ShoppingBag className="h-6 w-6 text-clay" />
          Modern Commerce
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-white" to="/products">
            Products
          </NavLink>
          <NavLink className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-white" to="/orders">
            Orders
          </NavLink>
          {user && (
            <NavLink className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-white" to="/dashboard">
              Dashboard
            </NavLink>
          )}
          {isAdmin && (
            <NavLink className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-white" to="/admin">
              Admin
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-2">
          <Link className="btn-secondary px-3" to="/products" title="Search products">
            <Search className="h-4 w-4" />
          </Link>
          <Link className="btn-secondary px-3" to="/cart" title="Cart">
            <Package className="h-4 w-4" />
            <span>{items.length}</span>
          </Link>
          {user ? (
            <>
              <Link className="btn-secondary px-3" to="/wishlist" title="Wishlist">
                <Heart className="h-4 w-4" />
              </Link>
              <Link className="btn-secondary px-3" to="/dashboard" title="Dashboard">
                <LayoutDashboard className="h-4 w-4" />
              </Link>
              {isAdmin && <ShieldCheck className="hidden h-5 w-5 text-moss sm:block" />}
              <button className="btn-secondary px-3" onClick={onLogout} title="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link className="btn-primary px-3" to="/login" title="Login">
              <User className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
