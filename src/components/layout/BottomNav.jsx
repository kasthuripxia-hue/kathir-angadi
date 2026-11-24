import React from 'react';
import { Home, ShoppingBag, Heart, ShoppingCart } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const BottomNav = () => {
  const location = useLocation();
  const { totalItems } = useCart();
  const { totalWishlistItems } = useWishlist();

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Shop', path: '/shop', icon: ShoppingBag },
    { name: 'Wishlist', path: '/wishlist', icon: Heart },
    { name: 'Cart', path: '/cart', icon: ShoppingCart },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 pb-safe">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.name} 
              to={item.path}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                isActive ? 'text-kathir-green' : 'text-gray-500 hover:text-kathir-green transition-colors'
              }`}
            >
              <div className="relative">
                <Icon size={22} className={isActive ? 'fill-current opacity-20' : ''} />
                {item.name === 'Cart' && totalItems > 0 && (
                  <span className="absolute -top-1 -right-2 inline-flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-bold leading-none text-white bg-kathir-green rounded-full shadow-2xs">
                    {totalItems}
                  </span>
                )}
                {item.name === 'Wishlist' && totalWishlistItems > 0 && (
                  <span className="absolute -top-1 -right-2 inline-flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-bold leading-none text-white bg-red-500 rounded-full shadow-2xs">
                    {totalWishlistItems}
                  </span>
                )}
              </div>
              <span className={`text-[10px] ${isActive ? 'font-medium' : 'font-normal'}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNav;
