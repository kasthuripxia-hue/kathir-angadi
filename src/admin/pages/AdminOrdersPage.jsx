import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  Trash2,
  X,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Mail,
  IndianRupee,
  Calendar,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const STATUS_OPTIONS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const AdminOrdersPage = () => {
  const { orders, updateOrderStatus, deleteOrder } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.orderStatus !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesId = (o.orderId || '').toLowerCase().includes(q);
        const matchesName = (o.shippingAddress?.fullName || '').toLowerCase().includes(q);
        const matchesPhone = (o.shippingAddress?.phone || '').includes(q);
        const matchesEmail = (o.shippingAddress?.email || '').toLowerCase().includes(q);
        return matchesId || matchesName || matchesPhone || matchesEmail;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  const handleStatusChange = (orderId, newStatus) => {
    updateOrderStatus(orderId, newStatus);
    if (selectedOrder && selectedOrder.orderId === orderId) {
      setSelectedOrder((prev) => ({ ...prev, orderStatus: newStatus }));
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Shipped':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Processing':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Confirmed':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-kathir-black">
            Customer Orders Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Track customer deliveries, update order fulfillment status, and inspect transaction details.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3.5 py-1.5 bg-emerald-50 text-kathir-green font-bold text-xs rounded-xl border border-emerald-100">
            Total Orders: {orders.length}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID, customer, phone..."
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-gray-200 rounded-xl text-xs outline-none focus:bg-white focus:ring-2 focus:ring-kathir-green"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs text-gray-500 font-semibold">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-1.5 px-3 bg-stone-50 border border-gray-200 rounded-xl text-xs font-bold text-kathir-black outline-none focus:ring-1 focus:ring-kathir-green"
          >
            <option value="all">All Statuses ({orders.length})</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st} ({orders.filter((o) => o.orderStatus === st).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-stone-50/80 border-b border-gray-100 text-gray-500 uppercase tracking-wider font-semibold">
                <th className="py-3.5 px-4">Order Details</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Items Summary</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Order Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    No orders match the selected search or filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const dateStr = order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Recently';

                  return (
                    <tr key={order.orderId} className="hover:bg-stone-50/50 transition-colors">
                      {/* Order ID & Date */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-kathir-black text-sm">
                          {order.orderId}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5 flex items-center space-x-1">
                          <Calendar size={11} />
                          <span>{dateStr}</span>
                        </div>
                      </td>

                      {/* Customer Info */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-800">
                          {order.shippingAddress?.fullName || 'Valued Customer'}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {order.shippingAddress?.phone || 'No phone'}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {order.shippingAddress?.city}, {order.shippingAddress?.state}
                        </div>
                      </td>

                      {/* Items */}
                      <td className="py-3.5 px-4">
                        <div className="text-xs text-gray-700 font-semibold">
                          {(order.items || []).length} item(s)
                        </div>
                        <div className="text-[10px] text-gray-400 line-clamp-1 max-w-[160px]">
                          {(order.items || []).map((i) => `${i.name} (${i.weight})`).join(', ')}
                        </div>
                      </td>

                      {/* Total Amount */}
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-sm text-kathir-green">
                          ₹{order.finalAmount}
                        </div>
                        {order.discount > 0 && (
                          <div className="text-[10px] text-amber-700">
                            Saved ₹{order.discount}
                          </div>
                        )}
                      </td>

                      {/* Payment Method */}
                      <td className="py-3.5 px-4">
                        <span className="text-[11px] font-semibold text-gray-700 block">
                          {order.paymentMethod?.includes('YouPI') ? 'UPI / YouPI' : 'Cash on Delivery'}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {order.paymentStatus || 'Verified'}
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3.5 px-4">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                          className={`py-1 px-2.5 rounded-lg text-xs font-bold border outline-none cursor-pointer ${getStatusBadgeClass(
                            order.orderStatus
                          )}`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 text-gray-500 hover:text-kathir-green hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="View Full Order Invoice"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(order.orderId)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Order Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULL ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Order Invoice Details
                </span>
                <h2 className="text-xl font-extrabold text-kathir-black font-mono">
                  #{selectedOrder.orderId}
                </h2>
                <div className="text-xs text-gray-500 mt-0.5">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN')}
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            {/* Status Selector in Modal */}
            <div className="my-5 p-4 bg-stone-50 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-gray-700 block">Fulfillment Status</span>
                <span className="text-[11px] text-gray-500">Update status to notify customer</span>
              </div>
              <select
                value={selectedOrder.orderStatus}
                onChange={(e) => handleStatusChange(selectedOrder.orderId, e.target.value)}
                className={`py-1.5 px-3 rounded-xl text-xs font-bold border outline-none ${getStatusBadgeClass(
                  selectedOrder.orderStatus
                )}`}
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Customer & Shipping Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5">
              <div className="p-4 rounded-2xl border border-gray-100 bg-stone-50/50">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <MapPin size={14} className="text-kathir-green" />
                  <span>Delivery Address</span>
                </h4>
                <div className="text-xs font-bold text-gray-900">
                  {selectedOrder.shippingAddress?.fullName}
                </div>
                <div className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {selectedOrder.shippingAddress?.house}, {selectedOrder.shippingAddress?.street}
                  {selectedOrder.shippingAddress?.landmark !== 'None' && (
                    <div>Landmark: {selectedOrder.shippingAddress?.landmark}</div>
                  )}
                  <div>
                    {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} -{' '}
                    {selectedOrder.shippingAddress?.pinCode}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-gray-100 bg-stone-50/50">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Phone size={14} className="text-kathir-green" />
                  <span>Contact & Payment</span>
                </h4>
                <div className="text-xs text-gray-700">
                  <span className="font-semibold">Phone:</span> {selectedOrder.shippingAddress?.phone}
                </div>
                <div className="text-xs text-gray-700 mt-0.5">
                  <span className="font-semibold">Email:</span> {selectedOrder.shippingAddress?.email}
                </div>
                <div className="text-xs text-gray-700 mt-2 pt-2 border-t border-gray-200">
                  <span className="font-semibold">Method:</span> {selectedOrder.paymentMethod}
                </div>
                {selectedOrder.utrNumber && (
                  <div className="text-[11px] font-mono text-emerald-800 font-bold mt-0.5">
                    UTR: {selectedOrder.utrNumber}
                  </div>
                )}
              </div>
            </div>

            {/* Ordered Items Table */}
            <div>
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Order Items ({selectedOrder.items?.length || 0})
              </h4>
              <div className="border border-gray-100 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 text-gray-500 border-b border-gray-100">
                    <tr>
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3">Weight</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Price</th>
                      <th className="py-2.5 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(selectedOrder.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-semibold text-gray-800">
                          {item.name}
                        </td>
                        <td className="py-2.5 px-3 text-gray-500">{item.weight}</td>
                        <td className="py-2.5 px-3 text-center font-bold">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right">₹{item.price}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-kathir-green">
                          ₹{item.price * item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bill Summary */}
            <div className="mt-4 p-4 bg-kathir-cream rounded-2xl border border-amber-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{selectedOrder.subtotal || selectedOrder.finalAmount}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-amber-800 font-semibold">
                  <span>Promotional Discount</span>
                  <span>-₹{selectedOrder.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Shipping Delivery</span>
                <span className="text-kathir-green font-bold">FREE</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-kathir-black pt-2 border-t border-amber-300">
                <span>Final Payable</span>
                <span className="text-kathir-green font-extrabold">
                  ₹{selectedOrder.finalAmount}
                </span>
              </div>
            </div>

            {/* Close */}
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2.5 bg-kathir-green hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 text-center">
            <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={26} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Delete Order Record</h3>
            <p className="text-xs text-gray-500 mt-2">
              Are you sure you want to delete order #{deleteConfirmId}? This cannot be undone.
            </p>
            <div className="flex items-center justify-center space-x-3 mt-6">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteOrder(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold shadow-md"
              >
                Delete Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;

