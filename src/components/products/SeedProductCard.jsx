import React, { useState } from 'react';
import { ShoppingCart, Heart, Plus, Minus, Check, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductImagePlaceholder from './ProductImagePlaceholder';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

/**
 * SeedProductCard Component
 * Displays product name, image, selectable weights,
 * dynamically updated exact price, quantity selector, wishlist, and Add to Cart.
 * Integrates stock management and discount calculations from StoreContext.
 */
const SeedProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Default to the first available weight option (typically 100g)
  const [selectedWeight, setSelectedWeight] = useState(
    product.weights && product.weights.length > 0 ? product.weights[0].weight : '100g'
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const activeWeightOption =
    product.weights && product.weights.length > 0
      ? product.weights.find((w) => w.weight === selectedWeight) || product.weights[0]
      : { weight: '100g', price: 0 };

  const rawUnitPrice = activeWeightOption.price;

  // Real-time discount calculation
  const hasDiscount = Boolean(product.discountActive && (product.discountPercentage || 0) > 0);
  const unitPrice = hasDiscount
    ? Math.max(1, Math.round(rawUnitPrice * (1 - (product.discountPercentage || 0) / 100)))
    : rawUnitPrice;

  // Real-time stock status check
  const stockNum = Number(product.stock ?? 25);
  const isOutOfStock = stockNum <= 0 || product.isAvailable === false;
  const wishlisted = isInWishlist(product.id);

  const handleWeightChange = (weight) => {
    setSelectedWeight(weight);
  };

  const handleQuantityChange = (delta) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedWeight, unitPrice, quantity);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
      {/* Product Image Area */}
      <div className="relative aspect-square bg-stone-50 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <ProductImagePlaceholder
            src={product.image}
            alt={product.name}
            className={`transition-transform duration-500 group-hover:scale-105 ${
              isOutOfStock ? 'opacity-60 grayscale-[30%]' : ''
            }`}
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none">
          {isOutOfStock ? (
            <span className="px-2.5 py-1 bg-red-600 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-lg shadow-sm">
              Out of Stock
            </span>
          ) : hasDiscount ? (
            <span className="px-2.5 py-1 bg-amber-400 text-stone-900 font-extrabold text-[10px] uppercase tracking-wider rounded-lg shadow-sm">
              {product.badge || `Save ${product.discountPercentage}%`}
            </span>
          ) : null}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => toggleWishlist(product)}
          className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-xs rounded-full shadow-sm hover:scale-110 transition-transform cursor-pointer"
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

      {/* Product Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-grow justify-between">
        <div>
          {/* Product Name */}
          <Link to={`/product/${product.id}`}>
            <h3 className="font-semibold text-kathir-black text-base sm:text-lg mb-2 line-clamp-1 hover:text-kathir-green transition-colors">
              {product.name}
            </h3>
          </Link>

          {/* Selectable Weight Options */}
          {product.weights && product.weights.length > 0 && (
            <div className="mb-4">
              <span className="block text-xs font-medium text-gray-500 mb-1.5">
                Select Weight:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {product.weights.map((option) => {
                  const isSelected = option.weight === selectedWeight;
                  return (
                    <button
                      key={option.weight}
                      type="button"
                      onClick={() => handleWeightChange(option.weight)}
                      className={`flex-1 min-w-[50px] py-1.5 px-2 rounded-lg text-xs font-medium text-center transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-kathir-green text-white border-kathir-green shadow-xs'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-kathir-green/40 hover:bg-gray-100'
                      }`}
                    >
                      {option.weight}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div>
          {/* Price & Quantity Controls */}
          <div className="flex items-center justify-between py-2 border-t border-gray-100 mb-3">
            <div>
              <div className="flex items-baseline space-x-1.5">
                <span className="text-xl sm:text-2xl font-bold text-kathir-green">
                  ₹{unitPrice}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-gray-400 line-through">
                    ₹{rawUnitPrice}
                  </span>
                )}
                <span className="text-xs text-gray-500">/{selectedWeight}</span>
              </div>
              {quantity > 1 && !isOutOfStock && (
                <div className="text-[11px] text-gray-400">
                  Total: ₹{unitPrice * quantity}
                </div>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center space-x-1.5 bg-gray-100 rounded-lg p-1 border border-gray-200">
              <button
                type="button"
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1 || isOutOfStock}
                aria-label="Decrease quantity"
                className="w-7 h-7 flex items-center justify-center rounded-md bg-white text-gray-600 hover:text-kathir-black disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-colors cursor-pointer"
              >
                <Minus size={14} />
              </button>
              <span className="w-6 text-center text-xs font-semibold text-kathir-black select-none">
                {isOutOfStock ? 0 : quantity}
              </span>
              <button
                type="button"
                onClick={() => handleQuantityChange(1)}
                disabled={isOutOfStock}
                aria-label="Increase quantity"
                className="w-7 h-7 flex items-center justify-center rounded-md bg-white text-gray-600 hover:text-kathir-black disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-colors cursor-pointer"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="w-full py-2.5 px-4 rounded-xl flex items-center justify-center space-x-2 font-bold text-xs uppercase tracking-wider bg-gray-200 text-gray-500 cursor-not-allowed shadow-none"
            >
              <XCircle size={16} />
              <span>Out of Stock</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className={`w-full py-2.5 px-4 rounded-xl flex items-center justify-center space-x-2 font-medium text-sm transition-all duration-300 shadow-xs cursor-pointer ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-kathir-green hover:bg-green-900 text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check size={18} />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={18} />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SeedProductCard;
