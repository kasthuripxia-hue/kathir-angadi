import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  IndianRupee,
  Percent,
  Boxes,
  Gift,
  ShoppingBag,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  AlertTriangle,
  Store,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useStore } from '../context/StoreContext';
import logoImg from '../assets/logo.jpeg';

const navItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Products', path: '/admin/products', icon: Package },
  { name: 'Categories', path: '/admin/categories', icon: Layers },
  { name: 'Price Management', path: '/admin/prices', icon: IndianRupee },
  { name: 'Discounts & Offers', path: '/admin/discounts', icon: Percent },
  { name: 'Stock Management', path: '/admin/stock', icon: Boxes },
  { name: 'Combos', path: '/admin/combos', icon: Gift },
  { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
  { name: 'Settings & DB', path: '/admin/settings', icon: Settings },
];

const AdminLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { adminUser, logout } = useAdminAuth();
  const { products, orders } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  // Quick alert counts
  const lowStockCount = products.filter(
    (p) => (p.stock || 0) <= (p.lowStockThreshold || 5)
  ).length;

  const pendingOrdersCount = orders.filter(
    (o) => o.orderStatus === 'Confirmed' || o.orderStatus === 'Pending' || o.orderStatus === 'Processing'
  ).length;

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-kathir-green text-white border-b border-emerald-800 shadow-md">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-white/80 hover:text-white lg:hidden rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
              aria-label="Toggle Navigation"
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <Link to="/admin/dashboard" className="flex items-center space-x-3">
              <img
                src={logoImg}
                alt="Kathir Angadi"
                className="h-10 w-auto bg-white p-0.5 rounded-lg shadow-xs"
              />
              <div className="hidden sm:block">
                <span className="font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
                  Kathir Angadi
                  <span className="bg-amber-400 text-stone-900 text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider">
                    Admin
                  </span>
                </span>
                <span className="text-[11px] text-emerald-200 block -mt-0.5">
                  Store Management Console
                </span>
              </div>
            </Link>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Low stock badge */}
            {lowStockCount > 0 && (
              <Link
                to="/admin/stock"
                className="flex items-center space-x-1.5 px-2.5 py-1 bg-amber-500/20 text-amber-200 border border-amber-400/40 rounded-lg text-xs font-semibold hover:bg-amber-500/30 transition-colors"
                title={`${lowStockCount} items with low or zero stock`}
              >
                <AlertTriangle size={14} className="text-amber-400" />
                <span className="hidden md:inline">Low Stock:</span>
                <span className="bg-amber-400 text-stone-900 px-1.5 py-0.2 rounded-full font-bold">
                  {lowStockCount}
                </span>
              </Link>
            )}

            {/* View Live Store */}
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-medium transition-colors border border-emerald-700 shadow-2xs"
            >
              <Store size={15} />
              <span className="hidden sm:inline">View Customer Store</span>
              <ExternalLink size={12} className="opacity-70" />
            </Link>

            {/* Admin Profile & Logout */}
            <div className="flex items-center space-x-2 pl-2 border-l border-emerald-700">
              <div className="w-8 h-8 rounded-full bg-amber-400 text-stone-900 font-bold flex items-center justify-center text-xs shadow-xs">
                KA
              </div>
              <div className="hidden xl:block text-left">
                <div className="text-xs font-semibold text-white leading-tight">
                  {adminUser?.name || 'Administrator'}
                </div>
                <div className="text-[10px] text-emerald-300">
                  {adminUser?.email || 'admin@kathirangadi.com'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
                title="Logout from Admin"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Admin Wrapper */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-gray-200 shadow-xs flex-shrink-0">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-stone-50/60">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Navigation
            </span>
            {pendingOrdersCount > 0 && (
              <span className="bg-emerald-100 text-kathir-green text-[10px] font-bold px-2 py-0.5 rounded-full">
                {pendingOrdersCount} Active Orders
              </span>
            )}
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-50 text-kathir-green font-bold shadow-xs'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-kathir-black'
                    }`
                  }
                >
                  <div className="flex items-center space-x-3">
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </div>
                  {item.name === 'Stock Management' && lowStockCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-full">
                      {lowStockCount}
                    </span>
                  )}
                  {item.name === 'Orders' && pendingOrdersCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-kathir-green text-[10px] font-bold rounded-full">
                      {pendingOrdersCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-100 bg-stone-50 text-center">
            <div className="text-[11px] font-semibold text-gray-700">Kathir Angadi v2.1</div>
            <div className="text-[10px] text-gray-400 mt-0.5">Admin Management System</div>
          </div>
        </aside>

        {/* Mobile Sidebar Overlay Drawer */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-50 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              className="w-72 bg-white h-full shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 bg-kathir-green text-white flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <img src={logoImg} alt="Logo" className="h-8 w-auto bg-white p-0.5 rounded" />
                  <span className="font-bold text-base">Admin Menu</span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-white/80 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-emerald-50 text-kathir-green font-bold'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`
                      }
                    >
                      <div className="flex items-center space-x-3">
                        <Icon size={18} />
                        <span>{item.name}</span>
                      </div>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-gray-100">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 transition-colors"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-stone-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

