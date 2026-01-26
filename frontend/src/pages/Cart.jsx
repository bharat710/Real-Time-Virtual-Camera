import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { Trash2, ShoppingBag, CreditCard, ChevronLeft, Minus, Plus } from 'lucide-react';

export const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [shippingAddress, setShippingAddress] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (cartItems.length === 0) return;
    if (!shippingAddress) {
      setError('Please provide a shipping address.');
      return;
    }

    try {
      setCheckingOut(true);
      setError('');
      
      // Construct backend order payload
      const orderItems = cartItems.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      }));

      const checkoutPayload = {
        shippingAddress,
        items: orderItems
      };

      // 1. Submit checkout to create order
      const order = await api.checkout(checkoutPayload);
      
      // 2. Perform mock payment charge
      await api.chargePayment({
        orderId: order.id,
        cardNumber: '1111222233334444',
        cvv: '123',
        expiryDate: '12/28'
      });

      setSuccess('Payment successful! Your order has been placed.');
      clearCart();
      
      setTimeout(() => {
        navigate('/orders');
      }, 2000);

    } catch (err) {
      setError(err.message || 'Checkout failed. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  const total = getCartTotal();

  if (cartItems.length === 0 && !success) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '60px 40px', maxWidth: '600px', margin: '0 auto' }}>
          <ShoppingBag size={64} style={{ color: 'var(--text-muted)', marginBottom: '20px' }} />
          <h2 style={{ marginBottom: '10px' }}>Your Shopping Cart is Empty</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
            It looks like you haven't added anything to your cart yet.
          </p>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            <ChevronLeft size={18} />
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 style={{ marginBottom: '32px', fontSize: '2rem' }}>Shopping Cart</h1>
      
      {error && <div className="auth-error-banner" style={{ marginBottom: '20px' }}>{error}</div>}
      {success && <div className="auth-success-banner" style={{ marginBottom: '20px' }}>{success}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '30px', alignItems: 'start' }}>
        {/* Cart Items List */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          {cartItems.map(item => (
            <div key={item.product.id} className="cart-item" style={{ display: 'flex', gap: '20px', padding: '20px 0', borderBottom: '1px solid var(--border-color)', alignItems: 'center' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                <ShoppingBag size={32} />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{item.product.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>${item.product.price.toFixed(2)} each</p>
              </div>
              
              {/* Quantity Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.2)', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
                <button 
                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  <Minus size={14} />
                </button>
                <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: '600' }}>{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                  disabled={item.quantity >= item.product.stockQuantity}
                >
                  <Plus size={14} />
                </button>
              </div>

              <div style={{ minWidth: '100px', textRight: 'right', fontWeight: '700', fontSize: '1.1rem' }}>
                ${(item.product.price * item.quantity).toFixed(2)}
              </div>

              <button 
                onClick={() => removeFromCart(item.product.id)}
                style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', padding: '8px' }}
                title="Remove Item"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* Checkout Card */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '20px' }}>Order Summary</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: 'var(--text-secondary)' }}>
            <span>Subtotal</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: 'var(--text-secondary)' }}>
            <span>Shipping</span>
            <span style={{ color: 'var(--accent-emerald)', fontWeight: '500' }}>FREE</span>
          </div>
          <div style={{ borderTop: '1px solid var(--border-color)', margin: '16px 0', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.2rem' }}>
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <form onSubmit={handleCheckout} style={{ marginTop: '24px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="address-input">Shipping Address</label>
              <textarea
                id="address-input"
                className="form-input"
                rows="3"
                placeholder="123 Main St, Apartment 4B, New York, NY 10001"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                required
                style={{ resize: 'none', fontFamily: 'inherit' }}
                disabled={checkingOut}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '10px' }}
              disabled={checkingOut}
            >
              {checkingOut ? (
                <span className="spinner" style={{ width: '18px', height: '18px' }}></span>
              ) : (
                <>
                  <CreditCard size={18} />
                  <span>{user ? 'Pay & Place Order' : 'Sign In to Checkout'}</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default Cart;
