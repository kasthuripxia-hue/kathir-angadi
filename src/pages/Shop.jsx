import React, { useState, useMemo } from 'react';
import SeedProductCard from '../components/products/SeedProductCard';
import CategorySection from '../components/home/CategorySection';
import { useStore } from '../context/StoreContext';
import { Search } from 'lucide-react';

const Shop = () => {
  const { fullCatalog, isLoading, error, refreshFromSupabase } = useStore();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const filteredProducts = useMemo(() => {
    return fullCatalog.filter((product) => {
      // Category filter
      if (activeTab === 'dry-fruits') {
        if (product.category === 'seeds' || product.category === 'combos') return false;
      } else if (activeTab === 'seeds') {
        if (product.category !== 'seeds') return false;
      } else if (activeTab === 'combos') {
        if (product.category !== 'combos') return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesCategory = product.category.toLowerCase().includes(query);
        return matchesName || matchesCategory;
      }

      return true;
    }).sort((a, b) => {
      const priceA = a.weights && a.weights.length > 0 ? a.weights[0].price : a.price || 0;
      const priceB = b.weights && b.weights.length > 0 ? b.weights[0].price : b.price || 0;

      if (sortBy === 'price-low') return priceA - priceB;
      if (sortBy === 'price-high') return priceB - priceA;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });
  }, [fullCatalog, activeTab, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50 pt-4 pb-24 md:pb-16">
      <CategorySection />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-kathir-black">All Products</h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">
              Browse our authentic dry fruits, nutrient-rich seeds, and curated combo packs
            </p>
          </div>

          {/* Search bar inside Shop page */}
          <div className="relative w-full md:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-kathir-green/20 focus:border-kathir-green"
            />
          </div>
        </div>

        {/* Filter Tabs and Sort Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white p-3.5 sm:p-4 rounded-2xl border border-gray-100 shadow-2xs">
          {/* Category Tabs */}
          <div className="flex overflow-x-auto scrollbar-hide gap-1.5 pb-1 sm:pb-0">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-kathir-green text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All Items ({fullCatalog.length})
            </button>
            <button
              onClick={() => setActiveTab('dry-fruits')}
              className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'dry-fruits'
                  ? 'bg-kathir-green text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Dry Fruits ({fullCatalog.filter((p) => p.category !== 'seeds' && p.category !== 'combos').length})
            </button>
            <button
              onClick={() => setActiveTab('seeds')}
              className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'seeds'
                  ? 'bg-kathir-green text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Seeds ({fullCatalog.filter((p) => p.category === 'seeds').length})
            </button>
            <button
              onClick={() => setActiveTab('combos')}
              className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeTab === 'combos'
                  ? 'bg-kathir-green text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Combos ({fullCatalog.filter((p) => p.category === 'combos').length})
            </button>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center space-x-2 text-xs sm:text-sm self-end sm:self-auto">
            <span className="text-gray-500 whitespace-nowrap">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-lg text-xs sm:text-sm p-1.5 sm:p-2 bg-white focus:outline-none focus:ring-2 focus:ring-kathir-green/20 focus:border-kathir-green"
            >
              <option value="default">Default Catalog</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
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

        {/* Product Cards Grid using SeedProductCard */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white rounded-3xl p-5 border border-gray-100 animate-pulse space-y-4">
                <div className="aspect-square bg-gray-200 rounded-2xl" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-8 bg-gray-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <SeedProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <p className="text-gray-500 text-base">No products match your search criteria.</p>
            <button
              onClick={() => {
                setActiveTab('all');
                setSearchQuery('');
              }}
              className="mt-4 px-6 py-2 bg-kathir-green text-white rounded-xl text-sm font-medium hover:bg-green-800 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
