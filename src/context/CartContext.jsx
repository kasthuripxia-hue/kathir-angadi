/* oxlint-disable react/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import { fetchUserDBCart, syncUserDBCart } from '../services/supabaseService';

export const CartContext = createContext();

const CART_STORAGE_KEY = 'kathir_angadi_cart';

export const CartProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Listen to Supabase auth state to identify logged-in user
  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setCurrentUser(data.user);
        // Sync cart from database for authenticated user
        fetchUserDBCart(data.user.id).then((dbItems) => {
          if (Array.isArray(dbItems) && dbItems.length > 0) {
            setCart((localCart) => {
              // Combine or take remote
              const merged = [...localCart];
              dbItems.forEach((dbItem) => {
                const cartItemId = `${dbItem.product_id}-${dbItem.weight}`;
                if (!merged.some((m) => m.cartItemId === cartItemId)) {
                  merged.push({
                    cartItemId,
                    productId: dbItem.product_id,
                    weight: dbItem.weight,
                    price: Number(dbItem.price),
                    quantity: Number(dbItem.quantity || 1),
                  });
                }
              });
              return merged;
            });
          }
        });
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user || null);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // Save to localStorage always, and to Supabase if user is logged in
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to persist cart to localStorage', e);
    }

    if (currentUser?.id) {
      syncUserDBCart(currentUser.id, cart);
    }
  }, [cart, currentUser]);

  /**
   * Add a product with its selected weight and corresponding price to cart
   */
  const addToCart = (product, selectedWeight, unitPrice, quantity = 1) => {
    setCart((prevCart) => {
      const cartItemId = `${product.id}-${selectedWeight}`;
      const existingItemIndex = prevCart.findIndex(
        (item) => item.cartItemId === cartItemId
      );

      if (existingItemIndex > -1) {
        const updated = [...prevCart];
        updated[existingItemIndex] = {
          ...updated[existingItemIndex],
          quantity: updated[existingItemIndex].quantity + quantity,
        };
        return updated;
      }

      return [
        ...prevCart,
        {
          cartItemId,
          productId: product.id,
          name: product.name,
          category: product.category,
          weight: selectedWeight,
          price: unitPrice,
          quantity: Math.max(1, quantity),
          image: product.image,
        },
      ];
    });
  };

  const updateQuantity = (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFromCart = (cartItemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        totalAmount,
      }}
    >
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
