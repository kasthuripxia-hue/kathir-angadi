import React, { useState } from 'react';
import {
  X,
  Printer,
  Download,
  Mail,
  CheckCircle2,
  Phone,
  FileText,
  Copy,
  Check,
  Send,
} from 'lucide-react';
import {
  STORE_CONTACT,
  downloadInvoiceHtmlFile,
  printInvoiceDirect,
  dispatchOrderInvoiceEmail,
} from '../../services/emailInvoiceService';

const InvoiceModal = ({ isOpen, onClose, order }) => {
  const [recipientEmail, setRecipientEmail] = useState(
    order?.shippingAddress?.email && order.shippingAddress.email !== 'N/A'
      ? order.shippingAddress.email
      : ''
  );
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  if (!isOpen || !order) return null;

  const orderDate = order?.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  const handleCopyOrderId = () => {
    if (!order.orderId) return;
    navigator.clipboard.writeText(order.orderId);
    setCopiedOrderId(true);
    setTimeout(() => setCopiedOrderId(false), 2000);
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!recipientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim())) {
      alert('Please enter a valid email address.');
      return;
    }

    setIsSending(true);
    try {
      await dispatchOrderInvoiceEmail(order, recipientEmail.trim());
      setSendSuccess(true);
      setTimeout(() => setSendSuccess(false), 3500);
    } catch (err) {
      console.error('Email send error:', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="bg-gradient-to-r from-emerald-950 via-kathir-green to-emerald-900 text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-lg shadow-xs">
              <FileText size={20} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-base sm:text-lg">Kathir Angadi Invoice</span>
                <span className="px-2 py-0.5 bg-white/20 text-emerald-100 text-[10px] font-bold rounded-full uppercase tracking-wider">
                  Official
                </span>
              </div>
              <p className="text-[11px] text-emerald-200">
                Order #{order.orderId} &bull; {orderDate}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => printInvoiceDirect(order)}
              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Print Invoice"
            >
              <Printer size={16} />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={() => downloadInvoiceHtmlFile(order)}
              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Download Invoice"
            >
              <Download size={16} />
              <span className="hidden sm:inline">Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-emerald-200 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
              aria-label="Close Invoice"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {/* Warm Thank You & Support Banner */}
          <div className="p-4 sm:p-5 bg-emerald-50/70 border border-emerald-200 rounded-2xl">
            <div className="flex items-start space-x-3.5">
              <div className="w-9 h-9 rounded-full bg-emerald-100 text-kathir-green flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-kathir-green text-sm sm:text-base">
                  Thank You for Ordering with Kathir Angadi! 🙏
                </h3>
                <p className="text-xs text-gray-700 leading-relaxed">
                  Your order has been confirmed and <strong>will be received soon</strong>. Our packaging team ensures hygienic packing and express delivery across Tamil Nadu & India.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-900">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white rounded-lg border border-emerald-200 shadow-2xs">
                    <Phone size={13} className="text-kathir-green" />
                    For more details, contact us:
                    <a href="tel:+919965141173" className="font-bold text-kathir-green underline">
                      +91 99651 41173
                    </a>
                  </span>
                  <a
                    href="https://wa.me/919965141173"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#25D366] text-white rounded-lg shadow-2xs hover:bg-[#20ba59] transition-colors"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Resend / Dispatch to Email Box */}
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl">
            <form onSubmit={handleSendEmail} className="flex flex-col sm:flex-row items-center gap-2.5">
              <div className="relative flex-1 w-full">
                <Mail size={16} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="Enter email to receive invoice copy"
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-gray-300 bg-white focus:outline-hidden focus:border-kathir-green focus:ring-1 focus:ring-kathir-green"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isSending}
                className="w-full sm:w-auto px-4 py-2 bg-kathir-green hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {sendSuccess ? (
                  <>
                    <Check size={14} />
                    <span>Invoice Sent!</span>
                  </>
                ) : isSending ? (
                  <span>Sending...</span>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Send Invoice Email</span>
                  </>
                )}
              </button>
            </form>
            {sendSuccess && (
              <p className="text-xs text-emerald-700 font-medium mt-2 text-center sm:text-left flex items-center gap-1">
                <CheckCircle2 size={13} />
                Invoice sent to {recipientEmail}. Check your inbox!
              </p>
            )}
          </div>

          {/* Paper-Styled Clean Invoice Sheet */}
          <div className="p-5 sm:p-7 bg-white rounded-2xl border border-gray-200 shadow-2xs space-y-6 text-kathir-black">
            {/* Invoice Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
              <div>
                <h2 className="text-xl font-black text-kathir-green tracking-tight uppercase">
                  Kathir Angadi
                </h2>
                <p className="text-xs text-gray-500 font-medium">{STORE_CONTACT.tagline}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Helpline: <strong className="text-kathir-black">{STORE_CONTACT.phone}</strong>
                </p>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-xs uppercase font-bold text-gray-400">Tax Invoice</div>
                <div className="text-sm font-extrabold font-mono text-kathir-black mt-0.5">
                  INV-{order.orderId}
                </div>
                <div className="text-xs text-gray-500 mt-1">Date: {orderDate}</div>
              </div>
            </div>

            {/* Bill To & Order Summary Meta */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-gray-50/80 rounded-xl border border-gray-100 space-y-1">
                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Billed & Shipped To
                </div>
                <div className="font-bold text-kathir-black text-sm">
                  {order.shippingAddress?.fullName}
                </div>
                <div className="text-gray-600">📞 {order.shippingAddress?.phone}</div>
                {order.shippingAddress?.email && order.shippingAddress.email !== 'N/A' && (
                  <div className="text-gray-600">✉️ {order.shippingAddress.email}</div>
                )}
                <div className="text-gray-600 leading-relaxed pt-1">
                  {order.shippingAddress?.house}, {order.shippingAddress?.street}
                  {order.shippingAddress?.landmark && order.shippingAddress.landmark !== 'None' && (
                    <div>Landmark: {order.shippingAddress.landmark}</div>
                  )}
                  <div>
                    {order.shippingAddress?.city}, {order.shippingAddress?.state} -{' '}
                    <strong>{order.shippingAddress?.pinCode}</strong>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-gray-50/80 rounded-xl border border-gray-100 space-y-2">
                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Payment & Delivery Details
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Order ID:</span>
                  <span className="font-mono font-bold flex items-center gap-1">
                    {order.orderId}
                    <button
                      type="button"
                      onClick={handleCopyOrderId}
                      className="text-kathir-green hover:text-emerald-900"
                    >
                      {copiedOrderId ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Payment Mode:</span>
                  <span className="font-bold">{order.paymentMethod}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Payment Status:</span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-kathir-green font-bold text-[10px] rounded-full">
                    {order.paymentStatus}
                  </span>
                </div>
                {order.utrNumber && (
                  <div className="flex justify-between items-center pt-1 border-t border-gray-200">
                    <span className="text-gray-500">Bank UTR:</span>
                    <span className="font-mono font-bold text-emerald-800">{order.utrNumber}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-1 border-t border-gray-200">
                  <span className="text-gray-500">Est. Delivery:</span>
                  <span className="font-bold text-amber-700">2 - 4 Business Days</span>
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div>
              <div className="text-xs uppercase font-bold text-gray-500 tracking-wider mb-2">
                Ordered Products
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-200 bg-gray-50/70 text-gray-600">
                      <th className="py-2.5 px-3 text-center w-8">#</th>
                      <th className="py-2.5 px-3">Item Description</th>
                      <th className="py-2.5 px-3 text-center">Unit Price</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(order.items || []).map((item, idx) => (
                      <tr key={item.cartItemId || idx} className="hover:bg-gray-50/50">
                        <td className="py-2.5 px-3 text-center text-gray-400">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-semibold text-kathir-black">
                          {item.name}
                          <span className="block text-[11px] text-kathir-green font-normal">
                            Weight: {item.weight}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center text-gray-600">₹{item.price}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-gray-800">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-kathir-black">
                          ₹{item.price * item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Section */}
              <div className="flex justify-end mt-4 pt-3 border-t border-gray-200">
                <div className="w-full sm:w-64 space-y-1.5 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Items Subtotal:</span>
                    <span className="font-semibold text-kathir-black">₹{order.subtotal}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount:</span>
                      <span className="font-semibold">-₹{order.discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping & Delivery:</span>
                    <span className="font-semibold text-kathir-green">FREE Delivery</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes & GST:</span>
                    <span className="text-gray-500">Included in Price</span>
                  </div>
                  <div className="flex justify-between text-sm sm:text-base font-black text-kathir-black pt-2 border-t-2 border-gray-200">
                    <span>Payable Total:</span>
                    <span className="text-kathir-green">₹{order.finalAmount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Invoice Footer Notice */}
            <div className="p-3 bg-stone-50 rounded-xl border border-gray-200 text-center text-[11px] text-gray-500">
              Thank you for trusting <strong>Kathir Angadi</strong>. For queries, returns, or delivery updates, call or WhatsApp our helpline at{' '}
              <a href="tel:+919965141173" className="font-bold text-kathir-green underline">
                +91 99651 41173
              </a>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
