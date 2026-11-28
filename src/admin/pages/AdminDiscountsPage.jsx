import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const AdminDiscountsPage = () => {
  const { products, combos, updateDiscount } = useStore();

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'combos'
  const [editingId, setEditingId] = useState(null);
  const [discountPercent, setDiscountPercent] = useState(10);
  const [badgeText, setBadgeText] = useState('Festive Offer');

  const handleToggleProductDiscount = (product) => {
    const newState = !product.discountActive;
    updateDiscount(product.id, {
      discountActive: newState,
      discountPercentage: newState ? (product.discountPercentage || 10) : 0,
      badge: newState ? (product.badge || 'Festive Offer') : '',
    });
  };

  const handleSaveDiscount = (product) => {
    const pct = Math.min(99, Math.max(0, Number(discountPercent)));
    updateDiscount(product.id, {
      discountActive: true,
      discountPercentage: pct,
      badge: badgeText.trim() || `Save ${pct}%`,
    });
    setEditingId(null);
  };

  const handleStartEditing = (product) => {
    setEditingId(product.id);
    setDiscountPercent(product.discountPercentage || 10);
    setBadgeText(product.badge || 'Festive Deal');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-kathir-black">
            Discounts & Promotional Offers
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Configure product-specific discounts, seasonal festive promotions, and promotional badges.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-stone-100 p-1 rounded-2xl shrink-0">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'products'
                ? 'bg-kathir-green text-white shadow-xs'
                : 'text-gray-600 hover:text-kathir-black'
            }`}
          >
            Product Offers ({products.filter((p) => p.discountActive).length} Active)
          </button>
          <button
            onClick={() => setActiveTab('combos')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'combos'
                ? 'bg-kathir-green text-white shadow-xs'
                : 'text-gray-600 hover:text-kathir-black'
            }`}
          >
            Combo Packs ({combos.length} Packs)
          </button>
        </div>
      </div>

      {/* Safety & Calculation Policy Card */}
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles size={16} className="text-amber-600 shrink-0" />
          <span>
            <strong>Safe Price Guarantee:</strong> Discounts are strictly capped between 0% and 99% and automatically display with strikethrough original prices. Discounts can never produce zero or negative prices.
          </span>
        </div>
      </div>

      {activeTab === 'products' ? (
        /* Products Discounts Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => {
            const isEditing = editingId === product.id;
            const hasDiscount = Boolean(product.discountActive && (product.discountPercentage || 0) > 0);
            const baseWeight = product.weights?.[0] || { weight: '100g', price: 100 };
            const originalPrice = baseWeight.price;
            const pct = isEditing ? discountPercent : product.discountPercentage || 0;
            const discountedPrice = Math.max(1, Math.round(originalPrice * (1 - pct / 100)));

            return (
              <div
                key={product.id}
                className={`bg-white rounded-3xl p-6 border transition-all flex flex-col justify-between ${
                  hasDiscount ? 'border-amber-300 shadow-md ring-1 ring-amber-300/50' : 'border-gray-100 shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-stone-50 border border-gray-200 overflow-hidden shrink-0">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-kathir-black">
                          {product.name}
                        </h3>
                        <span className="text-[11px] text-gray-400 capitalize">
                          {product.category}
                        </span>
                      </div>
                    </div>

                    {/* Enable / Disable Switch */}
                    <button
                      type="button"
                      onClick={() => handleToggleProductDiscount(product)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        hasDiscount
                          ? 'bg-emerald-100 text-kathir-green hover:bg-emerald-200'
                          : 'bg-stone-100 text-gray-500 hover:bg-stone-200'
                      }`}
                    >
                      {hasDiscount ? 'Active' : 'Disabled'}
                    </button>
                  </div>

                  {/* Price Preview */}
                  <div className="my-4 p-3 bg-stone-50 rounded-2xl border border-gray-100">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Price Calculation ({baseWeight.weight}):
                    </div>
                    <div className="flex items-baseline space-x-3">
                      <span className="text-2xl font-extrabold text-kathir-green">
                        ₹{discountedPrice}
                      </span>
                      {hasDiscount && (
                        <span className="text-sm text-gray-400 line-through">
                          ₹{originalPrice}
                        </span>
                      )}
                      {hasDiscount && (
                        <span className="px-2 py-0.5 bg-amber-400 text-stone-900 rounded-md font-extrabold text-[10px]">
                          {product.badge || `Save ${product.discountPercentage}%`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Edit Form if selected */}
                  {isEditing ? (
                    <div className="space-y-3 p-3 bg-amber-50/50 rounded-2xl border border-amber-200">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                          Discount Percentage ({discountPercent}%)
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="80"
                          value={discountPercent}
                          onChange={(e) => setDiscountPercent(Number(e.target.value))}
                          className="w-full accent-kathir-green"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                          Promotional Badge Text
                        </label>
                        <input
                          type="text"
                          value={badgeText}
                          onChange={(e) => setBadgeText(e.target.value)}
                          placeholder="e.g. Save 15%, Festive Special"
                          className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold outline-none"
                        />
                      </div>

                      <div className="flex items-center space-x-2 pt-2">
                        <button
                          type="button"
                          onClick={() => handleSaveDiscount(product)}
                          className="flex-1 py-1.5 bg-kathir-green hover:bg-emerald-800 text-white font-bold text-xs rounded-lg transition-colors"
                        >
                          Apply Discount
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 font-bold text-xs rounded-lg"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>

                {!isEditing && (
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleStartEditing(product)}
                      className="text-xs font-bold text-kathir-green hover:underline cursor-pointer"
                    >
                      {hasDiscount ? 'Edit Offer & Badge' : 'Configure Discount'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Combos Offers Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {combos.map((combo) => {
            const savings = Math.max(0, (combo.originalPrice || 0) - (combo.price || 0));

            return (
              <div
                key={combo.id}
                className="bg-white rounded-3xl p-6 border border-gray-100 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-stone-50 border border-gray-100 mb-4">
                    <img
                      src={combo.image}
                      alt={combo.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2.5 py-0.5 bg-amber-400 text-stone-900 font-extrabold text-[10px] rounded-full uppercase shadow-xs">
                      {combo.badge || `Save ₹${savings}`}
                    </div>
                  </div>

                  <h3 className="font-bold text-base text-kathir-black mb-1">{combo.name}</h3>
                  <p className="text-xs text-gray-500 mb-3 line-clamp-1">{combo.tagline}</p>

                  <div className="p-3 bg-stone-50 rounded-2xl flex items-baseline justify-between mb-3">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold">
                        Combo Price
                      </span>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-xl font-extrabold text-kathir-green">
                          ₹{combo.price}
                        </span>
                        {combo.originalPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{combo.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="px-2 py-1 rounded bg-emerald-100 text-kathir-green font-bold text-xs">
                      Save ₹{savings}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>Included: {combo.items?.length || 3} items</span>
                  <span className="text-kathir-green font-bold">Offer Live</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminDiscountsPage;
