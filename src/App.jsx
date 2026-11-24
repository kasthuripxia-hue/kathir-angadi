import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import WhatsAppButton from './components/common/WhatsAppButton';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Combos from './pages/Combos';
import CategoryPage from './pages/CategoryPage';

import SeedsPage from './pages/SeedsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import WishlistPage from './pages/WishlistPage';
import ProductDetailPage from './pages/ProductDetailPage';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

function App() {
  return (
    <CartProvider>
      <WishlistProvider>
        <Router>
          <div className="flex flex-col min-h-screen bg-gray-50">
            <Header />
            
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/combos" element={<Combos />} />
                <Route path="/categories" element={<CategoryPage />} />
                <Route path="/category/seeds" element={<SeedsPage />} />
                <Route path="/category/combos" element={<Combos />} />
                <Route path="/category/:id" element={<CategoryPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-confirmation" element={<OrderSuccessPage />} />
                <Route path="/order-success" element={<OrderSuccessPage />} />
                
                {/* Information pages */}
                <Route path="/about" element={<div className="p-8 text-center"><h1 className="text-2xl font-bold">About Us</h1><p className="mt-2 text-gray-600">Kathir Angadi delivers pure, unadulterated dry fruits, seeds, and nuts directly to your home.</p></div>} />
                <Route path="/contact" element={<div className="p-8 text-center"><h1 className="text-2xl font-bold">Contact Us</h1><p className="mt-2 text-gray-600">Call or WhatsApp us at +91 99651 41173 for queries and direct orders.</p></div>} />
              </Routes>
            </main>
            
            <BottomNav />
            <WhatsAppButton />
          </div>
        </Router>
      </WishlistProvider>
    </CartProvider>
  );
}

export default App;
