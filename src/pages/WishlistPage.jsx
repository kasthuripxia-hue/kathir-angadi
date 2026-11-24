import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowLeft, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import ProductImagePlaceholder from '../components/products/ProductImagePlaceholder';

const WishlistPage = () => {
  const { wishlist, toggleWishlist } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-4">
          <Heart size={36} />
        </div>
        <h1 className="text-2xl font-bold text-kathir-black mb-2">Your Wishlist is Empty</h1>
        <p className="text-gray-500 max-w-sm mb-6">
          Save your favourite healthy seeds and dry fruits here to order anytime.
        </p>
        <Link
          to="/category/seeds"
          className="px-6 py-2.5 bg-kathir-green hover:bg-green-900 text-white rounded-xl font-medium transition-colors"
        >
          Explore Seeds
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-6 pb-24 md:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-3 mb-6">
          <Link
            to="/category/seeds"
            className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-kathir-black">
            My Wishlist ({wishlist.length})
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-2xs overflow-hidden flex flex-col justify-between"
            >
              <Link to={`/product/${item.id}`} className="block aspect-square bg-stone-50 relative">
                <ProductImagePlaceholder src={item.image} alt={item.name} />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleWishlist(item);
                  }}
                  className="absolute top-3 right-3 p-2 bg-white/90 rounded-full shadow-xs text-red-500 hover:scale-110 transition-transform cursor-pointer"
                  title="Remove from wishlist"
                >
                  <Trash2 size={16} />
                </button>
              </Link>
              <div className="p-4">
                <Link to={`/product/${item.id}`}>
                  <h3 className="font-semibold text-kathir-black text-sm mb-2 hover:text-kathir-green transition-colors">
                    {item.name}
                  </h3>
                </Link>
                {item.weights && item.weights.length > 0 && (
                  <p className="text-xs text-gray-500 mb-3">
                    Starts from ₹{item.weights[0].price} / {item.weights[0].weight}
                  </p>
                )}
                <Link
                  to={`/product/${item.id}`}
                  className="block text-center w-full py-2 bg-kathir-green hover:bg-green-900 text-white rounded-lg text-xs font-medium transition-colors"
                >
                  View Details & Buy
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WishlistPage;
