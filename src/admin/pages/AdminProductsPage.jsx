import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  Check,
  AlertTriangle,
  Eye,
  IndianRupee,
} from 'lucide-react';
import { useStore, DEFAULT_CATEGORIES } from '../../context/StoreContext';

const AdminProductsPage = () => {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState('all'); // all | in-stock | low-stock | out-of-stock

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    category: 'almonds',
    description: '',
    image: '',
    stock: 25,
    lowStockThreshold: 5,
    isAvailable: true,
    tagsString: '100% Pure, Handpicked',
    weights: [
      { weight: '100g', price: 150 },
      { weight: '200g', price: 300 },
      { weight: '250g', price: 375 },
    ],
  });

  const [imagePreview, setImagePreview] = useState('');
  const [formError, setFormError] = useState('');

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: 'almonds',
      description: 'Handpicked California-grade whole almonds, dried naturally without preservatives.',
      image: '',
      stock: 35,
      lowStockThreshold: 5,
      isAvailable: true,
      tagsString: '100% Pure, Handpicked',
      weights: [
        { weight: '100g', price: 150 },
        { weight: '200g', price: 300 },
        { weight: '250g', price: 375 },
      ],
    });
    setImagePreview('');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      description: product.description || '',
      image: product.image || '',
      stock: product.stock ?? 25,
      lowStockThreshold: product.lowStockThreshold ?? 5,
      isAvailable: product.isAvailable !== false,
      tagsString: Array.isArray(product.tags) ? product.tags.join(', ') : '',
      weights: (product.weights && product.weights.length > 0)
        ? [...product.weights]
        : [{ weight: '100g', price: 100 }],
    });
    setImagePreview(product.image || '');
    setFormError('');
    setIsModalOpen(true);
  };

  // Handle image upload with FileReader
  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setFormError('Image size should be less than 2MB for browser storage.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Weights manipulation
  const handleWeightChange = (index, field, value) => {
    const updated = [...formData.weights];
    updated[index] = {
      ...updated[index],
      [field]: field === 'price' ? Math.max(0, Number(value)) : value,
    };
    setFormData({ ...formData, weights: updated });
  };

  const handleAddWeightRow = () => {
    setFormData({
      ...formData,
      weights: [...formData.weights, { weight: '500g', price: 600 }],
    });
  };

  const handleRemoveWeightRow = (index) => {
    if (formData.weights.length <= 1) {
      setFormError('At least one weight option is required.');
      return;
    }
    const updated = formData.weights.filter((_, i) => i !== index);
    setFormData({ ...formData, weights: updated });
  };

  // Submit create or edit
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (formData.weights.length === 0) {
      setFormError('Please add at least one weight option.');
      return;
    }

    const tagsArray = formData.tagsString
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const productPayload = {
      name: formData.name.trim(),
      category: formData.category,
      description: formData.description.trim(),
      image: formData.image || imagePreview || '/images/dryfruits/almonds.jpeg',
      stock: Number(formData.stock),
      lowStockThreshold: Number(formData.lowStockThreshold),
      isAvailable: Boolean(formData.isAvailable),
      weights: formData.weights,
      tags: tagsArray,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, productPayload);
    } else {
      addProduct(productPayload);
    }

    setIsModalOpen(false);
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Category filter
      if (selectedCategory !== 'all' && product.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      // Stock status filter
      const stock = Number(product.stock) || 0;
      const threshold = product.lowStockThreshold || 5;
      if (stockFilter === 'out-of-stock' && stock > 0 && product.isAvailable !== false) return false;
      if (stockFilter === 'low-stock' && (stock <= 0 || stock > threshold)) return false;
      if (stockFilter === 'in-stock' && (stock <= 0 || product.isAvailable === false)) return false;

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesCategory = (product.category || '').toLowerCase().includes(q);
        const matchesTags = (product.tags || []).some((t) => t.toLowerCase().includes(q));
        return matchesName || matchesCategory || matchesTags;
      }

      return true;
    });
  }, [products, selectedCategory, stockFilter, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-extrabold text-kathir-black">
            Products Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Create, update, inspect and manage the Kathir Angadi product catalog.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-kathir-green hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Plus size={16} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by name or tags..."
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green focus:border-kathir-green"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Category Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-gray-600">
            <Filter size={14} className="text-gray-400" />
            <span>Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-1.5 px-2.5 bg-stone-50 border border-gray-200 rounded-lg text-xs font-semibold text-kathir-black outline-none focus:ring-1 focus:ring-kathir-green"
            >
              <option value="all">All Categories ({products.length})</option>
              {DEFAULT_CATEGORIES.filter((c) => c.id !== 'combos').map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-gray-600">
            <span>Stock:</span>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="py-1.5 px-2.5 bg-stone-50 border border-gray-200 rounded-lg text-xs font-semibold text-kathir-black outline-none focus:ring-1 focus:ring-kathir-green"
            >
              <option value="all">All Inventory</option>
              <option value="in-stock">In Stock Only</option>
              <option value="low-stock">Low Stock (≤ 5)</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50/80 border-b border-gray-100 text-gray-500 uppercase tracking-wider font-semibold">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Weights & Prices</th>
                <th className="py-3.5 px-4">Stock Status</th>
                <th className="py-3.5 px-4">Customer Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    No products matching your search or filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const stockNum = Number(product.stock) || 0;
                  const isLow = stockNum > 0 && stockNum <= (product.lowStockThreshold || 5);
                  const isOut = stockNum <= 0 || product.isAvailable === false;

                  return (
                    <tr key={product.id} className="hover:bg-stone-50/50 transition-colors">
                      {/* Product Image and Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-xl bg-stone-50 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon size={20} className="text-gray-300" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-kathir-black text-sm">
                              {product.name}
                            </div>
                            <div className="text-[11px] text-gray-400 font-mono">
                              ID: {product.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="capitalize px-2.5 py-1 rounded-md bg-stone-100 text-stone-700 font-semibold text-[11px]">
                          {product.category}
                        </span>
                      </td>

                      {/* Weights & Prices */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {(product.weights || []).map((w, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-emerald-50 text-kathir-green border border-emerald-100 font-bold text-[11px]"
                            >
                              {w.weight}: ₹{w.price}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Stock Quantity */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-2">
                          <span className="font-extrabold text-sm text-kathir-black">
                            {stockNum}
                          </span>
                          <span className="text-[11px] text-gray-400">units</span>
                        </div>
                        {isOut ? (
                          <span className="inline-block px-2 py-0.2 bg-red-100 text-red-700 text-[10px] font-bold rounded-full">
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="inline-block px-2 py-0.2 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-full">
                            Low Stock (≤{product.lowStockThreshold || 5})
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.2 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                            In Stock
                          </span>
                        )}
                      </td>

                      {/* Availability status */}
                      <td className="py-3.5 px-4">
                        {product.isAvailable !== false && stockNum > 0 ? (
                          <span className="flex items-center space-x-1 text-emerald-700 font-bold text-xs">
                            <Check size={14} />
                            <span>Live on Store</span>
                          </span>
                        ) : (
                          <span className="flex items-center space-x-1 text-red-600 font-bold text-xs">
                            <X size={14} />
                            <span>Hidden / Disabled</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(product)}
                            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-kathir-green hover:bg-kathir-green hover:text-white font-bold text-xs border border-emerald-200 transition-all cursor-pointer shadow-2xs"
                            title="Edit all product information"
                          >
                            <Edit size={13} />
                            <span>Edit Item</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmProduct(product)}
                            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-bold text-xs border border-red-200 transition-all cursor-pointer shadow-2xs"
                            title="Totally remove this item from the store"
                          >
                            <Trash2 size={13} />
                            <span>Totally Remove</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-xl font-extrabold text-kathir-black">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-6 space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center space-x-2">
                  <AlertTriangle size={16} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., California Almonds"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
                />
              </div>

              {/* Category & Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
                  >
                    {DEFAULT_CATEGORIES.filter((c) => c.id !== 'combos').map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.icon})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Store Availability
                  </label>
                  <select
                    value={formData.isAvailable ? 'yes' : 'no'}
                    onChange={(e) =>
                      setFormData({ ...formData, isAvailable: e.target.value === 'yes' })
                    }
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
                  >
                    <option value="yes">In Stock / Available for Sale</option>
                    <option value="no">Out of Stock / Disabled</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Fresh quality and packaging description..."
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
                />
              </div>

              {/* Image Upload and Preview */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Product Image Photo
                </label>
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 rounded-2xl bg-stone-100 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon size={24} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="cursor-pointer inline-flex items-center space-x-2 px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold transition-colors">
                      <Upload size={14} />
                      <span>Upload Photo from Computer</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="Or enter image URL..."
                      value={formData.image.startsWith('data:') ? '' : formData.image}
                      onChange={(e) => {
                        setFormData({ ...formData, image: e.target.value });
                        setImagePreview(e.target.value);
                      }}
                      className="w-full px-3 py-1.5 bg-stone-50 border border-gray-200 rounded-lg text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Weights and Prices */}
              <div className="p-4 bg-stone-50 rounded-2xl border border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Available Weights & Prices (INR)
                  </span>
                  <button
                    type="button"
                    onClick={handleAddWeightRow}
                    className="text-xs font-bold text-kathir-green hover:underline flex items-center space-x-1"
                  >
                    <Plus size={14} />
                    <span>Add Weight Option</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {formData.weights.map((row, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <input
                        type="text"
                        placeholder="e.g., 100g, 200g, 250g, 1kg"
                        value={row.weight}
                        onChange={(e) => handleWeightChange(idx, 'weight', e.target.value)}
                        className="w-1/2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs outline-none font-semibold"
                      />
                      <div className="relative w-1/2">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-gray-400 text-xs">
                          ₹
                        </span>
                        <input
                          type="number"
                          placeholder="Price"
                          value={row.price}
                          onChange={(e) => handleWeightChange(idx, 'price', e.target.value)}
                          className="w-full pl-6 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-xs outline-none font-bold text-kathir-green"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveWeightRow(idx)}
                        className="p-2 text-gray-400 hover:text-red-500 rounded-lg"
                        title="Remove weight"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stock and Threshold */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Stock Quantity (Units)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Low Stock Alert Threshold
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.lowStockThreshold}
                    onChange={(e) =>
                      setFormData({ ...formData, lowStockThreshold: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Product Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.tagsString}
                  onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                  placeholder="e.g., 100% Pure, Handpicked, Nutrient-Rich"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                {editingProduct ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteConfirmProduct(editingProduct);
                      setIsModalOpen(false);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Trash2 size={14} />
                    <span>Totally Remove This Item</span>
                  </button>
                ) : <div />}

                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-kathir-green hover:bg-emerald-800 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
                  >
                    {editingProduct ? 'Save All Changes' : 'Create Product'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirmProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xs">
              <Trash2 size={30} />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900">
              Permanently & Totally Remove?
            </h3>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
              Are you sure you want to completely erase <strong className="text-red-700 font-bold">"{deleteConfirmProduct.name}"</strong>?
            </p>
            <div className="p-3 my-4 bg-red-50 rounded-2xl border border-red-200 text-[11px] text-red-800 text-left space-y-1">
              <div>• Will be permanently removed from Home, Shop, and Categories.</div>
              <div>• Will be removed from customer cart and wishlist.</div>
              <div>• Cannot be undone.</div>
            </div>
            <div className="flex items-center justify-center space-x-3 mt-4">
              <button
                type="button"
                onClick={() => setDeleteConfirmProduct(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer"
              >
                No, Keep Product
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deleteConfirmProduct.id);
                  setDeleteConfirmProduct(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
              >
                Yes, Totally Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;

