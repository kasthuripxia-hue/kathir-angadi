import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  Calendar,
  Printer,
  Copy,
  Check,
  ShoppingBag,
  Info,
  ShieldCheck,
  Phone,
  User,
  ArrowRight,
  Mail,
  FileText,
  Download,
} from 'lucide-react';
import ProductImagePlaceholder from '../components/products/ProductImagePlaceholder';
import InvoiceModal from '../components/checkout/InvoiceModal';
import {
  STORE_CONTACT,
  printInvoiceDirect,
  downloadInvoiceHtmlFile,
} from '../services/emailInvoiceService';

const OrderSuccessPage = () => {
  const location = useLocation();
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [order] = useState(() => {
    if (location.state?.order) {
      return location.state.order;
    }
    try {
      const saved = sessionStorage.getItem('kathir_angadi_last_order');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [copied, setCopied] = useState(false);

  const handleCopyOrderId = () => {
    if (!order?.orderId) return;
    navigator.clipboard.writeText(order.orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    printInvoiceDirect(order);
  };

  if (!order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center bg-gray-50">
        <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mb-4">
          <Package size={36} />
        </div>
        <h1 className="text-2xl font-bold text-kathir-black mb-2">No Active Order Found</h1>
        <p className="text-gray-500 max-w-sm mb-6 text-sm">
          You don't have a recent order session active. Check your order confirmation WhatsApp message or start shopping fresh items.
        </p>
        <Link
          to="/shop"
          className="px-6 py-2.5 bg-kathir-green hover:bg-green-900 text-white rounded-xl font-semibold text-sm transition-colors"
        >
          Explore Shop
        </Link>
      </div>
    );
  }

  // Pre-formatted WhatsApp confirmation message
  const whatsappMessage = encodeURIComponent(
    `*Namaste Kathir Angadi!* 🙏\n` +
      `I have placed an order on your website.\n\n` +
      `*Order ID:* ${order.orderId}\n` +
      `*Customer:* ${order.shippingAddress.fullName}\n` +
      `*Phone:* ${order.shippingAddress.phone}\n` +
      `*Email:* ${order.shippingAddress.email || 'N/A'}\n` +
      `*Address:* ${order.shippingAddress.house}, ${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pinCode}\n\n` +
      `*Items Ordered:*\n` +
      order.items
        .map(
          (item) =>
            `• ${item.name} (${item.weight}) x ${item.quantity} = ₹${
              item.price * item.quantity
            }`
        )
        .join('\n') +
      `\n\n*Total Amount:* ₹${order.finalAmount}\n` +
      `*Payment Mode:* ${order.paymentMethod}\n` +
      (order.utrNumber ? `*YouPI UTR / Ref:* ${order.utrNumber}\n\n` : `\n`) +
      `Thank you for ordering with Kathir Angadi! Your order will receive soon.\n` +
      `For more details contact us 99651 41173.\n\n` +
      `Kindly confirm my order and share dispatch updates. Thank you!`
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-6 pb-24 md:pb-16 text-kathir-black">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header Banner */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-2xs text-center mb-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-600 via-kathir-green to-amber-500" />

          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-100 text-kathir-green rounded-full flex items-center justify-center mx-auto mb-4 ring-8 ring-emerald-50">
            <CheckCircle2 size={40} className="stroke-[2.5]" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-kathir-black tracking-tight">
            Order Confirmed!
          </h1>
          <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto mt-2">
            Thank you, <span className="font-semibold text-kathir-black">{order.shippingAddress.fullName}</span>! Your order has been placed successfully and is being prepped with care.
          </p>

          {/* Quick Meta Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
            <div className="inline-flex items-center space-x-2 bg-gray-50 border border-gray-200 px-3.5 py-1.5 rounded-full">
              <span className="text-gray-500">Order ID:</span>
              <span className="font-mono font-bold text-kathir-black">{order.orderId}</span>
              <button
                type="button"
                onClick={handleCopyOrderId}
                className="text-kathir-green hover:text-green-800 p-0.5 cursor-pointer"
                title="Copy Order ID"
                aria-label="Copy Order ID"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              </button>
            </div>

            <div className="inline-flex items-center space-x-1.5 bg-emerald-50 text-kathir-green border border-emerald-100 px-3.5 py-1.5 rounded-full font-semibold">
              <Calendar size={14} />
              <span>
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>

            <div className="inline-flex items-center space-x-1.5 bg-amber-50 text-amber-800 border border-amber-200 px-3.5 py-1.5 rounded-full font-semibold">
              <Truck size={14} />
              <span>Est. Delivery: 2-4 Days</span>
            </div>
          </div>
        </div>

        {/* Customer Email & Full Invoice Card */}
        <div className="bg-gradient-to-br from-emerald-900 via-kathir-green to-emerald-950 rounded-3xl p-6 sm:p-7 text-white shadow-lg mb-6 relative overflow-hidden border border-emerald-800">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative z-10">
            <div className="space-y-2.5 max-w-xl">
              <div className="inline-flex items-center space-x-2 bg-amber-400/20 text-amber-300 border border-amber-400/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                <Mail size={13} />
                <span>Invoice Dispatched to Customer Email</span>
              </div>

              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-snug">
                Thank you for ordering with Kathir Angadi! Your order will receive soon.
              </h2>

              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                A neat, itemized digital invoice has been generated and sent to{' '}
                <strong className="text-amber-300 underline font-semibold">
                  {order.shippingAddress?.email && order.shippingAddress.email !== 'N/A'
                    ? order.shippingAddress.email
                    : 'your registered email'}
                </strong>
                . You can view, download, or print your official invoice below at any time.
              </p>

              {/* Store Helpline Highlight */}
              <div className="pt-1 flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-xs rounded-xl border border-white/15 text-emerald-100">
                  <Phone size={13} className="text-amber-400" />
                  <span>For more details contact us <strong className="text-white underline">99651 41173</strong> this number</span>
                </span>
                <a
                  href={`tel:+${STORE_CONTACT.phoneClean}`}
                  className="px-2.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-1"
                >
                  <Phone size={12} />
                  <span>Call Store</span>
                </a>
              </div>
            </div>

            {/* Quick Invoice Action Buttons */}
            <div className="flex flex-row md:flex-col gap-2.5 w-full md:w-auto flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(true)}
                className="flex-1 md:flex-none px-4 py-2.5 bg-white hover:bg-emerald-50 text-kathir-green font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <FileText size={16} />
                <span>View Neat Invoice</span>
              </button>

              <button
                type="button"
                onClick={() => downloadInvoiceHtmlFile(order)}
                className="flex-1 md:flex-none px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 border border-white/20 transition-all cursor-pointer"
              >
                <Download size={16} />
                <span>Download (HTML)</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="hidden sm:flex px-4 py-2 bg-emerald-950/60 hover:bg-emerald-950 text-emerald-200 hover:text-white font-medium text-xs rounded-xl items-center justify-center gap-1.5 transition-all cursor-pointer border border-emerald-800"
              >
                <Printer size={14} />
                <span>Print Official Receipt</span>
              </button>
            </div>
          </div>
        </div>

        {/* WhatsApp & Helpline Quick Actions Bar */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-2xs mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3 text-center sm:text-left">
            <div className="w-10 h-10 rounded-full bg-[#25D366]/10 text-[#25D366] flex items-center justify-center flex-shrink-0">
              <Phone size={20} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-kathir-black">Instant Order Confirmation on WhatsApp</h3>
              <p className="text-xs text-gray-500">
                Chat directly with our Kathir Angadi business team at <span className="font-semibold text-kathir-black">+91 99651 41173</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <a
              href={`https://wa.me/919965141173?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none px-5 py-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <span>Confirm on WhatsApp</span>
              <ArrowRight size={16} />
            </a>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Print Receipt"
            >
              <Printer size={16} />
              <span className="hidden sm:inline">Print</span>
            </button>
          </div>
        </div>

        {/* Order Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Column 1 & 2: Ordered Items List */}
          <div className="md:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="font-bold text-base text-kathir-black flex items-center gap-2">
                <ShoppingBag size={18} className="text-kathir-green" />
                Ordered Items ({order.totalItems})
              </h2>
              <span className="text-xs font-semibold text-kathir-green bg-emerald-50 px-2.5 py-0.5 rounded-full">
                Fresh Stock
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <div key={item.cartItemId} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="w-14 h-14 rounded-xl bg-stone-50 overflow-hidden flex-shrink-0 border border-gray-100">
                      <ProductImagePlaceholder
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-kathir-black text-sm">{item.name}</h3>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-kathir-green font-medium">
                          {item.weight}
                        </span>
                        <span>&bull;</span>
                        <span>₹{item.price} each</span>
                        <span>&bull;</span>
                        <span className="font-semibold text-gray-700">Qty: {item.quantity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-bold text-kathir-green text-sm sm:text-base">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="pt-4 border-t border-gray-100 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal</span>
                <span className="font-semibold text-kathir-black">₹{order.subtotal}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping & Handling</span>
                <span className="font-semibold text-kathir-green">FREE (Express Delivery)</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount Applied ({order.promoCode || 'PROMO'})</span>
                  <span>-₹{order.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>GST & Retail Taxes</span>
                <span className="text-gray-500">Included in Price</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-kathir-black pt-3 border-t border-gray-100">
                <span>Total Amount</span>
                <span className="text-xl text-kathir-green">₹{order.finalAmount}</span>
              </div>
            </div>
          </div>

          {/* Column 3: Shipping & Payment Summary */}
          <div className="space-y-6">
            {/* Delivery Address Card */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-2xs space-y-3">
              <h2 className="font-bold text-sm text-gray-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2">
                <MapPin size={16} className="text-kathir-green" /> Delivery Address
              </h2>
              <div className="text-xs sm:text-sm space-y-1 text-gray-600">
                <div className="font-bold text-kathir-black flex items-center gap-1.5">
                  <User size={14} className="text-gray-400" />
                  {order.shippingAddress.fullName}
                </div>
                <div className="flex items-center gap-1.5 text-gray-700 font-medium">
                  <Phone size={14} className="text-gray-400" />
                  {order.shippingAddress.phone}
                </div>
                <div className="mt-2 text-gray-600 leading-relaxed">
                  {order.shippingAddress.house}, {order.shippingAddress.street}
                  {order.shippingAddress.landmark && order.shippingAddress.landmark !== 'None' && (
                    <div>Landmark: {order.shippingAddress.landmark}</div>
                  )}
                  <div>
                    {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
                    <span className="font-semibold text-kathir-black">
                      {order.shippingAddress.pinCode}
                    </span>
                  </div>
                </div>
                {order.shippingAddress.deliveryNotes &&
                  order.shippingAddress.deliveryNotes !== 'None' && (
                    <div className="mt-2 p-2 bg-stone-50 rounded-lg border border-gray-200 text-xs text-gray-600">
                      <span className="font-semibold text-kathir-black">Note:</span>{' '}
                      {order.shippingAddress.deliveryNotes}
                    </div>
                  )}
              </div>
            </div>

            {/* Payment Summary Card */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-2xs space-y-3">
              <h2 className="font-bold text-sm text-gray-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2">
                <ShieldCheck size={16} className="text-kathir-green" /> Payment Method
              </h2>
              <div className="text-xs sm:text-sm space-y-2">
                <div className="font-bold text-kathir-black text-sm flex items-center justify-between">
                  <span>{order.paymentMethod}</span>
                  {order.utrNumber && (
                    <span className="px-2 py-0.5 bg-emerald-100 text-kathir-green text-[10px] font-bold rounded-full">
                      YouPI Verified
                    </span>
                  )}
                </div>

                {order.utrNumber && (
                  <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs">
                    <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wider">
                      Bank UTR / Transaction Ref:
                    </span>
                    <span className="font-mono font-bold text-kathir-black select-all">
                      {order.utrNumber}
                    </span>
                  </div>
                )}

                <div className="text-xs text-gray-500">
                  Status:{' '}
                  <span className="text-emerald-700 font-semibold">
                    {order.paymentStatus}
                  </span>
                </div>

                <div className="mt-2 p-2.5 bg-emerald-50 rounded-xl text-[11px] text-kathir-green font-medium flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="flex-shrink-0" />
                  <span>
                    {order.utrNumber
                      ? 'Zero-Fee Direct Bank Settlement via YouPI-PG'
                      : 'Verified order with tamper-proof packaging'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Technical / Store Admin Integration Notice */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs text-xs text-gray-600 mb-8 flex items-start gap-3">
          <Info size={18} className="text-kathir-green flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-kathir-black">
              Payment Gateway & Order Storage Status
            </h4>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Integrated with <a href="https://github.com/youpi-pg/YouPI-PG" target="_blank" rel="noopener noreferrer" className="font-semibold text-kathir-green underline">YouPI-PG V2</a> (Self-Hosted UPI Gateway). Transactions are routed directly to merchant VPA with 0% gateway commission. Order record is preserved in browser session history.
            </p>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/shop"
            className="w-full sm:w-auto px-6 py-3 bg-kathir-green hover:bg-green-900 text-white rounded-xl font-bold text-sm text-center transition-colors shadow-sm"
          >
            Continue Shopping
          </Link>
          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-3 bg-white border border-gray-300 hover:bg-gray-50 text-kathir-black rounded-xl font-semibold text-sm text-center transition-colors"
          >
            Return to Home
          </Link>
        </div>

        {/* Full Neat Invoice Modal */}
        <InvoiceModal
          isOpen={isInvoiceModalOpen}
          onClose={() => setIsInvoiceModalOpen(false)}
          order={order}
        />
      </div>
    </div>
  );
};

export default OrderSuccessPage;
