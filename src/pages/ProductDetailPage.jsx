import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Plus,
  Minus,
  Check,
  ChevronRight,
  ShieldCheck,
  HeartPulse,
  CheckCircle2,
  Truck,
  ArrowLeft,
} from 'lucide-react';
import ProductImagePlaceholder from '../components/products/ProductImagePlaceholder';
import SeedProductCard from '../components/products/SeedProductCard';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { getProductById, fullCatalog, isLoading } = useStore();
  const product = getProductById(id);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [selectedWeight, setSelectedWeight] = useState(
    product && product.weights && product.weights.length > 0
      ? product.weights[0].weight
      : '100g'
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  React.useEffect(() => {
    if (product?.weights?.length > 0) {
      if (!product.weights.some((w) => w.weight === selectedWeight)) {
        setSelectedWeight(product.weights[0].weight);
      }
    }
  }, [product, selectedWeight]);

  if (isLoading && !product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 border-4 border-kathir-green/30 border-t-kathir-green rounded-full animate-spin mb-4" />
        <p className="text-gray-500 font-medium text-sm">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-kathir-black mb-2">Product Not Found</h1>
        <p className="text-gray-500 max-w-sm mb-6">
          The requested product could not be found in our catalog.
        </p>
        <Link
          to="/shop"
          className="px-6 py-2.5 bg-kathir-green hover:bg-green-900 text-white rounded-xl font-medium transition-colors"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const activeWeightOption =
    product.weights && product.weights.length > 0
      ? product.weights.find((w) => w.weight === selectedWeight) || product.weights[0]
      : { weight: '100g', price: 0 };
  const rawUnitPrice = activeWeightOption.price;

  const hasDiscount = Boolean(product.discountActive && (product.discountPercentage || 0) > 0);
  const unitPrice = hasDiscount
    ? Math.max(1, Math.round(rawUnitPrice * (1 - (product.discountPercentage || 0) / 100)))
    : rawUnitPrice;

  const stockNum = Number(product.stock ?? 25);
  const isOutOfStock = stockNum <= 0 || product.isAvailable === false;
  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedWeight, unitPrice, quantity);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  // Find related products in the same category or other dry fruits
  const relatedProducts = (fullCatalog || []).filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 4);

  const fallbackRelated =
    relatedProducts.length > 0
      ? relatedProducts
      : (fullCatalog || []).filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50 pt-4 pb-24 md:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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
          <Link
            to={product.category === 'combos' ? '/combos' : `/category/${product.category}`}
            className="hover:text-kathir-green transition-colors capitalize"
          >
            {product.category.replace('-', ' ')}
          </Link>
          <ChevronRight size={14} />
          <span className="text-kathir-black font-semibold">{product.name}</span>
        </nav>

        {/* Back Link */}
        <Link
          to={product.category === 'combos' ? '/combos' : `/category/${product.category}`}
          className="inline-flex items-center space-x-1.5 text-xs sm:text-sm text-gray-600 hover:text-kathir-green mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to {product.category.replace('-', ' ')}</span>
        </Link>

        {/* Main Product Container */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Product Image Area */}
            <div className="relative aspect-square rounded-2xl bg-stone-50 overflow-hidden border border-gray-100">
              <ProductImagePlaceholder
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {/* Wishlist Button */}
              <button
                type="button"
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                onClick={() => toggleWishlist(product)}
                className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-xs rounded-full shadow-sm hover:scale-110 transition-transform cursor-pointer"
              >
                <Heart
                  size={22}
                  className={`transition-colors ${
                    wishlisted
                      ? 'text-red-500 fill-red-500'
                      : 'text-gray-400 hover:text-red-500'
                  }`}
                />
              </button>
            </div>

            {/* Product Purchase Details */}
            <div className="flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-kathir-green text-xs font-semibold uppercase tracking-wider mb-2">
                  100% Pure & Fresh
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-kathir-black mb-3">
                  {product.name}
                </h1>
                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-6">
                  Carefully sourced, sorted and packaged to lock in maximum crunch, aroma, and essential nutrients for your daily health.
                </p>

                {/* Weight Options */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs sm:text-sm font-semibold text-kathir-black">
                      Select Pack Weight:
                    </span>
                    <span className="text-xs text-gray-400">Exact guaranteed weight</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.weights.map((option) => {
                      const isSelected = option.weight === selectedWeight;
                      return (
                        <button
                          key={option.weight}
                          type="button"
                          onClick={() => setSelectedWeight(option.weight)}
                          className={`flex-1 min-w-[70px] py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold text-center transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-kathir-green text-white border-kathir-green shadow-xs'
                              : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-kathir-green/40 hover:bg-gray-100'
                          }`}
                        >
                          <div>{option.weight}</div>
                          <div className={`text-[11px] ${isSelected ? 'text-white/90' : 'text-gray-500'}`}>
                            ₹{option.price}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dynamic Price Display */}
                <div className="bg-stone-50 p-4 rounded-2xl border border-gray-100 mb-6">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-gray-500 block mb-0.5">Price for {selectedWeight}</span>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-3xl sm:text-4xl font-extrabold text-kathir-green">
                          ₹{unitPrice}
                        </span>
                        {hasDiscount && (
                          <span className="text-sm sm:text-base text-gray-400 line-through">
                            ₹{rawUnitPrice}
                          </span>
                        )}
                        {hasDiscount && (
                          <span className="px-2.5 py-0.5 bg-amber-400 text-stone-900 rounded-md font-extrabold text-xs">
                            {product.badge || `Save ${product.discountPercentage}%`}
                          </span>
                        )}
                        <span className="text-xs text-gray-500">/{selectedWeight}</span>
                      </div>
                    </div>

                    {quantity > 1 && !isOutOfStock && (
                      <div className="text-right">
                        <span className="text-xs text-gray-500 block mb-0.5">Total Amount</span>
                        <span className="text-xl sm:text-2xl font-bold text-kathir-black">
                          ₹{unitPrice * quantity}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quantity & Add to Cart */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                  {/* Quantity selector */}
                  <div className="flex items-center justify-between bg-gray-100 rounded-xl p-1.5 border border-gray-200 sm:w-36">
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                      disabled={quantity <= 1 || isOutOfStock}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-white text-gray-600 hover:text-kathir-black disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-colors cursor-pointer"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="text-center font-bold text-kathir-black text-sm select-none">
                      {isOutOfStock ? 0 : quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => prev + 1)}
                      disabled={isOutOfStock}
                      aria-label="Increase quantity"
                      className="w-9 h-9 flex items-center justify-center rounded-lg bg-white text-gray-600 hover:text-kathir-black disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-colors cursor-pointer"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  {/* Add to Cart button */}
                  {isOutOfStock ? (
                    <button
                      type="button"
                      disabled
                      className="flex-1 py-3 px-6 rounded-xl flex items-center justify-center space-x-2 font-bold text-xs uppercase tracking-wider bg-gray-200 text-gray-500 cursor-not-allowed shadow-none"
                    >
                      <span>Out of Stock</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`flex-1 py-3 px-6 rounded-xl flex items-center justify-center space-x-2 font-semibold text-sm transition-all duration-300 shadow-sm cursor-pointer ${
                        justAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-kathir-green hover:bg-green-900 text-white'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check size={20} />
                          <span>Added to Cart!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={20} />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Direct WhatsApp Order */}
                <a
                  href={`https://wa.me/919965141173?text=${encodeURIComponent(
                    `Hello Kathir Angadi, I want to order:\n\n• ${product.name} (${selectedWeight}) x ${quantity} = ₹${
                      unitPrice * quantity
                    }`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium text-xs sm:text-sm flex items-center justify-center space-x-2 transition-colors cursor-pointer block text-center"
                >
                  <span>💬 Order directly via WhatsApp</span>
                </a>
              </div>

              {/* Quality Highlights */}
              <div className="grid grid-cols-2 gap-3 pt-6 mt-6 border-t border-gray-100">
                <div className="flex items-center space-x-2 text-xs text-gray-600">
                  <ShieldCheck size={16} className="text-kathir-green flex-shrink-0" />
                  <span>100% Quality Guaranteed</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-gray-600">
                  <HeartPulse size={16} className="text-kathir-green flex-shrink-0" />
                  <span>Nutrient-Dense Natural Pack</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-gray-600">
                  <CheckCircle2 size={16} className="text-kathir-green flex-shrink-0" />
                  <span>Hygienically Packed</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-gray-600">
                  <Truck size={16} className="text-kathir-green flex-shrink-0" />
                  <span>Doorstep Delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-kathir-black mb-6">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {fallbackRelated.map((rel) => (
              <SeedProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
