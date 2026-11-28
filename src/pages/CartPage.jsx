import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowLeft, ArrowRight, ShoppingBag, AlertTriangle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import ProductImagePlaceholder from '../components/products/ProductImagePlaceholder';

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, clearCart, totalItems, totalAmount } =
    useCart();
  const { getProductById } = useStore();

  // Check if any cart item is out of stock in StoreContext
  const unavailableCartItems = cart.filter((item) => {
    const storeItem = getProductById(item.productId);
    if (!storeItem) return false;
    const stock = Number(storeItem.stock ?? 25);
    return stock <= 0 || storeItem.isAvailable === false;
  });

  const hasUnavailableItems = unavailableCartItems.length > 0;

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-emerald-50 text-kathir-green rounded-full flex items-center justify-center mb-4">
          <ShoppingBag size={36} />
        </div>
        <h1 className="text-2xl font-bold text-kathir-black mb-2">Your Cart is Empty</h1>
        <p className="text-gray-500 max-w-sm mb-6">
          Looks like you haven't added any products to your cart yet. Explore our fresh seeds and dry fruits!
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/category/seeds"
            className="px-6 py-2.5 bg-kathir-green hover:bg-green-900 text-white rounded-xl font-medium transition-colors"
          >
            Explore Seeds
          </Link>
          <Link
            to="/shop"
            className="px-6 py-2.5 bg-white border border-gray-300 text-kathir-black hover:bg-gray-50 rounded-xl font-medium transition-colors"
          >
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-6 pb-24 md:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Link
              to="/category/seeds"
              className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
              aria-label="Back to shopping"
            >
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-kathir-black">
              Shopping Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
            </h1>
          </div>

          <button
            onClick={clearCart}
            className="text-xs sm:text-sm text-red-500 hover:text-red-700 font-medium cursor-pointer"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            {hasUnavailableItems && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-2 text-xs text-red-800">
                <AlertTriangle size={16} className="text-red-600 shrink-0" />
                <span>
                  Some items in your cart are currently out of stock. Please remove them before proceeding to checkout.
                </span>
              </div>
            )}
            {cart.map((item) => {
              const storeItem = getProductById(item.productId);
              const isItemUnavailable =
                storeItem && (Number(storeItem.stock ?? 25) <= 0 || storeItem.isAvailable === false);

              return (
                <div
                  key={item.cartItemId}
                  className={`bg-white p-4 sm:p-5 rounded-2xl border shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isItemUnavailable ? 'border-red-300 bg-red-50/20' : 'border-gray-100'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-stone-50 border border-gray-100 flex-shrink-0 relative">
                      <ProductImagePlaceholder
                        src={item.image}
                        alt={item.name}
                        className={`w-full h-full object-cover ${isItemUnavailable ? 'opacity-50' : ''}`}
                      />
                      {isItemUnavailable && (
                        <span className="absolute inset-x-0 bottom-0 py-0.5 bg-red-600 text-white text-[9px] font-extrabold text-center uppercase">
                          Out of Stock
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-kathir-black text-base sm:text-lg">
                        {item.name}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-kathir-green text-xs font-semibold">
                          Weight: {item.weight}
                        </span>
                        <span className="text-sm text-gray-500">
                          ₹{item.price} each
                        </span>
                      </div>
                      {isItemUnavailable && (
                        <div className="text-xs text-red-600 font-bold mt-1">
                          ⚠️ Currently unavailable - remove to checkout
                        </div>
                      )}
                    </div>
                  </div>

                <div className="flex items-center justify-between sm:justify-end sm:space-x-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                  {/* Quantity selector */}
                  <div className="flex items-center space-x-2 bg-gray-50 rounded-lg p-1 border border-gray-200">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      className="w-7 h-7 flex items-center justify-center rounded-md bg-white text-gray-600 hover:text-kathir-black shadow-2xs transition-colors cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-xs font-semibold text-kathir-black">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center rounded-md bg-white text-gray-600 hover:text-kathir-black shadow-2xs transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  {/* Total price for this line item */}
                  <div className="text-right min-w-[70px]">
                    <div className="text-base sm:text-lg font-bold text-kathir-green">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={() => removeFromCart(item.cartItemId)}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    aria-label={`Remove ${item.name} from cart`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-2xs sticky top-24">
              <h2 className="text-lg font-bold text-kathir-black mb-4">Order Summary</h2>

              <div className="space-y-3 text-sm border-b border-gray-100 pb-4 mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="font-semibold text-kathir-black">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-kathir-green font-medium">Free Delivery</span>
                </div>
              </div>

              <div className="flex justify-between text-base font-bold text-kathir-black mb-6">
                <span>Total Amount</span>
                <span className="text-xl text-kathir-green">₹{totalAmount}</span>
              </div>

              {hasUnavailableItems ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-3.5 bg-gray-200 text-gray-500 rounded-xl font-bold flex items-center justify-center space-x-2 cursor-not-allowed shadow-none"
                >
                  <AlertTriangle size={18} />
                  <span>Remove Out-of-Stock Items</span>
                </button>
              ) : (
                <Link
                  to="/checkout"
                  className="w-full py-3.5 bg-kathir-green hover:bg-green-900 text-white rounded-xl font-bold flex items-center justify-center space-x-2 shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={18} />
                </Link>
              )}

              <a
                href={`https://wa.me/919965141173?text=${encodeURIComponent(
                  `Hello Kathir Angadi, I would like to place an order:\n\n${cart
                    .map(
                      (item) =>
                        `• ${item.name} (${item.weight}) x ${item.quantity} = ₹${
                          item.price * item.quantity
                        }`
                    )
                    .join('\n')}\n\nTotal: ₹${totalAmount}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full mt-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-kathir-green border border-emerald-200 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <span>💬 Quick Order via WhatsApp</span>
              </a>

              <Link
                to="/shop"
                className="w-full mt-2 py-2 text-gray-500 hover:text-gray-700 font-medium text-xs flex items-center justify-center transition-colors block text-center"
              >
                &larr; Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
