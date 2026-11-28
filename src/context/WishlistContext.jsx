/* oxlint-disable react/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import { fetchUserDBWishlist, syncUserDBWishlist } from '../services/supabaseService';

export const WishlistContext = createContext();

const WISHLIST_STORAGE_KEY = 'kathir_angadi_wishlist';

export const WishlistProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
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
        fetchUserDBWishlist(data.user.id).then((pids) => {
          if (Array.isArray(pids) && pids.length > 0) {
            setWishlist((localWish) => {
              const currentIds = new Set(localWish.map((w) => w.id));
              const missingIds = pids.filter((id) => !currentIds.has(id));
              if (missingIds.length > 0) {
                const added = missingIds.map((id) => ({ id, name: id }));
                return [...localWish, ...added];
              }
              return localWish;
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

  // Save to localStorage always, and to Supabase if authenticated
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch (e) {
      console.error('Failed to persist wishlist to localStorage', e);
    }

    if (currentUser?.id) {
      syncUserDBWishlist(currentUser.id, wishlist.map((w) => w.id));
    }
  }, [wishlist, currentUser]);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.id === productId);
  };

  const totalWishlistItems = wishlist.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist,
        totalWishlistItems,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
