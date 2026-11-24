import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Plus,
  Minus,
  Check,
  ChevronRight,
  Eye,
  X,
} from 'lucide-react';
import { COMBOS_PRODUCTS } from '../data/productsData';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const ComboCard = ({ combo, onPreview }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedWeight = combo.weights[0].weight;
  const unitPrice = combo.price;
  const wishlisted = isInWishlist(combo.id);

  const handleQuantityChange = (delta) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  const handleAddToCart = () => {
    addToCart(combo, selectedWeight, unitPrice, quantity);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  return (
    <div className="bg-white rounded-3xl shadow-xs border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
      {/* Poster Image Container - 2:3 vertical aspect ratio matching reference */}
      <div className="relative aspect-[2/3] bg-amber-50/40 overflow-hidden cursor-pointer" onClick={() => onPreview(combo)}>
        <img
          src={combo.image}
          alt={combo.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          <span className="px-3 py-1 bg-amber-400 text-kathir-black font-extrabold text-xs uppercase tracking-wider rounded-full shadow-md">
            {combo.badge || 'Special Offer'}
          </span>
        </div>

        {/* Wishlist & Zoom Button */}
        <div className="absolute top-3 right-3 flex items-center space-x-2">
          <button
            type="button"
            aria-label="View poster full size"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(combo);
            }}
            className="p-2.5 bg-white/90 backdrop-blur-xs rounded-full shadow-md hover:bg-white text-gray-700 hover:text-kathir-green hover:scale-110 transition-transform cursor-pointer"
            title="View full poster"
          >
            <Eye size={18} />
          </button>
          <button
            type="button"
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(combo);
            }}
            className="p-2.5 bg-white/90 backdrop-blur-xs rounded-full shadow-md hover:bg-white hover:scale-110 transition-transform cursor-pointer"
          >
            <Heart
              size={18}
              className={`transition-colors ${
                wishlisted
                  ? 'text-red-500 fill-red-500'
                  : 'text-gray-400 hover:text-red-500'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Card Content & Action Area */}
      <div className="p-5 flex flex-col flex-grow justify-between bg-white border-t border-gray-50">
        <div>
          {/* Combo Items Badge */}
          <div className="flex items-center space-x-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-kathir-green font-bold text-xs">
              {combo.weights[0].weight}
            </span>
            <span className="text-xs text-gray-400 font-medium">• Fresh Pack</span>
          </div>

          {/* Combo Title */}
          <h3 className="font-bold text-kathir-black text-lg sm:text-xl mb-1 line-clamp-1 group-hover:text-kathir-green transition-colors">
            {combo.name}
          </h3>

          {/* Subtitle / Tagline */}
          <p className="text-xs text-gray-500 mb-3 line-clamp-1">
            {combo.tagline}
          </p>

          {/* Included Items Pills */}
          {combo.items && (
            <div className="flex flex-wrap gap-1 mb-4">
              {combo.items.map((item, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          {/* Pricing Row */}
          <div className="flex items-baseline justify-between pt-3 pb-3 border-t border-gray-100 mb-4">
            <div>
              <span className="text-[11px] text-gray-400 uppercase tracking-wider block font-semibold">
                Special Offer Price
              </span>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-kathir-green">
                  ₹{unitPrice}
                </span>
                {combo.originalPrice && (
                  <span className="text-sm sm:text-base text-gray-400 line-through">
                    ₹{combo.originalPrice}
                  </span>
                )}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center space-x-1.5 bg-gray-100 rounded-xl p-1 border border-gray-200">
              <button
                type="button"
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-gray-600 hover:text-kathir-black disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-colors cursor-pointer"
              >
                <Minus size={14} />
              </button>
              <span className="w-6 text-center text-xs font-bold text-kathir-black select-none">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => handleQuantityChange(1)}
                aria-label="Increase quantity"
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-gray-600 hover:text-kathir-black shadow-2xs transition-colors cursor-pointer"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className={`w-full py-3 px-4 rounded-xl flex items-center justify-center space-x-2 font-bold text-sm transition-all duration-300 shadow-sm cursor-pointer ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-kathir-green hover:bg-green-900 text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check size={18} />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={18} />
                  <span>Add to Cart • ₹{unitPrice * quantity}</span>
                </>
              )}
            </button>

            <a
              href={`https://wa.me/919965141173?text=${encodeURIComponent(
                `Hello Kathir Angadi, I would like to order this Combo Offer:\n\n• ${combo.name} (${selectedWeight}) x ${quantity} = ₹${
                  unitPrice * quantity
                }\n\nPlease confirm availability!`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium text-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer block text-center"
            >
              <span>💬 Order via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const Combos = () => {
  const [activePreview, setActivePreview] = useState(null);

  return (
    <div className="min-h-screen bg-stone-50/60 pt-4 pb-24 md:pb-16">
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
          <span className="text-kathir-black font-semibold">Special Combos</span>
        </nav>


        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-kathir-black">
              All 6 Curated Combo Packs
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Select your favorite combo pack and save on every purchase
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-100 text-kathir-green font-bold text-xs rounded-full">
            6 Combos Available
          </span>
        </div>

        {/* 6 Combos Grid - 3 Columns on desktop for poster-style impact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {COMBOS_PRODUCTS.map((combo) => (
            <ComboCard
              key={combo.id}
              combo={combo}
              onPreview={(c) => setActivePreview(c)}
            />
          ))}
        </div>

        {/* Poster Fullscreen Lightbox / Modal */}
        {activePreview && (
          <div
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActivePreview(null)}
          >
            <div
              className="relative max-w-lg w-full max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white">
                <div>
                  <h3 className="font-bold text-kathir-black text-base">{activePreview.name}</h3>
                  <p className="text-xs text-kathir-green font-semibold">Offer Price: ₹{activePreview.price}</p>
                </div>
                <button
                  onClick={() => setActivePreview(null)}
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="overflow-auto p-2 bg-stone-50 flex items-center justify-center">
                <img
                  src={activePreview.image}
                  alt={activePreview.name}
                  className="max-h-[75vh] w-auto object-contain rounded-2xl shadow-md"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Combos;
