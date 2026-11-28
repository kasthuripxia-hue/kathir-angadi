import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  Plus,
  Minus,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  Check,
  RotateCcw,
  Edit,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const AdminStockPage = () => {
  const { products, updateStock } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterState, setFilterState] = useState('all'); // all | out-of-stock | low-stock | in-stock

  // Quick increment/decrement
  const handleQuantityDelta = (product, delta) => {
    const current = Number(product.stock) || 0;
    const nextVal = Math.max(0, current + delta);
    updateStock(product.id, nextVal, nextVal > 0 ? product.isAvailable : false);
  };

  const handleStockInputChange = (product, value) => {
    const nextVal = Math.max(0, Number(value) || 0);
    updateStock(product.id, nextVal, nextVal > 0 ? product.isAvailable : false);
  };

  const handleToggleAvailability = (product) => {
    const newAvail = !product.isAvailable;
    // If marking available but stock is 0, bump stock to 10 for convenience
    const newStock = newAvail && (Number(product.stock) || 0) === 0 ? 15 : product.stock;
    updateStock(product.id, newStock, newAvail);
  };

  const handleThresholdChange = (product, val) => {
    const newThresh = Math.max(1, Number(val) || 5);
    updateStock(product.id, product.stock, product.isAvailable, newThresh);
  };

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const stock = Number(p.stock) || 0;
      const thresh = p.lowStockThreshold || 5;

      if (filterState === 'out-of-stock' && stock > 0 && p.isAvailable !== false) return false;
      if (filterState === 'low-stock' && (stock <= 0 || stock > thresh)) return false;
      if (filterState === 'in-stock' && (stock <= 0 || p.isAvailable === false)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q);
      }
      return true;
    });
  }, [products, filterState, searchQuery]);

  const outOfStockCount = products.filter(
    (p) => (Number(p.stock) || 0) <= 0 || p.isAvailable === false
  ).length;
  const lowStockCount = products.filter(
    (p) => (Number(p.stock) || 0) > 0 && (Number(p.stock) || 0) <= (p.lowStockThreshold || 5)
  ).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-kathir-black">
            Inventory & Stock Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Real-time control of stock levels, availability toggles, and low-inventory warning alerts.
          </p>
        </div>

        {/* Quick summary badges */}
        <div className="flex items-center space-x-3">
          <div className="px-3.5 py-1.5 bg-red-50 text-red-700 font-bold text-xs rounded-xl border border-red-200 flex items-center space-x-1.5">
            <XCircle size={15} />
            <span>Out of Stock: {outOfStockCount}</span>
          </div>
          <div className="px-3.5 py-1.5 bg-amber-50 text-amber-800 font-bold text-xs rounded-xl border border-amber-200 flex items-center space-x-1.5">
            <AlertTriangle size={15} />
            <span>Low Stock: {lowStockCount}</span>
          </div>
        </div>
      </div>

      {/* Out of Stock Policy Info */}
      <div className="p-4 bg-stone-100 border border-gray-200 rounded-2xl text-xs text-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <CheckCircle size={16} className="text-kathir-green shrink-0" />
          <span>
            <strong>Customer Store Rule:</strong> When stock reaches 0 or an item is marked "Out of Stock", the product automatically displays an "Out of Stock" badge on the website, the Add to Cart button is disabled, and checkout is prevented.
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search inventory by name..."
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs text-gray-500 font-semibold">Filter:</span>
          <select
            value={filterState}
            onChange={(e) => setFilterState(e.target.value)}
            className="py-1.5 px-3 bg-stone-50 border border-gray-200 rounded-xl text-xs font-bold text-kathir-black outline-none focus:ring-1 focus:ring-kathir-green"
          >
            <option value="all">All Inventory ({products.length})</option>
            <option value="low-stock">Low Stock Alerts ({lowStockCount})</option>
            <option value="out-of-stock">Out of Stock ({outOfStockCount})</option>
            <option value="in-stock">In Stock Healthy</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50/80 border-b border-gray-100 text-gray-500 uppercase tracking-wider font-semibold">
                <th className="py-3.5 px-4">Item Name</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Stock Quantity</th>
                <th className="py-3.5 px-4">Threshold</th>
                <th className="py-3.5 px-4">Status & Health</th>
                <th className="py-3.5 px-4 text-center">Customer Store Availability</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    No products match the selected stock criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const stock = Number(product.stock) || 0;
                  const threshold = product.lowStockThreshold || 5;
                  const isOutOfStock = stock <= 0 || product.isAvailable === false;
                  const isLow = stock > 0 && stock <= threshold;

                  return (
                    <tr key={product.id} className="hover:bg-stone-50/50 transition-colors">
                      {/* Name & Photo */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-xl bg-stone-50 border border-gray-200 overflow-hidden shrink-0">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-kathir-black text-sm">
                              {product.name}
                            </div>
                            <div className="text-[10px] text-gray-400">
                              {(product.weights || []).map((w) => w.weight).join(', ')}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="capitalize text-stone-700 font-semibold">
                          {product.category}
                        </span>
                      </td>

                      {/* Stock Quantity Controls */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleQuantityDelta(product, -5)}
                            className="p-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs"
                            title="-5 units"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuantityDelta(product, -1)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold"
                          >
                            <Minus size={14} />
                          </button>

                          <input
                            type="number"
                            min="0"
                            value={stock}
                            onChange={(e) => handleStockInputChange(product, e.target.value)}
                            className="w-16 px-2 py-1.5 bg-stone-50 border border-gray-300 rounded-lg text-center font-extrabold text-sm text-kathir-black outline-none focus:ring-2 focus:ring-kathir-green"
                          />

                          <button
                            type="button"
                            onClick={() => handleQuantityDelta(product, 1)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold"
                          >
                            <Plus size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuantityDelta(product, 10)}
                            className="p-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs"
                            title="+10 units"
                          >
                            +10
                          </button>
                        </div>
                      </td>

                      {/* Low Stock Alert Threshold */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-1">
                          <span className="text-gray-400">≤</span>
                          <input
                            type="number"
                            min="1"
                            defaultValue={threshold}
                            onBlur={(e) => handleThresholdChange(product, e.target.value)}
                            className="w-12 px-2 py-1 bg-stone-50 border border-gray-200 rounded-lg text-xs font-semibold text-center"
                          />
                          <span className="text-[10px] text-gray-400">units</span>
                        </div>
                      </td>

                      {/* Status & Health */}
                      <td className="py-3.5 px-4">
                        {isOutOfStock ? (
                          <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-full font-bold text-[11px] inline-flex items-center space-x-1">
                            <XCircle size={12} />
                            <span>Out of Stock</span>
                          </span>
                        ) : isLow ? (
                          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-[11px] inline-flex items-center space-x-1">
                            <AlertTriangle size={12} />
                            <span>Low Stock (≤{threshold})</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[11px] inline-flex items-center space-x-1">
                            <CheckCircle size={12} />
                            <span>Adequate ({stock})</span>
                          </span>
                        )}
                      </td>

                      {/* Availability Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(product)}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                            product.isAvailable !== false && stock > 0
                              ? 'bg-emerald-50 text-kathir-green hover:bg-emerald-100 border border-emerald-200'
                              : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                          }`}
                        >
                          {product.isAvailable !== false && stock > 0
                            ? '● In Stock (Live)'
                            : '○ Out of Stock (Disabled)'}
                        </button>
                      </td>

                      {/* Edit / Remove Link */}
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to="/admin/products"
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-kathir-green font-bold text-xs border border-gray-200 transition-colors cursor-pointer"
                          title="Edit or totally delete item in Products manager"
                        >
                          <Edit size={12} />
                          <span>Edit / Remove</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminStockPage;

