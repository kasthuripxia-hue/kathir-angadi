import React from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Layers,
  Gift,
  Boxes,
  AlertTriangle,
  ShoppingBag,
  IndianRupee,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Percent,
  Plus,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const AdminDashboard = () => {
  const { products, combos, categories, orders, updateOrderStatus } = useStore();

  // Metrics calculation
  const totalProducts = products.length;
  const totalCategories = categories.length;
  const totalCombos = combos.length;

  const totalStockUnits = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const outOfStockProducts = products.filter((p) => (Number(p.stock) || 0) <= 0 || p.isAvailable === false);
  const lowStockProducts = products.filter(
    (p) => (Number(p.stock) || 0) > 0 && (Number(p.stock) || 0) <= (p.lowStockThreshold || 5)
  );

  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.finalAmount) || 0), 0);

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  const statCards = [
    {
      title: 'Total Products',
      value: totalProducts,
      sub: `${products.filter((p) => p.category !== 'seeds').length} dry fruits, ${products.filter((p) => p.category === 'seeds').length} seeds`,
      icon: Package,
      color: 'bg-emerald-50 text-kathir-green border-emerald-200',
      link: '/admin/products',
    },
    {
      title: 'Total Categories',
      value: totalCategories,
      sub: 'Almonds, Cashews, Seeds, etc.',
      icon: Layers,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
      link: '/admin/categories',
    },
    {
      title: 'Total Combos',
      value: totalCombos,
      sub: 'Curated value packs',
      icon: Gift,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
      link: '/admin/combos',
    },
    {
      title: 'Available Stock',
      value: `${totalStockUnits} units`,
      sub: 'Total catalog inventory',
      icon: Boxes,
      color: 'bg-amber-50 text-amber-800 border-amber-200',
      link: '/admin/stock',
    },
    {
      title: 'Out of Stock',
      value: outOfStockProducts.length,
      sub: 'Disabled on customer store',
      icon: AlertTriangle,
      color: outOfStockProducts.length > 0 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-gray-50 text-gray-500 border-gray-200',
      link: '/admin/stock',
    },
    {
      title: 'Low-Stock Alerts',
      value: lowStockProducts.length,
      sub: 'Under threshold (<=5 units)',
      icon: AlertTriangle,
      color: lowStockProducts.length > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-gray-50 text-gray-500 border-gray-200',
      link: '/admin/stock',
    },
    {
      title: 'Total Orders',
      value: totalOrders,
      sub: `${orders.filter((o) => o.orderStatus === 'Delivered').length} fulfilled`,
      icon: ShoppingBag,
      color: 'bg-teal-50 text-teal-800 border-teal-200',
      link: '/admin/orders',
    },
    {
      title: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString()}`,
      sub: 'Gross store sales',
      icon: IndianRupee,
      color: 'bg-kathir-cream text-kathir-black border-amber-300',
      link: '/admin/orders',
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-kathir-green">
            Welcome back, Store Admin
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-kathir-black mt-1">
            Kathir Angadi Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Real-time overview of products, stock availability, pricing, and live customer orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/products"
            className="px-4 py-2 bg-kathir-green hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
          >
            <Plus size={15} />
            <span>Add Product</span>
          </Link>
          <Link
            to="/admin/prices"
            className="px-4 py-2 bg-white hover:bg-gray-50 text-kathir-black border border-gray-200 text-xs font-bold rounded-xl shadow-2xs transition-colors flex items-center space-x-1.5"
          >
            <IndianRupee size={15} />
            <span>Manage Prices</span>
          </Link>
        </div>
      </div>

      {/* Low Stock Warning Banner if any */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-amber-100 text-amber-900 rounded-xl">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">
                Inventory Attention Required
              </h4>
              <p className="text-xs text-amber-800 mt-0.5">
                {outOfStockProducts.length} product(s) are completely out of stock and {lowStockProducts.length} product(s) are below the threshold.
              </p>
            </div>
          </div>
          <Link
            to="/admin/stock"
            className="self-start md:self-center px-3.5 py-1.5 bg-amber-400 hover:bg-amber-500 text-stone-900 text-xs font-bold rounded-lg transition-colors shrink-0"
          >
            Restock Now &rarr;
          </Link>
        </div>
      )}

      {/* 8 Stats Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={idx}
              to={card.link}
              className="bg-white p-5 rounded-2xl border border-gray-100 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`p-2.5 rounded-xl border ${card.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-2xl font-extrabold text-kathir-black group-hover:text-kathir-green transition-colors">
                  {card.value}
                </div>
                <div className="text-xs text-gray-400 mt-1">{card.sub}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Grid: Recent Orders & Quick Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Table (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-lg text-kathir-black">Recent Customer Orders</h3>
              <p className="text-xs text-gray-400">Latest orders placed on Kathir Angadi</p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-kathir-green hover:underline flex items-center space-x-1"
            >
              <span>View All Orders</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-xs">
              No orders placed yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Customer</th>
                    <th className="pb-3 font-semibold">Items</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentOrders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3 font-mono font-bold text-gray-900">
                        {order.orderId}
                      </td>
                      <td className="py-3">
                        <div className="font-semibold text-gray-800">
                          {order.shippingAddress?.fullName || 'Customer'}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {order.shippingAddress?.city || ''}
                        </div>
                      </td>
                      <td className="py-3 text-gray-600">
                        {order.items?.length || 1} item(s)
                      </td>
                      <td className="py-3 font-bold text-kathir-green">
                        ₹{order.finalAmount}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.orderStatus === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.orderStatus === 'Shipped'
                              ? 'bg-blue-100 text-blue-800'
                              : order.orderStatus === 'Processing'
                              ? 'bg-purple-100 text-purple-800'
                              : order.orderStatus === 'Cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stock & Quick Shortcuts (1 Col) */}
        <div className="space-y-6">
          {/* Quick Shortcuts */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-3">
            <h3 className="font-bold text-base text-kathir-black mb-1">Quick Navigation</h3>
            <Link
              to="/admin/products"
              className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-emerald-50 text-gray-700 hover:text-kathir-green text-xs font-semibold transition-colors border border-gray-100"
            >
              <div className="flex items-center space-x-2.5">
                <Package size={16} />
                <span>Product Catalog (CRUD)</span>
              </div>
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/admin/prices"
              className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-emerald-50 text-gray-700 hover:text-kathir-green text-xs font-semibold transition-colors border border-gray-100"
            >
              <div className="flex items-center space-x-2.5">
                <IndianRupee size={16} />
                <span>Edit 100g, 200g, 250g Prices</span>
              </div>
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/admin/discounts"
              className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-emerald-50 text-gray-700 hover:text-kathir-green text-xs font-semibold transition-colors border border-gray-100"
            >
              <div className="flex items-center space-x-2.5">
                <Percent size={16} />
                <span>Discounts & Festive Deals</span>
              </div>
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/admin/combos"
              className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-emerald-50 text-gray-700 hover:text-kathir-green text-xs font-semibold transition-colors border border-gray-100"
            >
              <div className="flex items-center space-x-2.5">
                <Gift size={16} />
                <span>Manage Combo Posters</span>
              </div>
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/admin/settings"
              className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-emerald-50 text-gray-700 hover:text-kathir-green text-xs font-semibold transition-colors border border-gray-100"
            >
              <div className="flex items-center space-x-2.5">
                <Layers size={16} />
                <span>Supabase & DB Architecture</span>
              </div>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Catalog Categories Summary */}
          <div className="bg-kathir-cream rounded-3xl p-6 border border-amber-200 shadow-xs">
            <h4 className="font-extrabold text-sm text-kathir-black uppercase tracking-wider mb-2">
              Catalog Standard
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Maintains the 8 core dry fruits (Almonds, Cashews, Pistachios, Walnuts, Raisins, Black Raisins, Figs, Dates) plus Seeds and Special Combos. Any change made here updates customer pages in real-time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

