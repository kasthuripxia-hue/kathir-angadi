import React, { useState, useMemo } from 'react';
import { Menu, Search, ShoppingCart, Heart, X, ChevronRight, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import logoImg from '../../assets/logo.jpeg';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useStore } from '../../context/StoreContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import ProductImagePlaceholder from '../products/ProductImagePlaceholder';

const Header = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { totalItems } = useCart();
  const { totalWishlistItems } = useWishlist();
  const { fullCatalog } = useStore();
  const { isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return fullCatalog.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery, fullCatalog]);

  const handleSearchResultClick = (product) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    navigate(`/product/${product.id}`);
  };

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter') {
      setIsSearchOpen(false);
      setSearchQuery('');
      navigate(`/shop`);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Mobile Header */}
          <div className="flex justify-between items-center h-16 md:hidden">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-kathir-black hover:text-kathir-green transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu size={24} />
            </button>

            <Link to="/" className="flex-shrink-0 flex items-center justify-center py-1">
              <img 
                className="h-12 sm:h-13 w-auto object-contain transition-transform duration-200 hover:scale-105" 
                src={logoImg} 
                alt="Kathir Angadi Logo" 
              />
            </Link>

            <div className="flex items-center space-x-3">
              <button 
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2 text-kathir-black hover:text-kathir-green transition-colors"
                aria-label="Search products"
              >
                <Search size={22} />
              </button>
              <Link to="/cart" className="p-2 text-kathir-black hover:text-kathir-green transition-colors relative" aria-label="Cart">
                <ShoppingCart size={22} />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-5 h-5 px-1 text-xs font-bold leading-none text-white bg-kathir-green rounded-full shadow-2xs">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Desktop Header */}
          <div className="hidden md:flex justify-between items-center h-20">
            <Link to="/" className="flex-shrink-0 flex items-center py-1">
              <img 
                className="h-16 lg:h-17 w-auto object-contain transition-transform duration-200 hover:scale-105" 
                src={logoImg} 
                alt="Kathir Angadi Logo" 
              />
            </Link>

            <nav className="hidden lg:flex space-x-8">
              <Link to="/" className="text-base font-medium text-kathir-black hover:text-kathir-green transition-colors">Home</Link>
              <Link to="/shop" className="text-base font-medium text-kathir-black hover:text-kathir-green transition-colors">Shop</Link>
              <Link to="/category/seeds" className="text-base font-medium text-kathir-black hover:text-kathir-green transition-colors">Seeds</Link>
              <Link to="/combos" className="text-base font-medium text-kathir-black hover:text-kathir-green transition-colors">Combos</Link>
              <Link to="/categories" className="text-base font-medium text-kathir-black hover:text-kathir-green transition-colors">Categories</Link>
              <Link to="/about" className="text-base font-medium text-kathir-black hover:text-kathir-green transition-colors">About</Link>
              <Link to="/contact" className="text-base font-medium text-kathir-black hover:text-kathir-green transition-colors">Contact</Link>
            </nav>

            <div className="flex items-center space-x-6">
              <button 
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="text-kathir-black hover:text-kathir-green transition-colors cursor-pointer"
                aria-label="Search"
              >
                <Search size={24} />
              </button>
              <Link to="/wishlist" className="text-kathir-black hover:text-kathir-green transition-colors relative" aria-label="Wishlist">
                <Heart size={24} />
                {totalWishlistItems > 0 && (
                  <span className="absolute -top-1 -right-2 inline-flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-bold leading-none text-white bg-red-500 rounded-full">
                    {totalWishlistItems}
                  </span>
                )}
              </Link>
              <Link to="/cart" className="text-kathir-black hover:text-kathir-green transition-colors relative" aria-label="Cart">
                <ShoppingCart size={24} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-2 inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-bold leading-none text-white bg-kathir-green rounded-full shadow-2xs">
                    {totalItems}
                  </span>
                )}
              </Link>
              <Link
                to={isAuthenticated ? "/admin/dashboard" : "/admin/login"}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-emerald-50 text-kathir-black hover:text-kathir-green text-xs font-semibold transition-colors"
                title="Admin Console"
              >
                <ShieldCheck size={16} className="text-kathir-green" />
                <span>{isAuthenticated ? "Admin" : "Login"}</span>
              </Link>
            </div>
          </div>
          
          {/* Search Bar (Expandable) with Live Instant Results */}
          {isSearchOpen && (
            <div className="py-3 px-2 border-t border-gray-100 animate-in fade-in slide-in-from-top-2 relative">
              <div className="relative rounded-md shadow-sm max-w-2xl mx-auto">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchSubmit}
                  autoFocus
                  className="focus:ring-kathir-green focus:border-kathir-green block w-full pl-10 pr-10 sm:text-sm border-gray-300 rounded-full py-2.5 border bg-gray-50 outline-none"
                  placeholder="Search for almond, cashew, seeds, dates..."
                />
                <button 
                  onClick={() => {
                    setIsSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  aria-label="Close search"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Instant Search Results Dropdown */}
              {searchQuery.trim() && (
                <div className="max-w-2xl mx-auto mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    <div className="divide-y divide-gray-50">
                      {searchResults.map((product) => {
                        const startingPrice =
                          product.weights && product.weights.length > 0
                            ? product.weights[0].price
                            : 0;
                        const startingWeight =
                          product.weights && product.weights.length > 0
                            ? product.weights[0].weight
                            : '';
                        return (
                          <div
                            key={product.id}
                            onClick={() => handleSearchResultClick(product)}
                            className="p-3 hover:bg-gray-50 flex items-center justify-between cursor-pointer transition-colors"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-stone-50 flex-shrink-0 border border-gray-100">
                                <ProductImagePlaceholder
                                  src={product.image}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-kathir-black">
                                  {product.name}
                                </h4>
                                <div className="flex items-center space-x-2 mt-0.5">
                                  <span className="text-xs text-kathir-green font-bold">
                                    ₹{startingPrice}
                                  </span>
                                  <span className="text-[11px] text-gray-400">/{startingWeight}</span>
                                  <span className="text-[11px] px-2 py-0.2 bg-gray-100 text-gray-600 rounded-full capitalize">
                                    {product.category.replace('-', ' ')}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <ChevronRight size={16} className="text-gray-400" />
                          </div>
                        );
                      })}
                      <div className="p-2.5 text-center bg-gray-50">
                        <Link
                          to="/shop"
                          onClick={() => setIsSearchOpen(false)}
                          className="text-xs font-semibold text-kathir-green hover:underline"
                        >
                          View all matching products in Shop &rarr;
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 text-center text-sm text-gray-500">
                      No matching products found for "{searchQuery}".
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>
      
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
    </>
  );
};

export default Header;
