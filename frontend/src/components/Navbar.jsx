import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, LogOut, ShoppingBag, ClipboardList, Shield, User as UserIcon } from 'lucide-react';

export const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartCount = getCartCount();

  return (
    <nav className="navbar glass-panel">
      <div className="navbar-container container">
        <Link to="/" className="navbar-brand">
          <ShoppingBag size={24} className="brand-icon" />
          <span>Cloud<span className="brand-accent">Mart</span></span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className="nav-item">Browse</Link>
          
          {user && !isAdmin && (
            <Link to="/orders" className="nav-item">
              <ClipboardList size={18} />
              <span>My Orders</span>
            </Link>
          )}

          {user && isAdmin && (
            <>
              <Link to="/admin/products" className="nav-item admin-link">
                <Shield size={16} />
                <span>Admin Catalog</span>
              </Link>
              <Link to="/admin/orders" className="nav-item admin-link">
                <ClipboardList size={16} />
                <span>Admin Orders</span>
              </Link>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {!isAdmin && (
            <Link to="/cart" className="cart-btn">
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          )}

          {user ? (
            <div className="user-profile">
              <div className="user-info">
                <UserIcon size={16} className="user-icon" />
                <span className="user-email">{user.email}</span>
                <span className={`role-badge ${isAdmin ? 'admin' : 'customer'}`}>
                  {isAdmin ? 'Admin' : 'Client'}
                </span>
              </div>
              <button onClick={handleLogout} className="btn-logout" title="Log Out">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline nav-btn">Sign In</Link>
              <Link to="/register" className="btn btn-primary nav-btn">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
