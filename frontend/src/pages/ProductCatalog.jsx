import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, Plus, Check } from 'lucide-react';
import { api } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const ProductCatalog = () => {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart, cartItems } = useCart();
  const { isAdmin } = useAuth();

  const fetchProducts = async (query = '') => {
    try {
      setLoading(true);
      const data = await api.getProducts(query);
      setProducts(data || []);
    } catch (err) {
      setError('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts(searchQuery);
  };

  const isItemInCart = (productId) => {
    return cartItems.some(item => item.product.id === productId);
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <header className="catalog-header" style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', background: 'var(--primary-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Discover Extraordinary Products
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 30px' }}>
          Explore our curated selection of premium electronics, gadgets, and everyday essentials.
        </p>

        <form onSubmit={handleSearchSubmit} className="search-form" style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', gap: '10px' }}>
          <div className="input-with-icon" style={{ flex: 1 }}>
            <Search className="input-icon-left" size={18} />
            <input
              type="text"
              placeholder="Search products by name or description..."
              className="form-input icon-padding"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </header>

      {error && (
        <div className="auth-error-banner" style={{ maxWidth: '600px', margin: '0 auto 20px' }}>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '100px 0' }}>
          <div className="spinner"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <ShoppingCart size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
          <h3>No Products Found</h3>
          <p style={{ marginTop: '8px' }}>We couldn't find any products matching your criteria.</p>
        </div>
      ) : (
        <div className="product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
          {products.map(product => (
            <div key={product.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
              <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="product-img-placeholder" style={{ height: '200px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  <ShoppingBag size={48} />
                </div>
              </Link>
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', fontWeight: '600', cursor: 'pointer' }}>{product.name}</h3>
                </Link>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', height: '54px' }}>
                  {product.description}
                </p>
                <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Price</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                      ${product.price.toFixed(2)}
                    </div>
                  </div>
                  {!isAdmin && (
                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stockQuantity <= 0}
                      className={`btn ${isItemInCart(product.id) ? 'btn-secondary' : 'btn-primary'}`}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      {product.stockQuantity <= 0 ? (
                        'Out of Stock'
                      ) : isItemInCart(product.id) ? (
                        <>
                          <Check size={16} />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus size={16} />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                <div style={{ marginTop: '12px', fontSize: '0.8rem', color: product.stockQuantity > 5 ? 'var(--accent-emerald)' : product.stockQuantity > 0 ? 'var(--accent-amber)' : 'var(--accent-rose)' }}>
                  {product.stockQuantity > 0 ? `${product.stockQuantity} items in stock` : 'Out of stock'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default ProductCatalog;
