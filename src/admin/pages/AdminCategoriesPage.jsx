import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowRight, ExternalLink, Package } from 'lucide-react';
import { useStore, DEFAULT_CATEGORIES } from '../../context/StoreContext';

const AdminCategoriesPage = () => {
  const { products, combos } = useStore();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-kathir-black">
            Category Catalog
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Official categories for Kathir Angadi dry fruits, seeds, and special combo packs.
          </p>
        </div>
        <div className="px-3.5 py-1.5 bg-emerald-50 text-kathir-green font-bold text-xs rounded-xl border border-emerald-100">
          {DEFAULT_CATEGORIES.length} Active Categories
        </div>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {DEFAULT_CATEGORIES.map((cat) => {
          const productCount =
            cat.id === 'combos'
              ? combos.length
              : products.filter(
                  (p) => (p.category || '').toLowerCase() === cat.id.toLowerCase()
                ).length;

          const storePath =
            cat.id === 'combos'
              ? '/combos'
              : cat.id === 'seeds'
              ? '/category/seeds'
              : `/category/${cat.id}`;

          return (
            <div
              key={cat.id}
              className="bg-white p-6 rounded-3xl border border-gray-100 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-3xl p-3 bg-stone-50 rounded-2xl border border-gray-100">
                    {cat.icon}
                  </div>
                  <span className="px-3 py-1 bg-emerald-50 text-kathir-green rounded-full font-bold text-xs">
                    {productCount} {productCount === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-kathir-black mb-1">{cat.name}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{cat.description}</p>
              </div>

              <div className="pt-5 mt-5 border-t border-gray-100 flex items-center justify-between text-xs">
                <Link
                  to={`/admin/products`}
                  className="font-bold text-kathir-green hover:underline flex items-center space-x-1"
                >
                  <Package size={14} />
                  <span>Manage Items</span>
                </Link>

                <Link
                  to={storePath}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-400 hover:text-gray-700 flex items-center space-x-1 font-semibold"
                >
                  <span>Customer View</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-kathir-cream p-5 rounded-2xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
        <strong>Strict Store Rule:</strong> Categories include Almonds, Cashews, Pistachios, Walnuts, Raisins, Black Raisins, Figs, Dates, Seeds, and Combos. Sub-varieties are avoided unless explicitly added by the admin to keep the catalog clean and focused.
      </div>
    </div>
  );
};

export default AdminCategoriesPage;

