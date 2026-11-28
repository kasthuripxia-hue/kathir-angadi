import React from 'react';
import { X, Home, ShoppingBag, Package, List, Info, Phone, Heart, ShoppingCart, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { isAuthenticated } = useAdminAuth();
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <div 
        className={`fixed inset-y-0 left-0 w-64 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <span className="text-xl font-bold text-kathir-gold">Menu</span>
          <button 
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-kathir-black transition-colors rounded-full hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-70px)] pb-20">
          <Link 
            to="/" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <Home size={20} />
            <span className="font-medium">Home</span>
          </Link>
          <Link 
            to="/shop" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <ShoppingBag size={20} />
            <span className="font-medium">Shop</span>
          </Link>
          <Link 
            to="/category/seeds" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <span className="text-xl">🌱</span>
            <span className="font-medium">Seeds</span>
          </Link>
          <Link 
            to="/combos" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <Package size={20} />
            <span className="font-medium">Combos</span>
          </Link>
          <Link 
            to="/categories" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <List size={20} />
            <span className="font-medium">Categories</span>
          </Link>
          <div className="border-t my-2 pt-2"></div>
          <Link 
            to="/wishlist" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <Heart size={20} />
            <span className="font-medium">Wishlist</span>
          </Link>
          <Link 
            to="/cart" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <ShoppingCart size={20} />
            <span className="font-medium">Cart</span>
          </Link>
          <div className="border-t my-2 pt-2"></div>
          <Link 
            to="/about" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <Info size={20} />
            <span className="font-medium">About</span>
          </Link>
          <Link 
            to="/contact" 
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 text-kathir-black hover:text-kathir-green transition-colors"
            onClick={onClose}
          >
            <Phone size={20} />
            <span className="font-medium">Contact</span>
          </Link>

          <div className="border-t my-2 pt-2"></div>
          <Link 
            to={isAuthenticated ? "/admin/dashboard" : "/admin/login"} 
            className="flex items-center space-x-3 p-3 rounded-lg bg-emerald-50 text-kathir-green hover:bg-emerald-100 transition-colors font-semibold"
            onClick={onClose}
          >
            <ShieldCheck size={20} className="text-kathir-green" />
            <span>{isAuthenticated ? "Admin Dashboard" : "Admin Login"}</span>
          </Link>
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
