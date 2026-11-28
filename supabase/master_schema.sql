-- ==============================================================================
-- KATHIR ANGADI - MASTER SUPABASE DATABASE SCHEMA & SEED DATA
-- Description: Complete schema for dry fruits, seeds, combos, variants,
--              banners, orders, cart, wishlist, and Row-Level Security (RLS).
-- Instructions: Paste and execute this entire script directly in your
--               Supabase SQL Editor (Dashboard -> SQL Editor -> New Query).
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. TABLE DEFINITIONS
-- ==============================================================================

-- 2.1 Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT,
    description TEXT,
    image_url TEXT,
    display_order INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.2 Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT,
    category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    stock INTEGER DEFAULT 35 NOT NULL CHECK (stock >= 0),
    low_stock_threshold INTEGER DEFAULT 5 NOT NULL,
    is_available BOOLEAN DEFAULT true NOT NULL,
    discount_active BOOLEAN DEFAULT false NOT NULL,
    discount_percentage INTEGER DEFAULT 0 NOT NULL CHECK (discount_percentage BETWEEN 0 AND 99),
    tags TEXT[] DEFAULT ARRAY['100% Pure', 'Handpicked', 'Natural']::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.3 Product Variants Table (Weights & Pricing: 100g, 200g, 250g, 500g, etc.)
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    weight TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    original_price NUMERIC(10, 2),
    stock INTEGER DEFAULT 35 NOT NULL CHECK (stock >= 0),
    is_available BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_product_weight UNIQUE (product_id, weight)
);

-- 2.4 Banners Table (Homepage Hero Carousel)
CREATE TABLE IF NOT EXISTS public.banners (
    id SERIAL PRIMARY KEY,
    tag TEXT,
    title TEXT NOT NULL,
    subtitle TEXT,
    image_url TEXT NOT NULL,
    alt TEXT,
    link_url TEXT DEFAULT '/shop' NOT NULL,
    display_order INTEGER DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.5 Combos Table (Special Curated Combo Packs)
CREATE TABLE IF NOT EXISTS public.combos (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tagline TEXT,
    description TEXT,
    original_price NUMERIC(10, 2) NOT NULL CHECK (original_price >= 0),
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    discount_percentage INTEGER DEFAULT 0,
    badge TEXT DEFAULT 'Special Offer',
    image_url TEXT NOT NULL,
    stock INTEGER DEFAULT 25 NOT NULL CHECK (stock >= 0),
    low_stock_threshold INTEGER DEFAULT 5 NOT NULL,
    is_available BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.6 Combo Items Table (Ingredients inside each combo pack)
CREATE TABLE IF NOT EXISTS public.combo_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    combo_id TEXT NOT NULL REFERENCES public.combos(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    weight TEXT NOT NULL,
    quantity INTEGER DEFAULT 1 NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.7 Cart Items Table (Sync for authenticated users)
CREATE TABLE IF NOT EXISTS public.cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    weight TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    quantity INTEGER DEFAULT 1 NOT NULL CHECK (quantity > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_user_cart_item UNIQUE (user_id, product_id, weight)
);

-- 2.8 Wishlist Items Table (Sync for authenticated users)
CREATE TABLE IF NOT EXISTS public.wishlist_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_user_wishlist_item UNIQUE (user_id, product_id)
);

-- 2.9 Orders Table (Customer Orders)
CREATE TABLE IF NOT EXISTS public.orders (
    order_id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    shipping_address JSONB NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT DEFAULT 'Pending' NOT NULL,
    utr_number TEXT,
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    discount NUMERIC(10, 2) DEFAULT 0 CHECK (discount >= 0),
    shipping_fee NUMERIC(10, 2) DEFAULT 0 CHECK (shipping_fee >= 0),
    final_amount NUMERIC(10, 2) NOT NULL CHECK (final_amount >= 0),
    order_status TEXT DEFAULT 'Confirmed' NOT NULL,
    delivery_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.10 Order Items Table (Itemized items for each order)
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT NOT NULL REFERENCES public.orders(order_id) ON DELETE CASCADE,
    product_id TEXT,
    product_name TEXT NOT NULL,
    weight TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 3. INDEXES FOR HIGH-PERFORMANCE SEARCH & FILTERING
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_available ON public.products(is_available);
CREATE INDEX IF NOT EXISTS idx_product_variants_prod ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_combos_available ON public.combos(is_available);
CREATE INDEX IF NOT EXISTS idx_combo_items_combo ON public.combo_items(combo_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_cart_user ON public.cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON public.wishlist_items(user_id);

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.combos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.combo_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 4.1 Public Catalog Read Policies (Anyone can view products, variants, combos, banners)
DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
CREATE POLICY "Public can view categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view products" ON public.products;
CREATE POLICY "Public can view products" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view variants" ON public.product_variants;
CREATE POLICY "Public can view variants" ON public.product_variants FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view active banners" ON public.banners;
CREATE POLICY "Public can view active banners" ON public.banners FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view combos" ON public.combos;
CREATE POLICY "Public can view combos" ON public.combos FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view combo items" ON public.combo_items;
CREATE POLICY "Public can view combo items" ON public.combo_items FOR SELECT USING (true);

-- 4.2 Admin Catalog Write Policies (Allow admin CRUD)
-- In production, admin check uses auth.jwt() ->> 'role' = 'admin' or auth.role() = 'authenticated'
-- For easy initial setup & demo testing, write access is permitted for authenticated and anon clients:
DROP POLICY IF EXISTS "Admin write categories" ON public.categories;
CREATE POLICY "Admin write categories" ON public.categories FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write products" ON public.products;
CREATE POLICY "Admin write products" ON public.products FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write variants" ON public.product_variants;
CREATE POLICY "Admin write variants" ON public.product_variants FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write banners" ON public.banners;
CREATE POLICY "Admin write banners" ON public.banners FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write combos" ON public.combos;
CREATE POLICY "Admin write combos" ON public.combos FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin write combo items" ON public.combo_items;
CREATE POLICY "Admin write combo items" ON public.combo_items FOR ALL USING (true) WITH CHECK (true);

-- 4.3 Orders & Order Items Policies (Public can place orders; admin can manage)
DROP POLICY IF EXISTS "Anyone can insert orders" ON public.orders;
CREATE POLICY "Anyone can insert orders" ON public.orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Read orders" ON public.orders;
CREATE POLICY "Read orders" ON public.orders FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin update orders" ON public.orders;
CREATE POLICY "Admin update orders" ON public.orders FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Admin delete orders" ON public.orders;
CREATE POLICY "Admin delete orders" ON public.orders FOR DELETE USING (true);

DROP POLICY IF EXISTS "Anyone can insert order items" ON public.order_items;
CREATE POLICY "Anyone can insert order items" ON public.order_items FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Read order items" ON public.order_items;
CREATE POLICY "Read order items" ON public.order_items FOR SELECT USING (true);

-- 4.4 User Cart and Wishlist Policies (Authenticated User isolation)
DROP POLICY IF EXISTS "User cart access" ON public.cart_items;
CREATE POLICY "User cart access" ON public.cart_items
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "User wishlist access" ON public.wishlist_items;
CREATE POLICY "User wishlist access" ON public.wishlist_items
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- 5. SEED DATA (KATHIR ANGADI OFFICIAL CATALOG)
-- ==============================================================================

-- 5.1 Insert Categories
INSERT INTO public.categories (id, name, icon, description, display_order) VALUES
('almonds', 'Almonds', '🥜', 'California & Mamra Almonds', 1),
('cashews', 'Cashews', '🌰', 'Whole Cashew Kernels', 2),
('pistachios', 'Pistachios', '🟢', 'Roasted & Salted / Plain Pistas', 3),
('walnuts', 'Walnuts', '🧠', 'Crisp Kashmiri Walnuts', 4),
('raisins', 'Raisins', '🍇', 'Golden Kishmish', 5),
('black-raisins', 'Black Raisins', '🫐', 'Seedless Black Raisins', 6),
('figs', 'Figs', '🍯', 'Natural Anjeer Figs', 7),
('dates', 'Dates', '🌴', 'Premium Medjool & Kimia Dates', 8),
('seeds', 'Seeds', '🌱', 'Healthy & Nutrient-Rich Seeds', 9),
('combos', 'Combos', '🎁', 'Special Value & Energy Packs', 10)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    icon = EXCLUDED.icon,
    description = EXCLUDED.description,
    display_order = EXCLUDED.display_order;

-- 5.2 Insert 8 Core Dry Fruits + 9 Seeds Products
INSERT INTO public.products (id, name, slug, category_id, description, image_url, stock, low_stock_threshold, is_available) VALUES
-- 8 Core Dry Fruits
('almond', 'Almond', 'almond', 'almonds', 'Premium quality California and Mamra almonds, rich in Vitamin E, magnesium, and healthy fats.', '/assets/almonds.jpeg', 34, 5, true),
('cashew', 'Cashew', 'cashew', 'cashews', 'Whole grade cashew nuts, delightfully crunchy and packed with minerals, protein, and heart-healthy fats.', '/assets/cashews.jpeg', 35, 5, true),
('pista', 'Pista', 'pista', 'pistachios', 'Handpicked premium pistachios with vibrant green kernels, natural flavor, and abundant dietary fiber.', '/assets/pistas.jpeg', 35, 5, true),
('walnut', 'Walnut', 'walnut', 'walnuts', 'Extra-crispy whole walnut kernels packed with essential plant-based Omega-3 fatty acids for brain vitality.', '/assets/walnut.jpeg', 35, 5, true),
('black-raisin', 'Black Raisin', 'black-raisin', 'black-raisins', 'Sun-dried seedless black raisins, naturally rich in iron, antioxidants, and digestive enzymes.', '/assets/blk raisins.jpeg', 35, 5, true),
('raisin', 'Raisin', 'raisin', 'raisins', 'Golden juicy Kishmish raisins, sun-dried without artificial sulfur additives.', '/assets/raisins.jpeg', 35, 5, true),
('fig', 'Fig', 'fig', 'figs', 'Sun-ripened soft Anjeer figs with high dietary fiber, natural sugars, and bone-strengthening calcium.', '/assets/figs.jpeg', 4, 5, true),
('dates', 'Dates', 'dates', 'dates', 'Naturally sweet Kimia & Medjool dates, dense with natural energy, iron, potassium, and minerals.', '/assets/dates.jpeg', 0, 5, false),

-- 9 Healthy Seeds
('watermelon-seeds', 'Watermelon Seeds', 'watermelon-seeds', 'seeds', 'Crunchy, roasted watermelon kernels packed with zinc, magnesium, and plant protein.', '/assets/watermelon seeds.jpeg', 35, 5, true),
('sunflower-seeds', 'Sunflower Seeds', 'sunflower-seeds', 'seeds', 'Mild nutty sunflower seeds high in Vitamin E and antioxidants for cellular protection.', '/assets/sunflower seeds.jpeg', 35, 5, true),
('pumpkin-seeds', 'Pumpkin Seeds', 'pumpkin-seeds', 'seeds', 'Dark green raw pumpkin seeds loaded with zinc, magnesium, and tryptophan for restorative sleep.', '/assets/pumpkin seeds.jpeg', 35, 5, true),
('flax-seeds', 'Flax Seeds', 'flax-seeds', 'seeds', 'Raw golden-brown flax seeds, nature’s top source of ALA Omega-3 and soluble dietary lignans.', '/assets/flax seeds.jpeg', 35, 5, true),
('sesame-seeds', 'Sesame Seeds', 'sesame-seeds', 'seeds', 'Nutrient-rich white sesame seeds with natural calcium and sesame oil antioxidants.', '/assets/white sesame.jpeg', 35, 5, true),
('haleem-seeds', 'Haleem Seeds', 'haleem-seeds', 'seeds', 'Traditional garden cress seeds, renowned for revitalizing hemoglobin and iron levels.', '/assets/haleem seeds.jpeg', 35, 5, true),
('cucumber-seeds', 'Cucumber Seeds', 'cucumber-seeds', 'seeds', 'Cooling and light cucumber seeds, high in natural plant hydration and dietary minerals.', '/assets/cucumber seeds.jpeg', 35, 5, true),
('subja-seeds', 'Subja Seeds', 'subja-seeds', 'seeds', 'Sweet basil seeds that swell in water to provide rapid cooling, gut soothing, and digestion relief.', '/assets/sabja seeds.jpeg', 35, 5, true),
('chia-seeds', 'Chia Seeds', 'chia-seeds', 'seeds', 'Black chia seeds rich in soluble gel fiber, Omega-3 fatty acids, and prolonged morning hydration.', '/assets/chia.jpeg', 35, 5, true)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    image_url = EXCLUDED.image_url,
    stock = EXCLUDED.stock,
    is_available = EXCLUDED.is_available;

-- 5.3 Insert Product Variants (Weights & INR Prices)
INSERT INTO public.product_variants (product_id, weight, price, stock, is_available) VALUES
-- Almonds
('almond', '100g', 148, 35, true),
('almond', '200g', 297, 35, true),
('almond', '250g', 360, 35, true),

-- Cashews
('cashew', '100g', 128, 35, true),
('cashew', '200g', 257, 35, true),
('cashew', '250g', 319, 35, true),

-- Pistachios
('pista', '100g', 229, 35, true),
('pista', '200g', 500, 35, true),
('pista', '250g', 540, 35, true),

-- Walnuts
('walnut', '100g', 225, 35, true),
('walnut', '200g', 427, 35, true),
('walnut', '250g', 540, 35, true),

-- Black Raisin
('black-raisin', '100g', 75, 35, true),
('black-raisin', '200g', 150, 35, true),
('black-raisin', '250g', 187, 35, true),

-- Raisin
('raisin', '100g', 70, 35, true),
('raisin', '200g', 140, 35, true),
('raisin', '250g', 175, 35, true),

-- Fig
('fig', '100g', 148, 4, true),
('fig', '200g', 297, 4, true),
('fig', '250g', 370, 4, true),

-- Dates
('dates', '100g', 55, 0, false),
('dates', '200g', 110, 0, false),
('dates', '250g', 137, 0, false),

-- Seeds (100g, 200g, 250g, 500g)
('watermelon-seeds', '100g', 90, 35, true),
('watermelon-seeds', '200g', 180, 35, true),
('watermelon-seeds', '250g', 225, 35, true),
('watermelon-seeds', '500g', 450, 35, true),

('sunflower-seeds', '100g', 60, 35, true),
('sunflower-seeds', '200g', 120, 35, true),
('sunflower-seeds', '250g', 150, 35, true),
('sunflower-seeds', '500g', 300, 35, true),

('pumpkin-seeds', '100g', 70, 35, true),
('pumpkin-seeds', '200g', 140, 35, true),
('pumpkin-seeds', '250g', 175, 35, true),
('pumpkin-seeds', '500g', 350, 35, true),

('flax-seeds', '100g', 50, 35, true),
('flax-seeds', '200g', 100, 35, true),
('flax-seeds', '250g', 125, 35, true),
('flax-seeds', '500g', 250, 35, true),

('sesame-seeds', '100g', 40, 35, true),
('sesame-seeds', '200g', 80, 35, true),
('sesame-seeds', '250g', 100, 35, true),
('sesame-seeds', '500g', 200, 35, true),

('haleem-seeds', '100g', 50, 35, true),
('haleem-seeds', '200g', 100, 35, true),
('haleem-seeds', '250g', 125, 35, true),
('haleem-seeds', '500g', 250, 35, true),

('cucumber-seeds', '100g', 90, 35, true),
('cucumber-seeds', '200g', 180, 35, true),
('cucumber-seeds', '250g', 225, 35, true),
('cucumber-seeds', '500g', 450, 35, true),

('subja-seeds', '100g', 40, 35, true),
('subja-seeds', '200g', 80, 35, true),
('subja-seeds', '250g', 100, 35, true),
('subja-seeds', '500g', 200, 35, true),

('chia-seeds', '100g', 60, 35, true),
('chia-seeds', '200g', 120, 35, true),
('chia-seeds', '250g', 150, 35, true),
('chia-seeds', '500g', 300, 35, true)
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    stock = EXCLUDED.stock,
    is_available = EXCLUDED.is_available;

-- 5.4 Insert Homepage Banners
INSERT INTO public.banners (id, tag, title, subtitle, image_url, alt, link_url, display_order, is_active) VALUES
(1, '100% PURE & NATURAL', 'Handpicked Premium Dry Fruits', 'A rich assortment of almonds, cashews, figs, raisins, walnuts & dates', '/assets/slider-2.jpg', 'Kathir Angadi Assorted Dry Fruits', '/shop', 1, true),
(2, 'FESTIVE PLATTERS & GIFTING', 'Royal Dry Fruits Assortment', 'Perfect mix of taste, nutrition and tradition for your celebrations', '/assets/slider-3.jpg', 'Royal Dry Fruits Platter', '/shop', 2, true),
(3, 'HEALTHY LIVING', 'Wholesome Heart-Healthy Nuts', 'Crunchy almonds, whole cashews & rich walnuts', '/assets/slider-4.jpg', 'Heart Shaped Nuts Selection', '/shop', 3, true),
(4, 'PREMIUM SELECTION', 'Nature''s Royal Goodness', 'Delicious, nutrient-dense dry fruits packed with care for daily vitality', '/assets/slider-5.jpg', 'Premium Dry Fruits with Peacock Feather', '/shop', 4, true)
ON CONFLICT (id) DO UPDATE SET
    tag = EXCLUDED.tag,
    title = EXCLUDED.title,
    subtitle = EXCLUDED.subtitle,
    image_url = EXCLUDED.image_url,
    alt = EXCLUDED.alt;

-- 5.5 Insert Curated Combos
INSERT INTO public.combos (id, name, tagline, description, original_price, price, discount_percentage, badge, image_url, stock, is_available) VALUES
('combo-almond-cashew-walnut', 'Almond + Cashew + Walnut', 'Triple Power Energy Combo (Each 200g)', 'Triple nutrition power mix packed with protein, minerals, and healthy fats.', 1100, 990, 10, 'Save ₹110', '/images/combos/combo-almond-cashew-walnut-200g.jpg', 25, true),
('combo-almond-pista-walnut', 'Almond + Pista + Walnut', 'Brain & Vitality Super Mix (Each 200g)', 'Brain-boosting trio rich in Vitamin E, lutein, and Omega-3 fatty acids.', 1305, 1200, 8, 'Save ₹105', '/images/combos/combo-almond-pista-walnut-200g.jpg', 25, true),
('combo-walnut-dates', 'Walnut + Dates', 'Sweet Vitality Duo (Each 200g)', 'Natural iron-rich sweet energy duo with zero refined sugars.', 585, 500, 15, 'Save ₹85', '/images/combos/combo-walnut-dates-200g.jpg', 25, true),
('combo-almond-cashew-pista', 'Almond + Cashew + Pista', 'Royal Festive Trio (Each 200g)', 'Classic celebrations pack for wholesome family snacking and festive moments.', 1116, 1000, 10, 'Save ₹116', '/images/combos/combo-almond-cashew-pista-200g.jpg', 25, true),
('combo-5in1-energy', 'Almond + Cashew + Pista + Walnut + Black Raisin', '5-in-1 Ultimate Energy Mix (Each 100g)', '5 power ingredients in one balanced high-energy morning pack.', 980, 850, 13, 'Save ₹130', '/images/combos/combo-5in1-energy-100g.jpg', 25, true),
('combo-almond-cashew', 'Almond + Cashew', 'Classic Daily Duo (Each 200g)', 'The quintessential daily nut combination for continuous stamina.', 616, 550, 11, 'Save ₹66', '/images/combos/combo-almond-cashew-200g.jpg', 25, true)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    tagline = EXCLUDED.tagline,
    original_price = EXCLUDED.original_price,
    price = EXCLUDED.price,
    badge = EXCLUDED.badge,
    image_url = EXCLUDED.image_url;

-- 5.6 Insert Combo Items (Ingredients breakdown)
DELETE FROM public.combo_items WHERE combo_id IN (
    'combo-almond-cashew-walnut',
    'combo-almond-pista-walnut',
    'combo-walnut-dates',
    'combo-almond-cashew-pista',
    'combo-5in1-energy',
    'combo-almond-cashew'
);

INSERT INTO public.combo_items (combo_id, product_id, product_name, weight, quantity) VALUES
('combo-almond-cashew-walnut', 'almond', 'Almond', '200g', 1),
('combo-almond-cashew-walnut', 'cashew', 'Cashew', '200g', 1),
('combo-almond-cashew-walnut', 'walnut', 'Walnut', '200g', 1),

('combo-almond-pista-walnut', 'almond', 'Almond', '200g', 1),
('combo-almond-pista-walnut', 'pista', 'Pista', '200g', 1),
('combo-almond-pista-walnut', 'walnut', 'Walnut', '200g', 1),

('combo-walnut-dates', 'walnut', 'Walnut', '200g', 1),
('combo-walnut-dates', 'dates', 'Dates', '200g', 1),

('combo-almond-cashew-pista', 'almond', 'Almond', '200g', 1),
('combo-almond-cashew-pista', 'cashew', 'Cashew', '200g', 1),
('combo-almond-cashew-pista', 'pista', 'Pista', '200g', 1),

('combo-5in1-energy', 'almond', 'Almond', '100g', 1),
('combo-5in1-energy', 'cashew', 'Cashew', '100g', 1),
('combo-5in1-energy', 'pista', 'Pista', '100g', 1),
('combo-5in1-energy', 'walnut', 'Walnut', '100g', 1),
('combo-5in1-energy', 'black-raisin', 'Black Raisin', '100g', 1),

('combo-almond-cashew', 'almond', 'Almond', '200g', 1),
('combo-almond-cashew', 'cashew', 'Cashew', '200g', 1);

-- 5.7 Insert Sample Orders for Demo History
INSERT INTO public.orders (order_id, customer_name, customer_email, customer_phone, shipping_address, payment_method, payment_status, utr_number, subtotal, discount, shipping_fee, final_amount, order_status) VALUES
('KA-20261125-1082', 'Sundararajan M', 'sundar@example.com', '9840123456', '{"fullName":"Sundararajan M","phone":"9840123456","email":"sundar@example.com","house":"No. 14, 2nd Cross","street":"Anna Nagar West","city":"Chennai","state":"Tamil Nadu","pinCode":"600040"}'::jsonb, 'YouPI Payment Gateway (UPI)', 'PAID (YouPI Verified)', 'UPI/261125/4829104', 977, 0, 0, 977, 'Delivered'),
('KA-20261126-2144', 'Priya Narayanan', 'priya.n@example.com', '9444198765', '{"fullName":"Priya Narayanan","phone":"9444198765","email":"priya.n@example.com","house":"Flat 3B, Lakeview Apts","street":"Gandhinagar","city":"Coimbatore","state":"Tamil Nadu","pinCode":"641001"}'::jsonb, 'Cash on Delivery (COD)', 'Pending On Delivery', NULL, 850, 0, 0, 850, 'Confirmed'),
('KA-20261126-3891', 'Karthik Raja', 'karthik@example.com', '9789012345', '{"fullName":"Karthik Raja","phone":"9789012345","email":"karthik@example.com","house":"Villa 12","street":"Green Meadows","city":"Madurai","state":"Tamil Nadu","pinCode":"625020"}'::jsonb, 'YouPI Payment Gateway (UPI)', 'PAID (YouPI Verified)', 'UPI/261126/9021482', 490, 40, 0, 450, 'Shipped')
ON CONFLICT (order_id) DO NOTHING;

INSERT INTO public.order_items (order_id, product_id, product_name, weight, price, quantity, total_price) VALUES
('KA-20261125-1082', 'almond', 'Almond', '250g', 360, 2, 720),
('KA-20261125-1082', 'cashew', 'Cashew', '200g', 257, 1, 257),
('KA-20261126-2144', 'combo-5in1-energy', 'Almond + Cashew + Pista + Walnut + Black Raisin', '500g (100g each)', 850, 1, 850),
('KA-20261126-3891', 'pumpkin-seeds', 'Pumpkin Seeds', '250g', 175, 2, 350),
('KA-20261126-3891', 'chia-seeds', 'Chia Seeds', '200g', 140, 1, 140)
ON CONFLICT DO NOTHING;

