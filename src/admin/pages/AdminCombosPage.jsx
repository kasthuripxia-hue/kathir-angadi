import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const AdminCombosPage = () => {
  const { combos, addCombo, updateCombo, deleteCombo } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null);
  const [deleteConfirmCombo, setDeleteConfirmCombo] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    tagline: '',
    weight: '600g (200g each)',
    originalPrice: 1100,
    price: 990,
    badge: 'Save ₹110',
    image: '',
    stock: 20,
    isAvailable: true,
    itemsString: 'Almond (200g), Cashew (200g), Walnut (200g)',
  });

  const [imagePreview, setImagePreview] = useState('');
  const [formError, setFormError] = useState('');

  const handleOpenCreate = () => {
    setEditingCombo(null);
    setFormData({
      name: '',
      tagline: 'Special Curated Health & Energy Pack',
      weight: '600g (200g each)',
      originalPrice: 1200,
      price: 1050,
      badge: 'Save ₹150',
      image: '',
      stock: 25,
      isAvailable: true,
      itemsString: 'Almond (200g), Cashew (200g), Walnut (200g)',
    });
    setImagePreview('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (combo) => {
    setEditingCombo(combo);
    setFormData({
      name: combo.name,
      tagline: combo.tagline || '',
      weight: combo.weights?.[0]?.weight || '500g',
      originalPrice: combo.originalPrice || combo.price,
      price: combo.price,
      badge: combo.badge || 'Special Offer',
      image: combo.image || '',
      stock: combo.stock ?? 20,
      isAvailable: combo.isAvailable !== false,
      itemsString: Array.isArray(combo.items) ? combo.items.join(', ') : '',
    });
    setImagePreview(combo.image || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setFormError('Combo poster image should be less than 2MB.');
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

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Combo name is required.');
      return;
    }
    if (Number(formData.price) <= 0) {
      setFormError('Price must be greater than zero.');
      return;
    }

    const itemsArray = formData.itemsString
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const comboPayload = {
      name: formData.name.trim(),
      tagline: formData.tagline.trim(),
      originalPrice: Number(formData.originalPrice),
      price: Number(formData.price),
      badge: formData.badge.trim() || `Save ₹${Math.max(0, formData.originalPrice - formData.price)}`,
      image: formData.image || imagePreview || '/images/combos/combo-almond-cashew-walnut-200g.jpg',
      stock: Number(formData.stock),
      isAvailable: Boolean(formData.isAvailable),
      weights: [{ weight: formData.weight.trim(), price: Number(formData.price) }],
      items: itemsArray,
    };

    if (editingCombo) {
      updateCombo(editingCombo.id, comboPayload);
    } else {
      addCombo(comboPayload);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-kathir-black">
            Combo Packs Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage high-value combos, poster artwork, promotional discounts, and live customer availability.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-kathir-green hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Plus size={16} />
          <span>Add New Combo Pack</span>
        </button>
      </div>

      {/* Combos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {combos.map((combo) => {
          const savings = Math.max(0, (combo.originalPrice || combo.price) - combo.price);

          return (
            <div
              key={combo.id}
              className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-all group"
            >
              <div>
                {/* Poster Artwork Preview */}
                <div className="relative aspect-[2/3] bg-stone-100 overflow-hidden">
                  <img
                    src={combo.image}
                    alt={combo.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 bg-amber-400 text-stone-900 font-extrabold text-xs uppercase tracking-wider rounded-full shadow-md">
                    {combo.badge || `Save ₹${savings}`}
                  </div>

                  {combo.isAvailable === false && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center">
                      <span className="px-4 py-1.5 bg-red-600 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-lg">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Combo Details */}
                <div className="p-5">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-kathir-green font-bold text-xs">
                      {combo.weights?.[0]?.weight || 'Fresh Pack'}
                    </span>
                    <span className="text-[11px] text-gray-400">
                      Stock: {combo.stock || 0} units
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-kathir-black line-clamp-1">
                    {combo.name}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-1 mt-0.5 mb-3">
                    {combo.tagline}
                  </p>

                  {/* Included Items Pills */}
                  {Array.isArray(combo.items) && combo.items.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {combo.items.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[10px] font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Price Row */}
                  <div className="flex items-baseline justify-between pt-3 border-t border-gray-100">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold block">
                        Offer Price
                      </span>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-2xl font-extrabold text-kathir-green">
                          ₹{combo.price}
                        </span>
                        {combo.originalPrice && combo.originalPrice > combo.price && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{combo.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="text-xs font-bold text-amber-700">
                      Save ₹{savings}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-stone-50 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(combo)}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-kathir-green hover:bg-kathir-green hover:text-white font-bold text-xs border border-emerald-200 transition-all cursor-pointer shadow-2xs"
                >
                  <Edit size={13} />
                  <span>Edit Combo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmCombo(combo)}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-bold text-xs border border-red-200 transition-all cursor-pointer shadow-2xs"
                  title="Totally remove this combo pack"
                >
                  <Trash2 size={13} />
                  <span>Totally Remove</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT COMBO MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-xl font-extrabold text-kathir-black">
                {editingCombo ? 'Edit Combo Pack' : 'Create New Combo Pack'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center space-x-2">
                  <AlertTriangle size={16} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Combo Name */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Combo Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Royal Festive Trio"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-kathir-green"
                />
              </div>

              {/* Tagline */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Tagline / Subtitle
                </label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  placeholder="e.g. Triple Power Energy Combo (Each 200g)"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-kathir-green"
                />
              </div>

              {/* Poster Upload */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Poster Image Artwork
                </label>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-24 rounded-xl bg-stone-100 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon size={22} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="cursor-pointer inline-flex items-center space-x-2 px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold">
                      <Upload size={14} />
                      <span>Upload Poster from Computer</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="Or paste poster URL..."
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

              {/* Pricing & Weight */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Pack Weight
                  </label>
                  <input
                    type="text"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    placeholder="e.g. 600g (200g each)"
                    className="w-full px-3 py-2 bg-stone-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    MRP / Original (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Offer Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-gray-200 rounded-xl text-xs font-bold text-kathir-green"
                  />
                </div>
              </div>

              {/* Badge & Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Offer Badge
                  </label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="e.g. Save ₹110"
                    className="w-full px-3 py-2 bg-stone-50 border border-gray-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              {/* Included Items */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Included Ingredients / Items (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.itemsString}
                  onChange={(e) => setFormData({ ...formData, itemsString: e.target.value })}
                  placeholder="e.g. Almond (200g), Cashew (200g), Walnut (200g)"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-gray-200 rounded-xl text-xs outline-none"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                {editingCombo ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteConfirmCombo(editingCombo);
                      setIsModalOpen(false);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Totally Remove Combo</span>
                  </button>
                ) : <div />}

                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-kathir-green hover:bg-emerald-800 text-white text-xs font-bold shadow-md"
                  >
                    {editingCombo ? 'Save All Changes' : 'Create Combo'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmCombo && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xs">
              <Trash2 size={30} />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900">
              Permanently & Totally Remove Combo?
            </h3>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
              Are you sure you want to completely erase <strong className="text-red-700 font-bold">"{deleteConfirmCombo.name}"</strong>?
            </p>
            <div className="p-3 my-4 bg-red-50 rounded-2xl border border-red-200 text-[11px] text-red-800 text-left space-y-1">
              <div>• Will be permanently removed from customer Combos page.</div>
              <div>• Will be removed from customer cart and wishlist.</div>
              <div>• Cannot be undone.</div>
            </div>
            <div className="flex items-center justify-center space-x-3 mt-4">
              <button
                type="button"
                onClick={() => setDeleteConfirmCombo(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer"
              >
                No, Keep Combo
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCombo(deleteConfirmCombo.id);
                  setDeleteConfirmCombo(null);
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

export default AdminCombosPage;
