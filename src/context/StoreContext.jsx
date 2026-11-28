import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { DRY_FRUITS_PRODUCTS, COMBOS_PRODUCTS, CATEGORY_ALIASES } from '../data/productsData';
import { SEEDS_PRODUCTS } from '../data/seedsData';
import {
  getDBCategories,
  getDBProducts,
  getDBCombos,
  getDBOrders,
  getDBBanners,
  createDBProduct,
  updateDBProduct,
  deleteDBProduct,
  updateDBVariantPrice,
  addDBVariant,
  removeDBVariant,
  createDBCombo,
  updateDBCombo,
  deleteDBCombo,
  createDBOrder,
  updateDBOrderStatus,
  deleteDBOrder,
} from '../services/supabaseService';
import { isSupabaseConfigured } from '../services/supabaseClient';
import slide2 from '../assets/slider-2.jpg';
import slide3 from '../assets/slider-3.jpg';
import slide4 from '../assets/slider-4.jpg';
import slide5 from '../assets/slider-5.jpg';

export const StoreContext = createContext();

const PRODUCTS_STORAGE_KEY = 'kathir_angadi_store_products';
const COMBOS_STORAGE_KEY = 'kathir_angadi_store_combos';
const CATEGORIES_STORAGE_KEY = 'kathir_angadi_store_categories';
const ORDERS_STORAGE_KEY = 'kathir_angadi_order_history';
const BANNERS_STORAGE_KEY = 'kathir_angadi_banners';

// Default categories
export const DEFAULT_CATEGORIES = [
  { id: 'almonds', name: 'Almonds', icon: '🥜', description: 'California & Mamra Almonds' },
  { id: 'cashews', name: 'Cashews', icon: '🌰', description: 'Whole Cashew Kernels' },
  { id: 'pistachios', name: 'Pistachios', icon: '🟢', description: 'Roasted & Salted / Plain Pistas' },
  { id: 'walnuts', name: 'Walnuts', icon: '🧠', description: 'Crisp Kashmiri Walnuts' },
  { id: 'raisins', name: 'Raisins', icon: '🍇', description: 'Golden Kishmish' },
  { id: 'black-raisins', name: 'Black Raisins', icon: '🫐', description: 'Seedless Black Raisins' },
  { id: 'figs', name: 'Figs', icon: '🍯', description: 'Natural Anjeer Figs' },
  { id: 'dates', name: 'Dates', icon: '🌴', description: 'Premium Medjool & Kimia Dates' },
  { id: 'seeds', name: 'Seeds', icon: '🌱', description: 'Healthy & Nutrient-Rich Seeds' },
  { id: 'combos', name: 'Combos', icon: '🎁', description: 'Special Value & Energy Packs' },
];

export const DEFAULT_BANNERS = [
  {
    id: 1,
    image: slide2,
    tag: '100% PURE & NATURAL',
    title: 'Handpicked Premium Dry Fruits',
    subtitle: 'A rich assortment of almonds, cashews, figs, raisins, walnuts & dates',
    alt: 'Kathir Angadi Assorted Dry Fruits',
    linkUrl: '/shop',
  },
  {
    id: 2,
    image: slide3,
    tag: 'FESTIVE PLATTERS & GIFTING',
    title: 'Royal Dry Fruits Assortment',
    subtitle: 'Perfect mix of taste, nutrition and tradition for your celebrations',
    alt: 'Royal Dry Fruits Platter',
    linkUrl: '/shop',
  },
  {
    id: 3,
    image: slide4,
    tag: 'HEALTHY LIVING',
    title: 'Wholesome Heart-Healthy Nuts',
    subtitle: 'Crunchy almonds, whole cashews & rich walnuts',
    alt: 'Heart Shaped Nuts Selection',
    linkUrl: '/shop',
  },
  {
    id: 4,
    image: slide5,
    tag: 'PREMIUM SELECTION',
    title: "Nature's Royal Goodness",
    subtitle: 'Delicious, nutrient-dense dry fruits packed with care for daily vitality',
    alt: 'Premium Dry Fruits with Peacock Feather',
    linkUrl: '/shop',
  },
];

// Helper to seed initial products
const getInitialProducts = () => {
  try {
    const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Error reading stored products', e);
  }

  return [...DRY_FRUITS_PRODUCTS, ...SEEDS_PRODUCTS].map((p, index) => ({
    ...p,
    description: p.description || `Pure, natural ${p.name} sourced directly with zero preservatives. Packed fresh in airtight hygienic pouches.`,
    stock: p.stock !== undefined ? p.stock : (index === 6 ? 4 : index === 7 ? 0 : 35),
    lowStockThreshold: p.lowStockThreshold || 5,
    isAvailable: p.isAvailable !== undefined ? p.isAvailable : (index !== 7),
    discountActive: p.discountActive || false,
    discountPercentage: p.discountPercentage || 0,
    tags: p.tags || ['100% Pure', 'Handpicked', 'Natural'],
    createdAt: p.createdAt || '2026-10-01T00:00:00.000Z',
  }));
};

// Helper to seed initial combos
const getInitialCombos = () => {
  try {
    const saved = localStorage.getItem(COMBOS_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Error reading stored combos', e);
  }

  return COMBOS_PRODUCTS.map((c) => ({
    ...c,
    description: c.description || c.tagline || 'Curated combo value pack packed with fresh high-protein ingredients.',
    stock: c.stock !== undefined ? c.stock : 25,
    lowStockThreshold: c.lowStockThreshold || 5,
    isAvailable: c.isAvailable !== undefined ? c.isAvailable : true,
    discountActive: true,
    discountPercentage: Math.round(((c.originalPrice - c.price) / c.originalPrice) * 100),
    tags: ['Combo Pack', 'Special Offer', 'Value Pack'],
    createdAt: c.createdAt || '2026-10-01T00:00:00.000Z',
  }));
};

// Helper to seed initial orders
const getInitialOrders = () => {
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Error reading stored orders', e);
  }

  return [
    {
      orderId: 'KA-20261125-1082',
      createdAt: '2026-11-25T14:32:00.000Z',
      items: [
        { cartItemId: 'almond-250g', productId: 'almond', name: 'Almond', weight: '250g', price: 360, quantity: 2, image: '/assets/almonds.jpeg' },
        { cartItemId: 'cashew-200g', productId: 'cashew', name: 'Cashew', weight: '200g', price: 257, quantity: 1, image: '/assets/cashews.jpeg' },
      ],
      totalItems: 3,
      subtotal: 977,
      shippingFee: 0,
      discount: 0,
      finalAmount: 977,
      shippingAddress: {
        fullName: 'Sundararajan M',
        phone: '9840123456',
        email: 'sundar@example.com',
        house: 'No. 14, 2nd Cross',
        street: 'Anna Nagar West',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pinCode: '600040',
      },
      paymentMethod: 'YouPI Payment Gateway (UPI)',
      paymentStatus: 'PAID (YouPI Verified)',
      utrNumber: 'UPI/261125/4829104',
      orderStatus: 'Delivered',
    },
    {
      orderId: 'KA-20261126-2144',
      createdAt: '2026-11-26T09:15:00.000Z',
      items: [
        { cartItemId: 'combo-5in1-energy-500g', productId: 'combo-5in1-energy', name: 'Almond + Cashew + Pista + Walnut + Black Raisin', weight: '500g (100g each)', price: 850, quantity: 1, image: '/images/combos/combo-5in1-energy-100g.jpg' },
      ],
      totalItems: 1,
      subtotal: 850,
      shippingFee: 0,
      discount: 0,
      finalAmount: 850,
      shippingAddress: {
        fullName: 'Priya Narayanan',
        phone: '9444198765',
        email: 'priya.n@example.com',
        house: 'Flat 3B, Lakeview Apts',
        street: 'Gandhinagar',
        city: 'Coimbatore',
        state: 'Tamil Nadu',
        pinCode: '641001',
      },
      paymentMethod: 'Cash on Delivery (COD)',
      paymentStatus: 'Pending On Delivery',
      utrNumber: null,
      orderStatus: 'Confirmed',
    },
    {
      orderId: 'KA-20261126-3891',
      createdAt: '2026-11-26T16:20:00.000Z',
      items: [
        { cartItemId: 'pumpkin-seeds-250g', productId: 'pumpkin-seeds', name: 'Pumpkin Seeds', weight: '250g', price: 175, quantity: 2, image: '/assets/pumpkin seeds.jpeg' },
        { cartItemId: 'chia-seeds-200g', productId: 'chia-seeds', name: 'Chia Seeds', weight: '200g', price: 140, quantity: 1, image: '/assets/chia.jpeg' },
      ],
      totalItems: 3,
      subtotal: 490,
      shippingFee: 0,
      discount: 40,
      finalAmount: 450,
      shippingAddress: {
        fullName: 'Karthik Raja',
        phone: '9789012345',
        email: 'karthik@example.com',
        house: 'Villa 12',
        street: 'Green Meadows',
        city: 'Madurai',
        state: 'Tamil Nadu',
        pinCode: '625020',
      },
      paymentMethod: 'YouPI Payment Gateway (UPI)',
      paymentStatus: 'PAID (YouPI Verified)',
      utrNumber: 'UPI/261126/9021482',
      orderStatus: 'Shipped',
    },
  ];
};

export const StoreProvider = ({ children }) => {
  const [products, setProducts] = useState(getInitialProducts);
  const [combos, setCombos] = useState(getInitialCombos);
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem(CATEGORIES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });
  const [orders, setOrders] = useState(getInitialOrders);
  const [banners, setBanners] = useState(() => {
    try {
      const saved = localStorage.getItem(BANNERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_BANNERS;
    } catch {
      return DEFAULT_BANNERS;
    }
  });

  const [isLoading, setIsLoading] = useState(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      return !saved || JSON.parse(saved).length === 0;
    } catch {
      return false;
    }
  });
  const [isSupabaseLive, setIsSupabaseLive] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  // Show a red message when a save to the database fails
  useEffect(() => {
    const onDBError = (e) => showToast(e.detail || 'Could not save to the database.', 'error');
    window.addEventListener('kathir-db-error', onDBError);
    return () => window.removeEventListener('kathir-db-error', onDBError);
  }, [showToast]);

  // Fetch initial data from Supabase
  const loadDataFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setIsLoading(false);
      setIsSupabaseLive(false);
      return;
    }

    try {
      const [dbCats, dbProds, dbCombos, dbBanners] = await Promise.all([
        getDBCategories(),
        getDBProducts(),
        getDBCombos(),
        getDBBanners(),
      ]);

      let loadedCount = 0;

      if (Array.isArray(dbCats) && dbCats.length > 0) {
        setCategories(dbCats);
        localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(dbCats));
        loadedCount++;
      }
      if (Array.isArray(dbProds) && dbProds.length > 0) {
        setProducts(dbProds);
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(dbProds));
        loadedCount++;
      }
      if (Array.isArray(dbCombos) && dbCombos.length > 0) {
        setCombos(dbCombos);
        localStorage.setItem(COMBOS_STORAGE_KEY, JSON.stringify(dbCombos));
        loadedCount++;
      }
      if (Array.isArray(dbBanners) && dbBanners.length > 0) {
        setBanners(dbBanners);
        localStorage.setItem(BANNERS_STORAGE_KEY, JSON.stringify(dbBanners));
        loadedCount++;
      }

      if (loadedCount > 0) {
        setIsSupabaseLive(true);
        setError(null);
      }

      // Fetch orders separately so public visitors are never blocked
      getDBOrders().then((dbOrders) => {
        if (Array.isArray(dbOrders) && dbOrders.length > 0) {
          setOrders(dbOrders);
          localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(dbOrders));
        }
      }).catch(() => {});
    } catch (err) {
      console.warn('Supabase initialization notice:', err);
      setError(err.message || 'Could not fetch remote database. Running with local offline cache.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDataFromSupabase();
  }, [loadDataFromSupabase]);

  // Sync to localStorage as offline cache
  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch (e) {
      console.warn('Failed to persist products', e);
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(COMBOS_STORAGE_KEY, JSON.stringify(combos));
    } catch (e) {
      console.warn('Failed to persist combos', e);
    }
  }, [combos]);

  useEffect(() => {
    try {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    } catch (e) {
      console.warn('Failed to persist categories', e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
      console.warn('Failed to persist orders', e);
    }
  }, [orders]);

  // Full unified catalog (products + combos)
  const fullCatalog = useMemo(() => {
    return [...products, ...combos];
  }, [products, combos]);

  // Selectors
  const getProductById = useCallback((id) => {
    if (!id) return null;
    const lowerId = id.toLowerCase();
    return fullCatalog.find((p) => p.id.toLowerCase() === lowerId) || null;
  }, [fullCatalog]);

  const getProductsByCategory = useCallback((catId) => {
    if (!catId || catId === 'all') return fullCatalog;
    const normalized = catId.toLowerCase();
    const target = CATEGORY_ALIASES[normalized] || normalized;

    if (target === 'combos') {
      return combos;
    }
    return products.filter((p) => {
      const pCat = (p.category || '').toLowerCase();
      return pCat === target || CATEGORY_ALIASES[pCat] === target;
    });
  }, [fullCatalog, combos, products]);

  // DRY FRUITS ONLY (excludes seeds & combos)
  const dryFruitsProducts = useMemo(() => {
    return products.filter((p) => p.category !== 'seeds' && p.category !== 'combos');
  }, [products]);

  // SEEDS ONLY
  const seedsProducts = useMemo(() => {
    return products.filter((p) => p.category === 'seeds');
  }, [products]);

  // COMBOS ONLY
  const combosProducts = useMemo(() => {
    return combos;
  }, [combos]);

  // ============================================================================
  // CRUD FOR PRODUCTS & VARIANTS
  // ============================================================================
  const addProduct = async (newProductData) => {
    const slug = (newProductData.name || 'product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = newProductData.id || `${slug}-${Date.now().toString().slice(-4)}`;

    const product = {
      ...newProductData,
      id,
      stock: Number(newProductData.stock ?? 25),
      lowStockThreshold: Number(newProductData.lowStockThreshold ?? 5),
      isAvailable: newProductData.isAvailable !== false,
      weights: newProductData.weights || [{ weight: '100g', price: 100 }],
      discountActive: Boolean(newProductData.discountActive),
      discountPercentage: Number(newProductData.discountPercentage || 0),
      tags: newProductData.tags || ['Fresh', 'Natural'],
      createdAt: new Date().toISOString(),
    };

    setProducts((prev) => [product, ...prev]);
    showToast(`Product "${product.name}" added successfully.`);

    // Async sync to Supabase
    if (isSupabaseConfigured()) {
      createDBProduct(product).catch((err) => console.warn('Supabase product sync notice:', err));
    }
    return product;
  };

  const updateProduct = (id, updatedFields) => {
    let targetName = id;
    setProducts((prev) => {
      const updatedList = prev.map((item) => {
        if (item.id === id) {
          targetName = updatedFields.name || item.name;
          const updated = { ...item, ...updatedFields };
          if (updated.stock !== undefined && Number(updated.stock) <= 0) {
            updated.isAvailable = false;
          }
          return updated;
        }
        return item;
      });
      return updatedList;
    });

    showToast(`Product "${targetName}" updated successfully.`);

    // Async sync to Supabase
    if (isSupabaseConfigured()) {
      updateDBProduct(id, updatedFields).catch((err) => console.warn('Supabase update notice:', err));
    }
  };

  const deleteProduct = (id) => {
    const target = products.find((p) => p.id === id);
    const targetName = target?.name || id;

    setProducts((prev) => prev.filter((item) => item.id !== id));

    // Totally clean up from cart/wishlist
    try {
      const cartStr = localStorage.getItem('kathir_angadi_cart');
      if (cartStr) {
        const cartArr = JSON.parse(cartStr);
        const cleanedCart = cartArr.filter((c) => c.productId !== id);
        localStorage.setItem('kathir_angadi_cart', JSON.stringify(cleanedCart));
      }
      const wishStr = localStorage.getItem('kathir_angadi_wishlist');
      if (wishStr) {
        const wishArr = JSON.parse(wishStr);
        const cleanedWish = wishArr.filter((w) => w.id !== id);
        localStorage.setItem('kathir_angadi_wishlist', JSON.stringify(cleanedWish));
      }
    } catch (e) {
      console.warn('Cleanup on delete error', e);
    }

    showToast(`Product "${targetName}" has been totally removed.`);

    // Async sync to Supabase
    if (isSupabaseConfigured()) {
      deleteDBProduct(id).catch((err) => console.warn('Supabase delete notice:', err));
    }
  };

  // Price & Variant Management
  const updateProductPrice = (productId, weightLabel, newPrice) => {
    const priceNum = Math.max(0, Number(newPrice));
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          const updatedWeights = (item.weights || []).map((w) =>
            w.weight === weightLabel ? { ...w, price: priceNum } : w
          );
          return { ...item, weights: updatedWeights };
        }
        return item;
      })
    );
    showToast(`Updated price for ${weightLabel} to ₹${priceNum}.`);

    if (isSupabaseConfigured()) {
      updateDBVariantPrice(productId, weightLabel, priceNum).catch((err) =>
        console.warn('Supabase variant price notice:', err)
      );
    }
  };

  const addWeightOption = (productId, weightLabel, price) => {
    const priceNum = Math.max(0, Number(price));
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          const existing = item.weights || [];
          if (existing.some((w) => w.weight === weightLabel)) {
            showToast(`Weight option ${weightLabel} already exists!`, 'error');
            return item;
          }
          const updated = [...existing, { weight: weightLabel, price: priceNum }];
          return { ...item, weights: updated };
        }
        return item;
      })
    );
    showToast(`Added weight ${weightLabel}.`);

    if (isSupabaseConfigured()) {
      addDBVariant(productId, weightLabel, priceNum).catch((err) =>
        console.warn('Supabase add variant notice:', err)
      );
    }
  };

  const removeWeightOption = (productId, weightLabel) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          if ((item.weights || []).length <= 1) {
            showToast('A product must have at least one weight option.', 'error');
            return item;
          }
          return {
            ...item,
            weights: item.weights.filter((w) => w.weight !== weightLabel),
          };
        }
        return item;
      })
    );
    showToast(`Removed weight ${weightLabel}.`);

    if (isSupabaseConfigured()) {
      removeDBVariant(productId, weightLabel).catch((err) =>
        console.warn('Supabase remove variant notice:', err)
      );
    }
  };

  // Stock Management
  const updateStock = (productId, newStock, isAvailable, threshold) => {
    const stockNum = Math.max(0, Number(newStock));
    const available = stockNum === 0 ? false : isAvailable !== undefined ? isAvailable : stockNum > 0;

    const fieldsToUpdate = {
      stock: stockNum,
      isAvailable: available,
      ...(threshold !== undefined ? { lowStockThreshold: Number(threshold) } : {}),
    };

    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          return { ...item, ...fieldsToUpdate };
        }
        return item;
      })
    );
    showToast('Stock quantity updated.');

    if (isSupabaseConfigured()) {
      updateDBProduct(productId, fieldsToUpdate).catch((err) =>
        console.warn('Supabase stock notice:', err)
      );
    }
  };

  // Discount Management
  const updateDiscount = (productId, { discountActive, discountPercentage, badge }) => {
    const pct = Math.min(99, Math.max(0, Number(discountPercentage || 0)));
    const fieldsToUpdate = {
      discountActive: Boolean(discountActive),
      discountPercentage: pct,
      badge: badge || (pct > 0 ? `Save ${pct}%` : ''),
    };

    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          return { ...item, ...fieldsToUpdate };
        }
        return item;
      })
    );
    showToast('Discount settings saved.');

    if (isSupabaseConfigured()) {
      updateDBProduct(productId, fieldsToUpdate).catch((err) =>
        console.warn('Supabase discount notice:', err)
      );
    }
  };

  // ============================================================================
  // CRUD FOR COMBOS & COMBO ITEMS
  // ============================================================================
  const addCombo = (comboData) => {
    const slug = (comboData.name || 'combo')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = comboData.id || `combo-${slug}-${Date.now().toString().slice(-4)}`;

    const combo = {
      ...comboData,
      id,
      category: 'combos',
      originalPrice: Number(comboData.originalPrice || comboData.price),
      price: Number(comboData.price),
      stock: Number(comboData.stock ?? 20),
      lowStockThreshold: Number(comboData.lowStockThreshold ?? 5),
      isAvailable: comboData.isAvailable !== false,
      weights: comboData.weights || [{ weight: comboData.weight || '500g', price: Number(comboData.price) }],
      items: comboData.items || [],
      badge: comboData.badge || 'Special Offer',
      createdAt: new Date().toISOString(),
    };

    setCombos((prev) => [combo, ...prev]);
    showToast(`Combo "${combo.name}" added successfully.`);

    if (isSupabaseConfigured()) {
      createDBCombo(combo).catch((err) => console.warn('Supabase create combo notice:', err));
    }
    return combo;
  };

  const updateCombo = (id, updatedFields) => {
    let comboName = id;
    setCombos((prev) => {
      const updatedList = prev.map((c) => {
        if (c.id === id) {
          comboName = updatedFields.name || c.name;
          const updated = { ...c, ...updatedFields };
          if (updated.stock !== undefined && Number(updated.stock) <= 0) {
            updated.isAvailable = false;
          }
          return updated;
        }
        return c;
      });
      return updatedList;
    });

    showToast(`Combo "${comboName}" updated successfully.`);

    if (isSupabaseConfigured()) {
      updateDBCombo(id, updatedFields).catch((err) => console.warn('Supabase combo update notice:', err));
    }
  };

  const deleteCombo = (id) => {
    const target = combos.find((c) => c.id === id);
    const targetName = target?.name || id;

    setCombos((prev) => prev.filter((c) => c.id !== id));

    try {
      const cartStr = localStorage.getItem('kathir_angadi_cart');
      if (cartStr) {
        const cartArr = JSON.parse(cartStr);
        const cleanedCart = cartArr.filter((c) => c.productId !== id);
        localStorage.setItem('kathir_angadi_cart', JSON.stringify(cleanedCart));
      }
      const wishStr = localStorage.getItem('kathir_angadi_wishlist');
      if (wishStr) {
        const wishArr = JSON.parse(wishStr);
        const cleanedWish = wishArr.filter((w) => w.id !== id);
        localStorage.setItem('kathir_angadi_wishlist', JSON.stringify(cleanedWish));
      }
    } catch (e) {
      console.warn('Combo cleanup error', e);
    }

    showToast(`Combo "${targetName}" has been totally removed.`);

    if (isSupabaseConfigured()) {
      deleteDBCombo(id).catch((err) => console.warn('Supabase combo delete notice:', err));
    }
  };

  // ============================================================================
  // ORDERS MANAGEMENT
  // ============================================================================
  const updateOrderStatus = (orderId, newStatus) => {
    const existingOrder = orders.find((o) => o.orderId === orderId);

    // If order is transitioning to Cancelled, return the stock
    if (newStatus === 'Cancelled' && existingOrder && existingOrder.orderStatus !== 'Cancelled') {
      if (Array.isArray(existingOrder.items)) {
        existingOrder.items.forEach((item) => {
          setProducts((prevProds) =>
            prevProds.map((p) => {
              if (p.id === item.productId) {
                const restoredStock = (p.stock || 0) + (item.quantity || 1);
                if (isSupabaseConfigured()) {
                  updateDBProduct(p.id, { stock: restoredStock }).catch((err) =>
                    console.warn('Supabase restore stock notice:', err)
                  );
                }
                return { ...p, stock: restoredStock, isAvailable: true };
              }
              return p;
            })
          );
        });
      }
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId ? { ...order, orderStatus: newStatus, updatedAt: new Date().toISOString() } : order
      )
    );
    showToast(`Order #${orderId} marked as ${newStatus}.`);

    if (isSupabaseConfigured()) {
      updateDBOrderStatus(orderId, newStatus).catch((err) =>
        console.warn('Supabase update order notice:', err)
      );
    }
  };

  const deleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
    showToast(`Order #${orderId} deleted.`);

    if (isSupabaseConfigured()) {
      deleteDBOrder(orderId).catch((err) => console.warn('Supabase delete order notice:', err));
    }
  };

  const addOrder = (orderData) => {
    setOrders((prev) => [orderData, ...prev]);

    // Deduct stock for purchased items
    if (Array.isArray(orderData.items)) {
      orderData.items.forEach((item) => {
        setProducts((prevProds) =>
          prevProds.map((p) => {
            if (p.id === item.productId) {
              const currentStock = p.stock || 0;
              const newStock = Math.max(0, currentStock - (item.quantity || 1));
              return {
                ...p,
                stock: newStock,
                isAvailable: newStock > 0 ? p.isAvailable : false,
              };
            }
            return p;
          })
        );
      });
    }

    // Async sync to Supabase
    if (isSupabaseConfigured()) {
      createDBOrder(orderData).catch((err) => console.warn('Supabase create order notice:', err));
    }
  };

  // Reset store to factory defaults
  const resetStoreToDefaults = () => {
    localStorage.removeItem(PRODUCTS_STORAGE_KEY);
    localStorage.removeItem(COMBOS_STORAGE_KEY);
    localStorage.removeItem(CATEGORIES_STORAGE_KEY);
    localStorage.removeItem(BANNERS_STORAGE_KEY);
    setProducts(getInitialProducts());
    setCombos(getInitialCombos());
    setCategories(DEFAULT_CATEGORIES);
    setBanners(DEFAULT_BANNERS);
    showToast('Store data reset to official factory defaults.');
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        combos,
        categories,
        orders,
        banners,
        fullCatalog,
        dryFruitsProducts,
        seedsProducts,
        combosProducts,
        isLoading,
        isSupabaseLive,
        error,
        refreshFromSupabase: loadDataFromSupabase,
        getProductById,
        getProductsByCategory,
        addProduct,
        updateProduct,
        deleteProduct,
        updateProductPrice,
        addWeightOption,
        removeWeightOption,
        updateStock,
        updateDiscount,
        addCombo,
        updateCombo,
        deleteCombo,
        updateOrderStatus,
        deleteOrder,
        addOrder,
        resetStoreToDefaults,
        toast,
        showToast,
      }}
    >
      {children}
      {/* Toast Notification Container */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div
            className={`px-5 py-3.5 rounded-xl shadow-xl flex items-center space-x-3 text-sm font-semibold border ${
              toast.type === 'error'
                ? 'bg-red-900 text-white border-red-700'
                : 'bg-kathir-green text-white border-emerald-700'
            }`}
          >
            <span>{toast.type === 'error' ? '⚠️' : '✅'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
