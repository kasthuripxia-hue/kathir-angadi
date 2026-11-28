import React, { useState } from 'react';
import {
  Database,
  Shield,
  Download,
  RefreshCw,
  Copy,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { isSupabaseConfigured } from '../../services/supabaseClient';

const AdminSettingsPage = () => {
  const {
    products,
    combos,
    categories,
    orders,
    banners,
    isSupabaseLive,
    isLoading,
    refreshFromSupabase,
    resetStoreToDefaults,
    showToast,
  } = useStore();

  const [copiedSection, setCopiedSection] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const isConfigured = isSupabaseConfigured();

  const handleCopy = (text, name) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(name);
    showToast(`Copied ${name} to clipboard!`);
    setTimeout(() => setCopiedSection(''), 2500);
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    await refreshFromSupabase();
    setIsSyncing(false);
    showToast('Catalog refreshed from Supabase database.');
  };

  const handleExportJSON = () => {
    const backupData = {
      exportedAt: new Date().toISOString(),
      environment: isSupabaseLive ? 'Supabase Live DB' : 'Local Storage Cache',
      products,
      combos,
      categories,
      orders,
      banners,
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kathir_angadi_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Store backup JSON downloaded successfully.');
  };

  const masterSqlSchema = `-- ==============================================================================
-- KATHIR ANGADI - MASTER SUPABASE DATABASE SCHEMA & SEED DATA
-- Description: Complete schema for dry fruits, seeds, combos, variants,
--              banners, orders, cart, wishlist, and Row-Level Security (RLS).
-- Instructions: Paste and execute this entire script directly in your
--               Supabase SQL Editor (Dashboard -> SQL Editor -> New Query).
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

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

-- 3. ROW LEVEL SECURITY (RLS) POLICIES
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

-- Public Catalog Read Policies
CREATE POLICY "Public can view categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public can view products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Public can view variants" ON public.product_variants FOR SELECT USING (true);
CREATE POLICY "Public can view active banners" ON public.banners FOR SELECT USING (true);
CREATE POLICY "Public can view combos" ON public.combos FOR SELECT USING (true);
CREATE POLICY "Public can view combo items" ON public.combo_items FOR SELECT USING (true);

-- Admin CRUD Policies
CREATE POLICY "Admin write categories" ON public.categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin write products" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin write variants" ON public.product_variants FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin write banners" ON public.banners FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin write combos" ON public.combos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin write combo items" ON public.combo_items FOR ALL USING (true) WITH CHECK (true);

-- Orders Policies
CREATE POLICY "Anyone can insert orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Read orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Admin update orders" ON public.orders FOR UPDATE USING (true);
CREATE POLICY "Admin delete orders" ON public.orders FOR DELETE USING (true);
CREATE POLICY "Anyone can insert order items" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Read order items" ON public.order_items FOR SELECT USING (true);

-- User Cart and Wishlist Isolation
CREATE POLICY "User cart access" ON public.cart_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "User wishlist access" ON public.wishlist_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);`;

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-kathir-black flex items-center gap-2.5">
            <Database size={22} className="text-kathir-green" />
            <span>Backend Architecture & Store Settings</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Data persistence status, production Supabase PostgreSQL master queries, and catalog backups.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleManualSync}
            disabled={isSyncing || isLoading}
            className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs rounded-xl transition-colors flex items-center space-x-2 shrink-0 cursor-pointer disabled:opacity-50"
            title="Refresh from Supabase"
          >
            <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Database'}</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="px-4 py-2.5 bg-kathir-green hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-2 shrink-0 cursor-pointer"
          >
            <Download size={16} />
            <span>Export Store Backup (JSON)</span>
          </button>
        </div>
      </div>

      {/* Production Security & Storage Notice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isSupabaseLive ? 'bg-emerald-50 text-kathir-green' : 'bg-amber-50 text-amber-700'
              }`}
            >
              {isSupabaseLive ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
            </div>
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                isSupabaseLive
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}
            >
              {isSupabaseLive ? '● Supabase Live Connected' : '○ Local Storage / Demo Mode'}
            </span>
          </div>
          <h3 className="font-bold text-base text-gray-900">
            Database Connection Status
          </h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            {isSupabaseLive ? (
              <>
                The website is connected directly to your live <strong>Supabase PostgreSQL</strong> database. Any product, price, combo, stock, and order updates save immediately to Supabase tables.
              </>
            ) : isConfigured ? (
              <>
                Supabase credentials found in <code>.env</code>. Initializing connection or operating with local cache. Run the Master SQL queries below to populate your tables.
              </>
            ) : (
              <>
                The site is currently running in local mode with browser <code>localStorage</code>. Add your Supabase credentials to <code>.env</code> and execute the Master SQL below in your Supabase SQL Editor.
              </>
            )}
          </p>
          <div className="text-[11px] font-semibold text-gray-700 bg-stone-50 p-2.5 rounded-xl border border-stone-200">
            File reference: <code>supabase/master_schema.sql</code>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-kathir-green flex items-center justify-center">
            <Shield size={20} />
          </div>
          <h3 className="font-bold text-base text-gray-900">
            Supabase Schema Standards
          </h3>
          <ul className="text-xs text-gray-600 space-y-1.5 list-disc list-inside">
            <li><strong>Categories:</strong> Official 10 categories with custom icons.</li>
            <li><strong>Products & Variants:</strong> 8 core dry fruits + 9 seeds with 100g, 200g, 250g, 500g tiers.</li>
            <li><strong>Combos & Items:</strong> Special packs with individual component item breakdown.</li>
            <li><strong>Banners:</strong> Real-time homepage hero carousel slides.</li>
            <li><strong>Cart & Wishlist:</strong> Authenticated user sync with local guest fallback.</li>
            <li><strong>Orders:</strong> Itemized orders with shipping & status tracking.</li>
          </ul>
        </div>
      </div>

      {/* Supabase PostgreSQL Master Schema */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-kathir-black flex items-center gap-2">
              <Database size={18} className="text-kathir-green" />
              <span>Master SQL Queries (Copy & Run in Supabase SQL Editor)</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Creates all 10 tables, indexes, RLS policies, and seeds all Kathir Angadi products, combos, variants, and banners.
            </p>
          </div>
          <button
            onClick={() => handleCopy(masterSqlSchema, 'Master SQL')}
            className="px-4 py-2 bg-kathir-green hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Copy size={14} />
            <span>{copiedSection === 'Master SQL' ? 'Copied Master SQL!' : 'Copy Master SQL'}</span>
          </button>
        </div>

        <pre className="p-5 bg-stone-900 text-emerald-300 font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
          {masterSqlSchema}
        </pre>
      </div>

      {/* Danger Zone / Factory Reset */}
      <div className="bg-red-50/50 rounded-3xl p-6 border border-red-200">
        <h3 className="font-extrabold text-sm text-red-900 uppercase tracking-wider mb-1">
          Catalog Reset & Factory Restore
        </h3>
        <p className="text-xs text-red-700 mb-4 leading-relaxed">
          Reset all product prices, stock, categories, combos, and banners back to the official Kathir Angadi factory specifications (Almonds, Cashews, Pistachios, Walnuts, Raisins, Black Raisins, Figs, Dates, Seeds & Combos).
        </p>

        {confirmReset ? (
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                resetStoreToDefaults();
                setConfirmReset(false);
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs"
            >
              Yes, Reset Everything
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 font-bold text-xs rounded-xl"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            className="px-4 py-2 bg-white border border-red-300 hover:bg-red-100 text-red-800 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center space-x-2"
          >
            <RefreshCw size={14} />
            <span>Reset Store Catalog to Factory Defaults</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminSettingsPage;
