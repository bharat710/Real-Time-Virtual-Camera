import React, { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
  }, []);

  const saveCart = (items) => {
    setCartItems(items);
    localStorage.setItem('cart', JSON.stringify(items));
  };

  const addToCart = (product, qty = 1) => {
    const existingIndex = cartItems.findIndex(item => item.product.id === product.id);
    let newItems = [...cartItems];

    if (existingIndex > -1) {
      const newQty = newItems[existingIndex].quantity + qty;
      // Cap at product's available stock
      if (newQty <= product.stockQuantity) {
        newItems[existingIndex].quantity = newQty;
      } else {
        newItems[existingIndex].quantity = product.stockQuantity;
      }
    } else {
      newItems.push({ product, quantity: Math.min(qty, product.stockQuantity) });
    }
    saveCart(newItems);
  };

  const updateQuantity = (productId, quantity) => {
    let newItems = cartItems.map(item => {
      if (item.product.id === productId) {
        // Limit to stock
        const finalQty = Math.min(Math.max(1, quantity), item.product.stockQuantity);
        return { ...item, quantity: finalQty };
      }
      return item;
    });
    saveCart(newItems);
  };

  const removeFromCart = (productId) => {
    const newItems = cartItems.filter(item => item.product.id !== productId);
    saveCart(newItems);
  };

  const clearCart = () => {
    saveCart([]);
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
