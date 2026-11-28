import React, { useState } from 'react';
import { Trash2, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const AdminPricesPage = () => {
  const { products, updateProductPrice, addWeightOption, removeWeightOption } = useStore();

  const [activeTab, setActiveTab] = useState('dry-fruits'); // 'dry-fruits' | 'seeds'
  const [newWeightInputs, setNewWeightInputs] = useState({}); // { [productId]: { weight: '', price: '' } }
  const [savedBadge, setSavedBadge] = useState({});

  const displayList = products.filter((p) => {
    if (activeTab === 'dry-fruits') return p.category !== 'seeds' && p.category !== 'combos';
    return p.category === 'seeds';
  });

  const handlePriceChange = (productId, weightLabel, newPrice) => {
    updateProductPrice(productId, weightLabel, newPrice);
    setSavedBadge((prev) => ({ ...prev, [`${productId}-${weightLabel}`]: true }));
    setTimeout(() => {
      setSavedBadge((prev) => {
        const next = { ...prev };
        delete next[`${productId}-${weightLabel}`];
        return next;
      });
    }, 2000);
  };

  const handleAddWeight = (productId) => {
    const input = newWeightInputs[productId];
    if (!input || !input.weight || !input.price) return;
    addWeightOption(productId, input.weight.trim(), input.price);
    setNewWeightInputs((prev) => ({ ...prev, [productId]: { weight: '', price: '' } }));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-kathir-black">
            Price Management (INR)
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Real-time price editor for 100g, 200g, 250g, and custom weights. Updated prices automatically propagate across the store, cart, and checkout.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 bg-stone-100 p-1 rounded-2xl shrink-0">
          <button
            onClick={() => setActiveTab('dry-fruits')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'dry-fruits'
                ? 'bg-kathir-green text-white shadow-xs'
                : 'text-gray-600 hover:text-kathir-black'
            }`}
          >
            Dry Fruits (8 Core)
          </button>
          <button
            onClick={() => setActiveTab('seeds')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'seeds'
                ? 'bg-kathir-green text-white shadow-xs'
                : 'text-gray-600 hover:text-kathir-black'
            }`}
          >
            Seeds Catalog
          </button>
        </div>
      </div>

      {/* Sync Guarantee Notice */}
      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Check size={16} className="text-kathir-green shrink-0" />
          <span>
            <strong>Single Shared Source of Truth:</strong> Any price modification made here updates Home, Shop, Category pages, Product Details, Cart, and Checkout instantly.
          </span>
        </div>
      </div>

      {/* Products & Prices Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {displayList.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between"
          >
            <div>
              {/* Product Info Header */}
              <div className="flex items-center space-x-4 pb-4 border-b border-gray-100">
                <div className="w-14 h-14 rounded-2xl bg-stone-50 border border-gray-200 overflow-hidden shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-kathir-black">
                    {product.name}
                  </h3>
                  <div className="flex items-center space-x-2 mt-0.5">
                    <span className="text-[11px] font-semibold text-gray-500 capitalize">
                      {product.category}
                    </span>
                    <span className="text-[10px] text-gray-400">•</span>
                    <span className="text-[11px] font-bold text-kathir-green">
                      Stock: {product.stock || 0} units
                    </span>
                  </div>
                </div>
              </div>

              {/* Weight Options & Prices Grid */}
              <div className="mt-4 space-y-3">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Weight & Price Tiers:
                </div>

                <div className="space-y-2">
                  {(product.weights || []).map((w) => {
                    const savedKey = `${product.id}-${w.weight}`;
                    const isJustSaved = savedBadge[savedKey];

                    return (
                      <div
                        key={w.weight}
                        className="flex items-center justify-between p-2.5 bg-stone-50 rounded-xl border border-gray-100 hover:border-emerald-200 transition-colors"
                      >
                        <div className="w-24 font-bold text-xs text-kathir-black">
                          {w.weight}
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-400">₹</span>
                          <input
                            type="number"
                            min="0"
                            defaultValue={w.price}
                            onBlur={(e) => handlePriceChange(product.id, w.weight, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handlePriceChange(product.id, w.weight, e.target.value);
                                e.target.blur();
                              }
                            }}
                            className="w-24 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-bold text-kathir-green text-right outline-none focus:ring-2 focus:ring-kathir-green"
                          />
                          {isJustSaved && (
                            <span className="text-[10px] text-emerald-600 font-bold animate-pulse">
                              Saved!
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeWeightOption(product.id, w.weight)}
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                          title="Remove weight tier"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Add Custom Weight Option Row */}
            <div className="pt-4 mt-4 border-t border-gray-100">
              <div className="text-[11px] font-bold text-gray-500 mb-1.5">
                + Add Another Weight Tier (e.g., 500g, 1kg)
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="e.g. 500g"
                  value={newWeightInputs[product.id]?.weight || ''}
                  onChange={(e) =>
                    setNewWeightInputs({
                      ...newWeightInputs,
                      [product.id]: {
                        ...newWeightInputs[product.id],
                        weight: e.target.value,
                      },
                    })
                  }
                  className="w-1/2 px-2.5 py-1.5 bg-stone-50 border border-gray-200 rounded-lg text-xs outline-none"
                />
                <input
                  type="number"
                  placeholder="₹ Price"
                  value={newWeightInputs[product.id]?.price || ''}
                  onChange={(e) =>
                    setNewWeightInputs({
                      ...newWeightInputs,
                      [product.id]: {
                        ...newWeightInputs[product.id],
                        price: e.target.value,
                      },
                    })
                  }
                  className="w-1/2 px-2.5 py-1.5 bg-stone-50 border border-gray-200 rounded-lg text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddWeight(product.id)}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-kathir-green text-white font-bold text-xs rounded-lg transition-colors shrink-0"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPricesPage;
