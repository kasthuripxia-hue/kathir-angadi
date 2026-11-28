import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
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

import { StoreProvider } from './context/StoreContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

// Admin Components
import AdminProtectedRoute from './admin/AdminProtectedRoute';
import AdminLayout from './admin/AdminLayout';
import AdminLoginPage from './admin/pages/AdminLoginPage';
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminProductsPage from './admin/pages/AdminProductsPage';
import AdminCategoriesPage from './admin/pages/AdminCategoriesPage';
import AdminPricesPage from './admin/pages/AdminPricesPage';
import AdminDiscountsPage from './admin/pages/AdminDiscountsPage';
import AdminStockPage from './admin/pages/AdminStockPage';
import AdminCombosPage from './admin/pages/AdminCombosPage';
import AdminOrdersPage from './admin/pages/AdminOrdersPage';
import AdminSettingsPage from './admin/pages/AdminSettingsPage';

// Customer Facing Layout Wrapper
const CustomerSiteLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header />
      <main className="flex-grow">
        <Outlet />
      </main>
      <BottomNav />
      <WhatsAppButton />
    </div>
  );
};

function App() {
  return (
    <StoreProvider>
      <AdminAuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Router>
              <Routes>
                {/* Admin Auth Route */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Admin Protected Console Routes */}
                <Route
                  path="/admin"
                  element={
                    <AdminProtectedRoute>
                      <AdminLayout />
                    </AdminProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="prices" element={<AdminPricesPage />} />
                  <Route path="discounts" element={<AdminDiscountsPage />} />
                  <Route path="stock" element={<AdminStockPage />} />
                  <Route path="combos" element={<AdminCombosPage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                {/* Customer Store Front Routes */}
                <Route element={<CustomerSiteLayout />}>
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
                  <Route
                    path="/about"
                    element={
                      <div className="p-8 text-center max-w-2xl mx-auto">
                        <h1 className="text-2xl font-bold text-kathir-black">About Us</h1>
                        <p className="mt-3 text-gray-600 leading-relaxed">
                          Kathir Angadi delivers pure, unadulterated dry fruits, seeds, and nuts directly to your home with strict adherence to natural authenticity and hygienic packaging.
                        </p>
                      </div>
                    }
                  />
                  <Route
                    path="/contact"
                    element={
                      <div className="p-8 text-center max-w-2xl mx-auto">
                        <h1 className="text-2xl font-bold text-kathir-black">Contact Us</h1>
                        <p className="mt-3 text-gray-600 leading-relaxed">
                          Call or WhatsApp us at +91 99651 41173 for inquiries, corporate gifting, and direct orders.
                        </p>
                      </div>
                    }
                  />
                </Route>
              </Routes>
            </Router>
          </WishlistProvider>
        </CartProvider>
      </AdminAuthProvider>
    </StoreProvider>
  );
}

export default App;
