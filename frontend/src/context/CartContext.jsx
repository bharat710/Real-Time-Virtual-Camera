import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../utils/api';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Listen to token changes to trigger backend cart sync
  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem('token'));
    };
    window.addEventListener('storage', handleStorageChange);
    // Polling token changes within SPA context
    const interval = setInterval(() => {
      const currentToken = localStorage.getItem('token');
      if (currentToken !== token) {
        setToken(currentToken);
      }
    }, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [token]);

  // Sync cart from backend when token is set/changed
  useEffect(() => {
    const loadCart = async () => {
      if (token) {
        try {
          const backendCart = await api.getBackendCart();
          const allProducts = await api.getProducts();
          
          const mappedItems = backendCart.items.map(item => {
            const product = allProducts.find(p => p.id === item.productId);
            return product ? { product, quantity: item.quantity } : null;
          }).filter(item => item !== null);

          setCartItems(mappedItems);
          localStorage.setItem('cart', JSON.stringify(mappedItems));
        } catch (e) {
          console.error("Failed to load backend cart from Redis", e);
          // Fallback to local storage
          loadLocalCart();
        }
      } else {
        loadLocalCart();
      }
    };

    loadCart();
  }, [token]);

  const loadLocalCart = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse local cart", e);
      }
    } else {
      setCartItems([]);
    }
  };

  const saveAndSyncCart = async (items) => {
    setCartItems(items);
    localStorage.setItem('cart', JSON.stringify(items));

    if (token) {
      try {
        const itemsPayload = items.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }));
        await api.updateBackendCart({ items: itemsPayload });
      } catch (e) {
        console.error("Failed to sync cart updates to Redis", e);
      }
    }
  };

  const addToCart = (product, qty = 1) => {
    const existingIndex = cartItems.findIndex(item => item.product.id === product.id);
    let newItems = [...cartItems];

    if (existingIndex > -1) {
      const newQty = newItems[existingIndex].quantity + qty;
      if (newQty <= product.stockQuantity) {
        newItems[existingIndex].quantity = newQty;
      } else {
        newItems[existingIndex].quantity = product.stockQuantity;
      }
    } else {
      newItems.push({ product, quantity: Math.min(qty, product.stockQuantity) });
    }
    saveAndSyncCart(newItems);
  };

  const updateQuantity = (productId, quantity) => {
    let newItems = cartItems.map(item => {
      if (item.product.id === productId) {
        const finalQty = Math.min(Math.max(1, quantity), item.product.stockQuantity);
        return { ...item, quantity: finalQty };
      }
      return item;
    });
    saveAndSyncCart(newItems);
  };

  const removeFromCart = (productId) => {
    const newItems = cartItems.filter(item => item.product.id !== productId);
    saveAndSyncCart(newItems);
  };

  const clearCart = async () => {
    setCartItems([]);
    localStorage.removeItem('cart');
    if (token) {
      try {
        await api.clearBackendCart();
      } catch (e) {
        console.error("Failed to clear backend cart in Redis", e);
      }
    }
  };

  const getCartCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getCartCount,
      getCartTotal
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
