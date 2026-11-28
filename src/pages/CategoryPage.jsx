import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, HeartPulse, CheckCircle2 } from 'lucide-react';
import { CATEGORY_METADATA, CATEGORY_ALIASES } from '../data/productsData';
import { useStore } from '../context/StoreContext';
import SeedProductCard from '../components/products/SeedProductCard';

const allCategoryPills = [
  { id: 'seeds', name: 'Seeds', icon: '🌱' },
  { id: 'almonds', name: 'Almonds', icon: '🥜' },
  { id: 'cashews', name: 'Cashews', icon: '🌰' },
  { id: 'pistachios', name: 'Pistachios', icon: '🟢' },
  { id: 'walnuts', name: 'Walnuts', icon: '🧠' },
  { id: 'raisins', name: 'Raisins', icon: '🍇' },
  { id: 'black-raisins', name: 'Black Raisins', icon: '🫐' },
  { id: 'figs', name: 'Figs', icon: '🍯' },
  { id: 'dates', name: 'Dates', icon: '🌴' },
  { id: 'combos', name: 'Combos', icon: '🎁' },
];

const CategoryPage = ({ categoryOverride }) => {
  const { getProductsByCategory, isLoading, error, refreshFromSupabase } = useStore();
  const params = useParams();
  const rawId = categoryOverride || params.id || 'seeds';
  const rawLower = rawId.toLowerCase();
  const categoryId = CATEGORY_ALIASES[rawLower] || rawLower;

  const [sortBy, setSortBy] = useState('default');

  // Fetch only products belonging to this category
  const categoryProducts = getProductsByCategory(categoryId);

  // Category metadata for banner and highlights
  const meta = CATEGORY_METADATA[categoryId] || {
    title: categoryId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    tagline: '100% Pure & Handpicked Quality',
    description: `Discover our premium selection of ${categoryId.replace('-', ' ')}. Packed fresh for your health and vitality.`,
    icon: '✨',
    gradient: 'from-emerald-900 via-kathir-green to-emerald-950',
  };

  // Helper to sort products
  const sortedProducts = [...categoryProducts].sort((a, b) => {
    const priceA = a.weights && a.weights.length > 0 ? a.weights[0].price : a.price || 0;
    const priceB = b.weights && b.weights.length > 0 ? b.weights[0].price : b.price || 0;

    if (sortBy === 'price-low') {
      return priceA - priceB;
    }
    if (sortBy === 'price-high') {
      return priceB - priceA;
    }
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    return 0; // Default catalog order
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-4 pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-xs md:text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-kathir-green transition-colors">
            Home
          </Link>
          <ChevronRight size={14} />
          <Link to="/categories" className="hover:text-kathir-green transition-colors">
            Categories
          </Link>
          <ChevronRight size={14} />
          <span className="text-kathir-black font-semibold">{meta.title}</span>
        </nav>



        {/* Category Quick Navigation Pills */}
        <div className="flex overflow-x-auto scrollbar-hide py-2 mb-6 gap-2">
          {allCategoryPills.map((pill) => {
            const isActive = pill.id === categoryId;
            return (
              <Link
                key={pill.id}
                to={pill.id === 'combos' ? '/combos' : `/category/${pill.id}`}
                className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                  isActive
                    ? 'bg-kathir-green text-white border-kathir-green shadow-xs'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-kathir-green/40 hover:bg-gray-50'
                }`}
              >
                <span>{pill.icon}</span>
                <span>{pill.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Category Highlights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <div className="flex items-center space-x-3 bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 shadow-2xs">
            <div className="p-2 rounded-lg bg-emerald-50 text-kathir-green">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-kathir-black">100% Pure</h4>
              <p className="text-[11px] text-gray-500">Unadulterated natural quality</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 shadow-2xs">
            <div className="p-2 rounded-lg bg-emerald-50 text-kathir-green">
              <HeartPulse size={20} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-kathir-black">Nutrient Packed</h4>
              <p className="text-[11px] text-gray-500">Rich in minerals & vitamins</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 shadow-2xs">
            <div className="p-2 rounded-lg bg-emerald-50 text-kathir-green">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-kathir-black">Fresh Packaging</h4>
              <p className="text-[11px] text-gray-500">Hygienically sealed packs</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-white p-3.5 sm:p-4 rounded-xl border border-gray-100 shadow-2xs">
            <div className="p-2 rounded-lg bg-emerald-50 text-kathir-green">
              <span className="text-lg">⚖️</span>
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-semibold text-kathir-black">Selectable Weights</h4>
              <p className="text-[11px] text-gray-500">Exact weights & prices</p>
            </div>
          </div>
        </div>

        {/* Toolbar: Count & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-semibold text-kathir-black">
              {meta.title} Varieties
            </span>
            <span className="px-2 py-0.5 text-xs font-medium bg-emerald-100 text-kathir-green rounded-full">
              {sortedProducts.length} items
            </span>
          </div>

          <div className="flex items-center space-x-2 text-sm">
            <label htmlFor="sort-category" className="text-gray-500 text-xs sm:text-sm">
              Sort by:
            </label>
            <select
              id="sort-category"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-lg text-xs sm:text-sm p-2 bg-white focus:outline-none focus:ring-2 focus:ring-kathir-green/20 focus:border-kathir-green"
            >
              <option value="default">Default Order</option>
              <option value="name">Alphabetical (A - Z)</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between text-amber-900 text-xs sm:text-sm">
            <span>{error}</span>
            <button
              onClick={refreshFromSupabase}
              className="px-3 py-1 bg-amber-200 hover:bg-amber-300 rounded-lg font-bold text-xs cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Product Cards Grid: Reusing SeedProductCard consistently across all categories */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-3xl p-5 border border-gray-100 animate-pulse space-y-4">
                <div className="aspect-square bg-gray-200 rounded-2xl" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-8 bg-gray-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : sortedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {sortedProducts.map((product) => (
              <SeedProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <p className="text-gray-500 text-base">No products found in this category.</p>
            <Link
              to="/shop"
              className="inline-block mt-4 px-6 py-2.5 bg-kathir-green text-white rounded-xl text-sm font-medium hover:bg-green-800 transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
