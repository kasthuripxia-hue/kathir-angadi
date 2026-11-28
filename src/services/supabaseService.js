import { supabase, isSupabaseConfigured } from './supabaseClient';
import { resolveImageUrl } from './assetMap';

/**
 * Kathir Angadi - Supabase Service Layer
 * Reusable, unified database access for categories, products, product_variants,
 * banners, combos, combo_items, cart, wishlist, orders, and order_items.
 */

// ------------------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------------------
// Tells the store screen that a database save failed, so the admin sees a red message
const reportDBError = (action, err) => {
  const message = err?.message || String(err);
  console.warn(`Supabase ${action} failed:`, message);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('kathir-db-error', { detail: `Could not ${action}: ${message}` })
    );
  }
};

// "100g" -> 100, "1kg" -> 1000, "1.5 kg" -> 1500. Returns null if it cannot be read.
const parseWeightToGrams = (label) => {
  const m = String(label || '').trim().toLowerCase().match(/^([\d.]+)\s*(kg|g)$/);
  if (!m) return null;
  const grams = Math.round(parseFloat(m[1]) * (m[2] === 'kg' ? 1000 : 1));
  return grams > 0 ? grams : null;
};

// ==============================================================================
// 1. CATEGORIES SERVICE
// ==============================================================================
export const getDBCategories = async () => {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      console.warn('Supabase fetch categories error:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('Supabase categories request failed:', err);
    return null;
  }
};

// ==============================================================================
// 2. PRODUCTS & PRODUCT_VARIANTS SERVICE
// ==============================================================================
export const getDBProducts = async () => {
  if (!isSupabaseConfigured()) return null;
  try {
    // Fetch products
    const { data: prods, error: pErr } = await supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true });

    if (pErr) throw pErr;
    if (!prods) return null;

    // Fetch product_variants (weights & prices: 100g, 200g, 250g, 500g)
    const { data: variants, error: vErr } = await supabase
      .from('product_variants')
      .select('*')
      .order('weight_grams', { ascending: true });

    if (vErr) throw vErr;

    // Merge variants into products
    const mergedProducts = prods.map((p) => {
      const prodVariants = (variants || []).filter((v) => v.product_id === p.id);
      const weights = prodVariants.map((v) => ({
        id: v.id,
        variantId: v.id,
        weight: v.weight_label,
        grams: v.weight_grams,
        price: Number(v.price),
      }));

      return {
        id: p.id,
        name: p.name,
        slug: p.slug || p.id,
        category: p.category_id,
        description: p.description,
        image: resolveImageUrl(p.image_url, p.id),
        imageUrl: p.image_url,
        stock: Number(p.stock ?? 0),
        lowStockThreshold: Number(p.low_stock_threshold ?? 5),
        isAvailable: p.is_available !== false && Number(p.stock ?? 0) > 0,
        discountActive: Boolean(p.discount_active),
        discountPercentage: Number(p.discount_percentage ?? 0),
        badge: p.discount_active && p.discount_percentage > 0 ? `Save ${p.discount_percentage}%` : null,
        tags: p.tags && p.tags.length > 0 ? p.tags : ['100% Pure', 'Handpicked', 'Natural'],
        weights: weights.length > 0 ? weights : [{ weight: '100g', price: 100 }],
        price: weights.length > 0 ? weights[0].price : 100,
        createdAt: p.created_at,
        updatedAt: p.updated_at,
      };
    });

    return mergedProducts;
  } catch (err) {
    console.warn('Supabase fetch products error:', err.message || err);
    return null;
  }
};

export const createDBProduct = async (productData) => {
  if (!isSupabaseConfigured()) return null;
  let createdId = null;
  try {
    const slug = (productData.name || 'product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = productData.id || `${slug}-${Date.now().toString().slice(-4)}`;

    const weights = productData.weights || [{ weight: '100g', price: 100 }];
    const variantRows = weights.map((w) => {
      const grams = parseWeightToGrams(w.weight);
      if (!grams) throw new Error(`Weight "${w.weight}" is not valid. Use a format like 100g or 1kg.`);
      return {
        product_id: id,
        weight_label: w.weight,
        weight_grams: grams,
        price: Number(w.price),
      };
    });

    const { error: pErr } = await supabase.from('products').insert([
      {
        id,
        name: productData.name,
        slug,
        category_id: productData.category || 'almonds',
        description: productData.description || '',
        image_url: productData.image || productData.imageUrl || '/assets/logo.jpeg',
        stock: Number(productData.stock ?? 35),
        low_stock_threshold: Number(productData.lowStockThreshold ?? 5),
        is_available: productData.isAvailable !== false,
        discount_active: Boolean(productData.discountActive),
        discount_percentage: Number(productData.discountPercentage ?? 0),
        tags: productData.tags || ['100% Pure', 'Handpicked'],
      },
    ]);
    if (pErr) throw pErr;
    createdId = id;

    const { error: vErr } = await supabase.from('product_variants').insert(variantRows);
    if (vErr) throw vErr;

    return id;
  } catch (err) {
    // do not leave a product without prices behind
    if (createdId) await supabase.from('products').delete().eq('id', createdId);
    reportDBError('add the product', err);
    return null;
  }
};

export const updateDBProduct = async (id, updatedFields) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const patch = {};
    if (updatedFields.name !== undefined) patch.name = updatedFields.name;
    if (updatedFields.category !== undefined) patch.category_id = updatedFields.category;
    if (updatedFields.description !== undefined) patch.description = updatedFields.description;
    if (updatedFields.image !== undefined) patch.image_url = updatedFields.image;
    if (updatedFields.imageUrl !== undefined) patch.image_url = updatedFields.imageUrl;
    if (updatedFields.stock !== undefined) {
      patch.stock = Number(updatedFields.stock);
      if (patch.stock <= 0) patch.is_available = false;
    }
    if (updatedFields.lowStockThreshold !== undefined) patch.low_stock_threshold = Number(updatedFields.lowStockThreshold);
    if (updatedFields.isAvailable !== undefined) patch.is_available = updatedFields.isAvailable;
    if (updatedFields.discountActive !== undefined) patch.discount_active = updatedFields.discountActive;
    if (updatedFields.discountPercentage !== undefined) patch.discount_percentage = Number(updatedFields.discountPercentage);
    if (updatedFields.tags !== undefined) patch.tags = updatedFields.tags;

    if (Object.keys(patch).length === 0) return true;

    const { data, error } = await supabase.from('products').update(patch).eq('id', id).select('id');
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No row was changed. Are you logged in as admin?');
    return true;
  } catch (err) {
    reportDBError('update the product', err);
    return false;
  }
};

export const deleteDBProduct = async (id) => {
  if (!isSupabaseConfigured()) return null;
  try {
    // Prices (variants) are deleted automatically with the product
    const { data, error } = await supabase.from('products').delete().eq('id', id).select('id');
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No row was deleted. Are you logged in as admin?');
    return true;
  } catch (err) {
    reportDBError('delete the product (a product used inside a combo cannot be deleted)', err);
    return false;
  }
};

export const updateDBVariantPrice = async (productId, weight, price) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from('product_variants')
      .update({ price: Number(price) })
      .eq('product_id', productId)
      .eq('weight_label', weight)
      .select('id');

    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No price row was changed. Are you logged in as admin?');
    return true;
  } catch (err) {
    reportDBError('save the price', err);
    return false;
  }
};

export const addDBVariant = async (productId, weight, price) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const grams = parseWeightToGrams(weight);
    if (!grams) throw new Error(`Weight "${weight}" is not valid. Use a format like 100g or 1kg.`);
    const { error } = await supabase.from('product_variants').insert([
      {
        product_id: productId,
        weight_label: weight,
        weight_grams: grams,
        price: Number(price),
      },
    ]);
    if (error) throw error;
    return true;
  } catch (err) {
    reportDBError('add the weight option', err);
    return false;
  }
};

export const removeDBVariant = async (productId, weight) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from('product_variants')
      .delete()
      .eq('product_id', productId)
      .eq('weight_label', weight)
      .select('id');
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No weight row was removed. Are you logged in as admin?');
    return true;
  } catch (err) {
    reportDBError('remove the weight option', err);
    return false;
  }
};

// ==============================================================================
// 3. BANNERS SERVICE (Homepage Hero Carousel)
// ==============================================================================
export const getDBBanners = async () => {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) throw error;
    if (!data || data.length === 0) return null;

    return data.map((b) => ({
      id: b.id,
      tag: b.badge,
      title: b.title,
      subtitle: b.subtitle,
      image: resolveImageUrl(b.image_url, `slider-${b.id}.jpg`),
      alt: b.alt_text || b.title,
      linkUrl: b.link_url || '/shop',
    }));
  } catch (err) {
    console.warn('Supabase banners request failed:', err);
    return null;
  }
};

// ==============================================================================
// 4. COMBOS & COMBO_ITEMS SERVICE
// ==============================================================================
export const getDBCombos = async () => {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data: combos, error: cErr } = await supabase
      .from('combos')
      .select('*')
      .order('sort_order', { ascending: true });

    if (cErr) throw cErr;
    if (!combos) return null;

    // combo_items now stores product_id + weight_grams; the name comes from products
    const { data: items, error: iErr } = await supabase
      .from('combo_items')
      .select('combo_id, product_id, weight_grams, quantity, products(name)');

    if (iErr) console.warn('Supabase fetch combo_items error:', iErr.message);

    return combos.map((c) => {
      const cItems = (items || []).filter((item) => item.combo_id === c.id);
      const itemsList = cItems.map(
        (item) => `${item.products?.name || item.product_id} (${item.weight_grams}g)`
      );

      return {
        id: c.id,
        name: c.name,
        tagline: c.tagline,
        description: c.description || c.tagline,
        category: 'combos',
        image: resolveImageUrl(c.image_url, c.id),
        imageUrl: c.image_url,
        originalPrice: Number(c.original_price),
        price: Number(c.price),
        badge: c.badge || (c.original_price > c.price ? `Save ₹${c.original_price - c.price}` : 'Special Offer'),
        stock: Number(c.stock ?? 0),
        lowStockThreshold: Number(c.low_stock_threshold ?? 5),
        isAvailable: c.is_available !== false && Number(c.stock ?? 0) > 0,
        weights: [{ weight: c.weight_label || 'Pack', price: Number(c.price) }],
        items: itemsList,
        createdAt: c.created_at,
        updatedAt: c.updated_at,
      };
    });
  } catch (err) {
    console.warn('Supabase fetch combos error:', err);
    return null;
  }
};

export const createDBCombo = async (comboData) => {
  if (!isSupabaseConfigured()) return null;
  let createdId = null;
  try {
    const slug = (comboData.name || 'combo')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = comboData.id || `combo-${slug}-${Date.now().toString().slice(-4)}`;

    // Work out the combo items first, so a bad item stops the save before anything is written
    let itemRows = [];
    if (Array.isArray(comboData.items) && comboData.items.length > 0) {
      const { data: prods, error: prodErr } = await supabase.from('products').select('id, name');
      if (prodErr) throw prodErr;
      const idByName = new Map((prods || []).map((p) => [p.name.trim().toLowerCase(), p.id]));

      itemRows = comboData.items.map((itemStr) => {
        const match = String(itemStr).match(/^(.*?)\s*\((.*?)\)$/);
        const name = (match ? match[1] : itemStr).trim();
        const productId = idByName.get(name.toLowerCase());
        if (!productId) throw new Error(`Product "${name}" was not found. Use the exact product name.`);
        const grams = parseWeightToGrams(match ? match[2] : '200g');
        if (!grams) throw new Error(`Weight in "${itemStr}" is not valid. Use a format like Almond (200g).`);
        return { combo_id: id, product_id: productId, weight_grams: grams, quantity: 1 };
      });
    }

    const { error: cErr } = await supabase.from('combos').insert([
      {
        id,
        name: comboData.name,
        tagline: comboData.tagline || '',
        description: comboData.description || comboData.tagline || '',
        weight_label: comboData.weights?.[0]?.weight || comboData.weight || null,
        original_price: Number(comboData.originalPrice || comboData.price),
        price: Number(comboData.price),
        badge: comboData.badge || 'Special Offer',
        image_url: comboData.image || comboData.imageUrl || '/assets/logo.jpeg',
        stock: Number(comboData.stock ?? 25),
        low_stock_threshold: Number(comboData.lowStockThreshold ?? 5),
        is_available: comboData.isAvailable !== false,
      },
    ]);
    if (cErr) throw cErr;
    createdId = id;

    if (itemRows.length > 0) {
      const { error: iErr } = await supabase.from('combo_items').insert(itemRows);
      if (iErr) throw iErr;
    }

    return id;
  } catch (err) {
    if (createdId) await supabase.from('combos').delete().eq('id', createdId);
    reportDBError('add the combo', err);
    return null;
  }
};

export const updateDBCombo = async (id, updatedFields) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const patch = {};
    if (updatedFields.name !== undefined) patch.name = updatedFields.name;
    if (updatedFields.tagline !== undefined) patch.tagline = updatedFields.tagline;
    if (updatedFields.description !== undefined) patch.description = updatedFields.description;
    if (updatedFields.originalPrice !== undefined) patch.original_price = Number(updatedFields.originalPrice);
    if (updatedFields.price !== undefined) patch.price = Number(updatedFields.price);
    if (updatedFields.badge !== undefined) patch.badge = updatedFields.badge;
    if (updatedFields.image !== undefined) patch.image_url = updatedFields.image;
    if (updatedFields.imageUrl !== undefined) patch.image_url = updatedFields.imageUrl;
    if (updatedFields.stock !== undefined) {
      patch.stock = Number(updatedFields.stock);
      if (patch.stock <= 0) patch.is_available = false;
    }
    if (updatedFields.lowStockThreshold !== undefined) patch.low_stock_threshold = Number(updatedFields.lowStockThreshold);
    if (updatedFields.isAvailable !== undefined) patch.is_available = updatedFields.isAvailable;

    if (Object.keys(patch).length === 0) return true;

    const { data, error } = await supabase.from('combos').update(patch).eq('id', id).select('id');
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No row was changed. Are you logged in as admin?');
    return true;
  } catch (err) {
    reportDBError('update the combo', err);
    return false;
  }
};

export const deleteDBCombo = async (id) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase.from('combos').delete().eq('id', id).select('id');
    if (error) throw error;
    if (!data || data.length === 0) throw new Error('No row was deleted. Are you logged in as admin?');
    return true;
  } catch (err) {
    reportDBError('delete the combo', err);
    return false;
  }
};

// ==============================================================================
// 5. ORDERS & ORDER_ITEMS SERVICE
// ==============================================================================
export const getDBOrders = async () => {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data: orders, error: oErr } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (oErr) throw oErr;
    if (!orders) return null;

    const { data: items, error: iErr } = await supabase
      .from('order_items')
      .select('*');

    if (iErr) console.warn('Supabase fetch order_items warning:', iErr.message);

    return orders.map((o) => {
      const oItems = (items || []).filter((item) => item.order_id === o.order_id);
      let parsedAddress = o.shipping_address;
      if (typeof parsedAddress === 'string') {
        try {
          parsedAddress = JSON.parse(parsedAddress);
        } catch {
          parsedAddress = { fullName: o.customer_name || 'Customer' };
        }
      }

      const paymentMethodLabel =
        o.payment_method === 'upi' ? 'YouPI Payment Gateway (UPI)' : 'Cash on Delivery (COD)';

      return {
        orderId: o.order_id,
        createdAt: o.created_at,
        customerName: o.customer_name,
        customerEmail: o.customer_email,
        customerPhone: o.customer_phone,
        shippingAddress: parsedAddress || {},
        paymentMethod: paymentMethodLabel,
        paymentStatus: o.payment_status,
        utrNumber: o.utr_number,
        subtotal: Number(o.subtotal || 0),
        discount: Number(o.discount || 0),
        shippingFee: Number(o.shipping_fee || 0),
        finalAmount: Number(o.total_amount ?? o.final_amount ?? 0),
        orderStatus: o.order_status,
        deliveryNotes: o.delivery_instructions || o.delivery_notes || '',
        totalItems: oItems.reduce((acc, curr) => acc + (curr.quantity || 1), 0),
        items: oItems.map((item) => {
          const prodId = item.product_id || item.combo_id || '';
          return {
            cartItemId: `${prodId}-${item.weight_label || 'pack'}`,
            productId: prodId,
            name: item.item_name || item.product_name || 'Item',
            weight: item.weight_label || item.weight || '',
            price: Number(item.unit_price ?? item.price ?? 0),
            quantity: item.quantity,
            image: resolveImageUrl(null, prodId),
          };
        }),
      };
    });
  } catch (err) {
    console.warn('Supabase fetch orders failed:', err);
    return null;
  }
};

export const createDBOrder = async (orderData) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const rawMethod = String(orderData.paymentMethod || '').toLowerCase();
    const paymentMethod = rawMethod.includes('upi') || rawMethod.includes('youpi') ? 'upi' : 'cod';

    const rawPayStatus = String(orderData.paymentStatus || '').toLowerCase();
    const paymentStatus = rawPayStatus.includes('paid')
      ? 'Paid'
      : rawPayStatus.includes('fail')
      ? 'Failed'
      : 'Pending';

    const rawOrderStatus = String(orderData.orderStatus || '').toLowerCase();
    const orderStatus = rawOrderStatus.includes('ship')
      ? 'Shipped'
      : rawOrderStatus.includes('deliv')
      ? 'Delivered'
      : rawOrderStatus.includes('cancel')
      ? 'Cancelled'
      : 'Confirmed';

    const customerEmail =
      (orderData.shippingAddress?.email || orderData.customerEmail || '').trim() ||
      'customer@kathirangadi.com';
    const customerPhone =
      (orderData.shippingAddress?.phone || orderData.customerPhone || '').trim() || '9999999999';
    const totalAmount = Number(
      orderData.finalAmount ?? orderData.totalAmount ?? orderData.subtotal ?? 0
    );
    const deliveryInstructions =
      orderData.shippingAddress?.deliveryNotes || orderData.deliveryNotes || '';

    const orderRow = {
      order_id: orderData.orderId,
      customer_name: orderData.shippingAddress?.fullName || orderData.customerName || 'Customer',
      customer_email: customerEmail,
      customer_phone: customerPhone,
      shipping_address: orderData.shippingAddress || {},
      delivery_instructions: deliveryInstructions,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
      utr_number: orderData.utrNumber || null,
      subtotal: Number(orderData.subtotal || 0),
      discount: Number(orderData.discount || 0),
      shipping_fee: Number(orderData.shippingFee || 0),
      total_amount: totalAmount,
      order_status: orderStatus,
    };

    const { error: oErr } = await supabase.from('orders').insert([orderRow]);
    if (oErr) throw oErr;

    if (Array.isArray(orderData.items) && orderData.items.length > 0) {
      const [{ data: prods }, { data: combos }] = await Promise.all([
        supabase.from('products').select('id'),
        supabase.from('combos').select('id'),
      ]);
      const validProdIds = new Set((prods || []).map((p) => p.id));
      const validComboIds = new Set((combos || []).map((c) => c.id));

      const itemRows = orderData.items.map((item) => {
        const id = item.productId || '';
        const isProduct = validProdIds.has(id);
        const isCombo = validComboIds.has(id);

        return {
          order_id: orderData.orderId,
          product_id: isProduct ? id : null,
          combo_id: isCombo ? id : null,
          item_name: item.name || 'Kathir Angadi Item',
          weight_label: item.weight || '100g',
          unit_price: Number(item.price || 0),
          quantity: Number(item.quantity || 1),
        };
      });

      const { error: iErr } = await supabase.from('order_items').insert(itemRows);
      if (iErr) console.warn('Order items insert notice:', iErr.message);
    }

    return true;
  } catch (err) {
    console.warn('Failed to place order in Supabase:', err);
    reportDBError('save the order in the database', err);
    return false;
  }
};

export const updateDBOrderStatus = async (orderId, newStatus) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const valid = ['Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    const matched =
      valid.find((v) => v.toLowerCase() === String(newStatus).toLowerCase()) || 'Confirmed';

    const { error } = await supabase
      .from('orders')
      .update({ order_status: matched, updated_at: new Date().toISOString() })
      .eq('order_id', orderId);

    if (error) throw error;
    return true;
  } catch (err) {
    reportDBError('update order status', err);
    return false;
  }
};

export const deleteDBOrder = async (orderId) => {
  if (!isSupabaseConfigured()) return null;
  try {
    const { error } = await supabase.from('orders').delete().eq('order_id', orderId);
    if (error) throw error;
    return true;
  } catch (err) {
    reportDBError('delete order', err);
    return false;
  }
};

// ==============================================================================
// 6. CART & WISHLIST SYNC (For Authenticated Users)
// ==============================================================================
export const fetchUserDBCart = async (userId) => {
  if (!isSupabaseConfigured() || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('Fetch user cart notice:', err);
    return null;
  }
};

export const syncUserDBCart = async (userId, cartItems) => {
  if (!isSupabaseConfigured() || !userId) return null;
  try {
    await supabase.from('cart_items').delete().eq('user_id', userId);
    if (cartItems.length > 0) {
      const rows = cartItems.map((item) => ({
        user_id: userId,
        product_id: item.productId,
        weight: item.weight,
        price: Number(item.price),
        quantity: Number(item.quantity || 1),
      }));
      await supabase.from('cart_items').insert(rows);
    }
  } catch (err) {
    console.warn('Sync user cart notice:', err);
  }
};

export const fetchUserDBWishlist = async (userId) => {
  if (!isSupabaseConfigured() || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('wishlist_items')
      .select('product_id')
      .eq('user_id', userId);

    if (error) throw error;
    return data ? data.map((d) => d.product_id) : [];
  } catch (err) {
    console.warn('Fetch user wishlist notice:', err);
    return null;
  }
};

export const syncUserDBWishlist = async (userId, productIds) => {
  if (!isSupabaseConfigured() || !userId) return null;
  try {
    await supabase.from('wishlist_items').delete().eq('user_id', userId);
    if (productIds.length > 0) {
      const rows = productIds.map((pid) => ({
        user_id: userId,
        product_id: pid,
      }));
      await supabase.from('wishlist_items').insert(rows);
    }
  } catch (err) {
    console.warn('Sync user wishlist notice:', err);
  }
};
