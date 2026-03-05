import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, ChevronLeft, Star, MessageSquare, HelpCircle, Plus, Check } from 'lucide-react';

export const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartItems } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('desc'); // 'desc', 'faqs', 'reviews'

  // Review Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const data = await api.getProductById(id);
      setProduct(data);
    } catch (err) {
      setError(err.message || 'Failed to load product details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setReviewError('');
    setReviewSuccess('');
    setSubmittingReview(true);

    try {
      await api.addProductReview(id, { rating, comment });
      setReviewSuccess('Thank you! Your review has been submitted.');
      setComment('');
      setRating(5);
      // Reload product details to show new review
      const data = await api.getProductById(id);
      setProduct(data);
    } catch (err) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const isItemInCart = (productId) => {
    return cartItems.some(item => item.product.id === productId);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ color: 'var(--accent-rose)', marginBottom: '16px' }}>Error Loading Details</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{error || 'Product details not available.'}</p>
          <Link to="/" className="btn btn-secondary">
            <ChevronLeft size={16} />
            <span>Back to Store</span>
          </Link>
        </div>
      </div>
    );
  }

  const averageRating = product.reviews.length > 0
    ? (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
    : 'No ratings';

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        <ChevronLeft size={16} />
        <span>Back to Store</span>
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '450px 1fr', gap: '40px', alignItems: 'start' }}>
        {/* Left Side: Basic Details Card */}
        <div className="glass-panel" style={{ padding: '32px', textAlign: 'center' }}>
          <div style={{ width: '100%', height: '300px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', marginBottom: '24px' }}>
            <ShoppingBag size={80} style={{ color: 'var(--primary)', filter: 'drop-shadow(0 0 16px var(--primary-glow))' }} />
          </div>

          <h1 style={{ fontSize: '1.8rem', fontWeight: '700', marginBottom: '8px', textAlign: 'left' }}>{product.name}</h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', color: 'var(--accent-amber)' }}>
              <Star size={16} fill="currentColor" />
              <span style={{ marginLeft: '4px', fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                {averageRating}
              </span>
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>•</span>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {product.reviews.length} customer reviews
            </span>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', textAlign: 'left', lineHeight: '1.5', marginBottom: '24px' }}>
            {product.description}
          </p>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', marginBottom: '24px' }}>
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Retail Price</span>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                ${product.price.toFixed(2)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Inventory Status</span>
              <div style={{ marginTop: '4px' }}>
                <span className={`badge ${product.stockQuantity > 5 ? 'badge-success' : product.stockQuantity > 0 ? 'badge-warning' : 'badge-danger'}`}>
                  {product.stockQuantity > 0 ? `${product.stockQuantity} items left` : 'Out of stock'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => addToCart({ id: product.id, name: product.name, price: product.price, stockQuantity: product.stockQuantity })}
            disabled={product.stockQuantity <= 0}
            className={`btn ${isItemInCart(product.id) ? 'btn-secondary' : 'btn-primary'}`}
            style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
          >
            {product.stockQuantity <= 0 ? (
              'Out of Stock'
            ) : isItemInCart(product.id) ? (
              <>
                <Check size={18} />
                <span>Added to Shopping Cart</span>
              </>
            ) : (
              <>
                <Plus size={18} />
                <span>Add to Shopping Cart</span>
              </>
            )}
          </button>
        </div>

        {/* Right Side: Tabbed Details (Specifications, FAQs, Reviews) */}
        <div>
          {/* Tab buttons */}
          <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--border-color)', marginBottom: '24px' }}>
            <button
              onClick={() => setActiveTab('desc')}
              className={`btn ${activeTab === 'desc' ? 'btn-primary' : 'btn-outline'}`}
              style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '10px 20px', borderBottom: 'none' }}
            >
              Specifications
            </button>
            <button
              onClick={() => setActiveTab('faqs')}
              className={`btn ${activeTab === 'faqs' ? 'btn-primary' : 'btn-outline'}`}
              style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '10px 20px', borderBottom: 'none' }}
            >
              FAQs ({product.faqs.length})
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`btn ${activeTab === 'reviews' ? 'btn-primary' : 'btn-outline'}`}
              style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '10px 20px', borderBottom: 'none' }}
            >
              Reviews ({product.reviews.length})
            </button>
          </div>

          {/* Tab Content: Specifications */}
          {activeTab === 'desc' && (
            <div className="glass-panel" style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', fontWeight: '600' }}>Product Details & Overview</h3>
              {product.richDescription ? (
                <div 
                  className="rich-description"
                  dangerouslySetInnerHTML={{ __html: product.richDescription }}
                  style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem' }}
                />
              ) : (
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No rich HTML description available for this catalog item. Check back soon.
                </p>
              )}
            </div>
          )}

          {/* Tab Content: FAQs */}
          {activeTab === 'faqs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {product.faqs.length === 0 ? (
                <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <HelpCircle size={36} style={{ margin: '0 auto 10px' }} />
                  <p>No FAQs listed for this product.</p>
                </div>
              ) : (
                product.faqs.map((faq, idx) => (
                  <div key={idx} className="glass-panel" style={{ padding: '20px' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', fontWeight: '600', marginBottom: '8px', color: 'var(--primary)' }}>
                      <HelpCircle size={16} />
                      <span>{faq.question}</span>
                    </h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', paddingLeft: '24px', lineHeight: '1.5' }}>
                      {faq.answer}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab Content: Reviews */}
          {activeTab === 'reviews' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              
              {/* Submit Review Card */}
              {user ? (
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '16px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MessageSquare size={16} />
                    <span>Write a Customer Review</span>
                  </h4>

                  {reviewError && <div className="auth-error-banner" style={{ padding: '8px 12px', marginBottom: '12px' }}>{reviewError}</div>}
                  {reviewSuccess && <div className="auth-success-banner" style={{ padding: '8px 12px', marginBottom: '12px' }}>{reviewSuccess}</div>}

                  <form onSubmit={handleReviewSubmit}>
                    <div className="form-group" style={{ marginBottom: '16px' }}>
                      <label className="form-label">Product Rating</label>
                      <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            style={{ background: 'none', border: 'none', color: star <= rating ? 'var(--accent-amber)' : 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}
                          >
                            <Star size={24} fill={star <= rating ? 'currentColor' : 'none'} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="review-comment">Your Comments</label>
                      <textarea
                        id="review-comment"
                        className="form-input"
                        rows="3"
                        required
                        placeholder="Write details about your experience with this item..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        style={{ resize: 'none' }}
                        disabled={submittingReview}
                      />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} disabled={submittingReview}>
                      {submittingReview ? <span className="spinner" style={{ width: '16px', height: '16px' }}></span> : 'Submit Review'}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    Please <Link to="/login" style={{ fontWeight: '600' }}>Sign In</Link> to write a customer review.
                  </p>
                </div>
              )}

              {/* Past Reviews List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Past Customer Feedback</h4>
                
                {product.reviews.length === 0 ? (
                  <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <MessageSquare size={28} style={{ margin: '0 auto 10px' }} />
                    <p>No feedback provided yet. Be the first to review this product!</p>
                  </div>
                ) : (
                  product.reviews.map((review) => (
                    <div key={review.id} className="glass-panel" style={{ padding: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          {review.userEmail}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', color: 'var(--accent-amber)', gap: '2px' }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} size={12} fill={s <= review.rating ? 'currentColor' : 'none'} style={{ color: s <= review.rating ? 'var(--accent-amber)' : 'var(--text-muted)' }} />
                          ))}
                        </div>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.4' }}>
                        {review.comment}
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default ProductDetails;
