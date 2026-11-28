import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  ShieldCheck,
  CheckCircle2,
  Truck,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Banknote,
  AlertCircle,
  Edit3,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  User,
  Mail,
  FileText,
  Check,
  Smartphone,
  Zap,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import ProductImagePlaceholder from '../components/products/ProductImagePlaceholder';
import YoupiPaymentModal from '../components/checkout/YoupiPaymentModal';
import { dispatchOrderInvoiceEmail } from '../services/emailInvoiceService';

const generateOrderId = () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `KA-${dateStr}-${randomSuffix}`;
};

const INDIAN_STATES = [
  'Tamil Nadu',
  'Karnataka',
  'Kerala',
  'Andhra Pradesh',
  'Telangana',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'Puducherry',
  'Rajasthan',
  'Uttar Pradesh',
  'West Bengal',
  'Madhya Pradesh',
  'Punjab',
  'Haryana',
  'Bihar',
  'Odisha',
  'Assam',
  'Goa',
  'Other State / UT',
];

const CheckoutPage = () => {
  const { cart, totalItems, totalAmount, clearCart } = useCart();
  const { addOrder } = useStore();
  const navigate = useNavigate();

  // Wizard Step: 1 = Address, 2 = Payment, 3 = Review
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSummaryOpenMobile, setIsSummaryOpenMobile] = useState(false);

  // Promo Code State
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Form Fields
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    house: '',
    street: '',
    landmark: '',
    city: '',
    state: 'Tamil Nadu',
    pinCode: '',
    deliveryNotes: '',
    billingSameAsShipping: true,
    billingFullName: '',
    billingAddress: '',
    billingCity: '',
    billingState: 'Tamil Nadu',
    billingPinCode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('youpi'); // 'youpi' | 'cod'
  const [isYoupiModalOpen, setIsYoupiModalOpen] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState('');
  const [errors, setErrors] = useState({});

  // Calculations
  const shippingFee = 0; // Free delivery
  const finalPayable = Math.max(0, totalAmount - discountAmount + shippingFee);

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  // Promo code validation
  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError('');
    const code = promoCode.trim().toUpperCase();

    if (!code) {
      setPromoError('Please enter a coupon code');
      return;
    }

    if (code === 'KATHIR10' || code === 'FIRST10') {
      const discount = Math.round(totalAmount * 0.1);
      setDiscountAmount(discount);
      setAppliedPromo({ code, label: '10% OFF Special Offer', amount: discount });
      setPromoError('');
    } else if (code === 'FRESH50') {
      const discount = Math.min(50, totalAmount);
      setDiscountAmount(discount);
      setAppliedPromo({ code, label: '₹50 Flat Savings', amount: discount });
      setPromoError('');
    } else {
      setPromoError('Invalid coupon code. Try KATHIR10 or FRESH50');
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setDiscountAmount(0);
    setPromoCode('');
    setPromoError('');
  };

  // Validate Step 1 (Address)
  const validateAddress = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required';
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = 'Please enter at least 3 characters';
    }

    const cleanPhone = formData.phone.replace(/[\s+-]/g, '').slice(-10);
    if (!formData.phone.trim()) {
      newErrors.phone = 'Mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      newErrors.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6-9)';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required to receive your invoice & order receipt';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address (e.g. name@example.com)';
    }

    if (!formData.house.trim()) {
      newErrors.house = 'House / Flat / Building is required';
    }

    if (!formData.street.trim()) {
      newErrors.street = 'Street address / Area is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City / Town is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'Please select your state';
    }

    const cleanPin = formData.pinCode.trim();
    if (!cleanPin) {
      newErrors.pinCode = 'PIN code is required';
    } else if (!/^[1-9]\d{5}$/.test(cleanPin)) {
      newErrors.pinCode = 'Enter a valid 6-digit Indian PIN code';
    }

    if (!formData.billingSameAsShipping) {
      if (!formData.billingFullName.trim()) {
        newErrors.billingFullName = 'Billing full name is required';
      }
      if (!formData.billingAddress.trim()) {
        newErrors.billingAddress = 'Billing address is required';
      }
      if (!formData.billingCity.trim()) {
        newErrors.billingCity = 'Billing city is required';
      }
      if (!formData.billingPinCode.trim() || !/^[1-9]\d{5}$/.test(formData.billingPinCode.trim())) {
        newErrors.billingPinCode = 'Enter valid 6-digit PIN code';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextToPayment = (e) => {
    e.preventDefault();
    if (validateAddress()) {
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextToReview = (e) => {
    e.preventDefault();
    setErrors({});
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Place Order Action
  const handlePlaceOrder = () => {
    if (isSubmitting) return;

    if (!validateAddress()) {
      setStep(1);
      return;
    }

    const orderId = activeOrderId || generateOrderId();
    if (!activeOrderId) setActiveOrderId(orderId);

    // If YouPI Gateway is chosen, open the YouPI Payment Modal!
    if (paymentMethod === 'youpi') {
      setIsYoupiModalOpen(true);
      return;
    }

    // Otherwise Cash on Delivery
    processOrderSubmission({
      orderId,
      paymentMethod: 'Cash on Delivery (COD)',
      paymentStatus: 'Pending On Delivery / Dispatch Verification',
      utrNumber: null,
      gateway: null,
    });
  };

  const handleYoupiPaymentSuccess = (paymentResult) => {
    setIsYoupiModalOpen(false);
    processOrderSubmission({
      orderId: paymentResult.orderId || activeOrderId,
      paymentMethod: 'YouPI Payment Gateway (UPI)',
      paymentStatus: 'PAID (YouPI Verified)',
      utrNumber: paymentResult.utrNumber,
      gateway: 'YouPI-PG v2',
    });
  };

  const processOrderSubmission = ({ orderId, paymentMethod, paymentStatus, utrNumber = null, gateway = null }) => {
    setIsSubmitting(true);
    const now = new Date();

    const orderData = {
      orderId,
      createdAt: now.toISOString(),
      items: cart,
      totalItems,
      subtotal: totalAmount,
      shippingFee,
      discount: discountAmount,
      promoCode: appliedPromo?.code || null,
      finalAmount: finalPayable,
      shippingAddress: {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || 'N/A',
        house: formData.house.trim(),
        street: formData.street.trim(),
        landmark: formData.landmark.trim() || 'None',
        city: formData.city.trim(),
        state: formData.state.trim(),
        pinCode: formData.pinCode.trim(),
        deliveryNotes: formData.deliveryNotes.trim() || 'None',
      },
      billingAddress: formData.billingSameAsShipping
        ? null
        : {
            fullName: formData.billingFullName.trim(),
            address: formData.billingAddress.trim(),
            city: formData.billingCity.trim(),
            state: formData.billingState.trim(),
            pinCode: formData.billingPinCode.trim(),
          },
      paymentMethod,
      paymentStatus,
      utrNumber,
      gateway,
      orderStatus: 'Confirmed',
      emailDispatched: Boolean(formData.email.trim()),
    };

    // Automatically dispatch neat email invoice to customer
    if (orderData.shippingAddress.email && orderData.shippingAddress.email !== 'N/A') {
      dispatchOrderInvoiceEmail(orderData).catch((err) => {
        console.warn('Background invoice dispatch notice:', err);
      });
    }

    // Sync with Admin Store Context & deduct inventory
    try {
      addOrder(orderData);
    } catch (err) {
      console.warn('StoreContext addOrder notice:', err);
    }

    // Store in SessionStorage and append to Order History
    try {
      sessionStorage.setItem('kathir_angadi_last_order', JSON.stringify(orderData));
      const existingHistoryStr = localStorage.getItem('kathir_angadi_order_history');
      const history = existingHistoryStr ? JSON.parse(existingHistoryStr) : [];
      history.unshift(orderData);
      localStorage.setItem('kathir_angadi_order_history', JSON.stringify(history.slice(0, 20)));
    } catch (err) {
      console.warn('Local storage write warning:', err);
    }

    // Preserve cart until successfully submitted, then clear cart
    setTimeout(() => {
      clearCart();
      setIsSubmitting(false);
      navigate('/order-confirmation', { state: { order: orderData }, replace: true });
    }, 600);
  };

  // If cart is empty, show empty state
  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center bg-gray-50">
        <div className="w-20 h-20 bg-emerald-50 text-kathir-green rounded-full flex items-center justify-center mb-4 shadow-sm">
          <ShoppingBag size={36} />
        </div>
        <h1 className="text-2xl font-bold text-kathir-black mb-2">Your Cart is Empty</h1>
        <p className="text-gray-500 max-w-sm mb-6">
          You don't have any items in your cart to checkout. Explore our premium selection of natural dry fruits and farm seeds!
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/shop"
            className="px-6 py-2.5 bg-kathir-green hover:bg-green-900 text-white rounded-xl font-medium transition-colors shadow-sm"
          >
            Browse Products
          </Link>
          <Link
            to="/combos"
            className="px-6 py-2.5 bg-white border border-gray-300 text-kathir-black hover:bg-gray-50 rounded-xl font-medium transition-colors"
          >
            View Special Combos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-4 sm:pt-6 pb-24 md:pb-16 text-kathir-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Link
              to="/cart"
              className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
              aria-label="Back to Cart"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-kathir-black">
                Checkout
              </h1>
              <p className="text-xs sm:text-sm text-gray-500">
                Fresh & pure products direct from Kathir Angadi
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center space-x-2 text-xs font-semibold text-kathir-green bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <ShieldCheck size={16} />
            <span>256-Bit SSL Secured</span>
          </div>
        </div>

        {/* Multi-Step Indicator */}
        <div className="mb-6 bg-white p-3 sm:p-4 rounded-2xl border border-gray-100 shadow-2xs">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {/* Step 1: Address */}
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`flex items-center space-x-2 cursor-pointer focus:outline-hidden ${
                step >= 1 ? 'text-kathir-green font-semibold' : 'text-gray-400'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step > 1
                    ? 'bg-kathir-green text-white'
                    : step === 1
                    ? 'bg-emerald-100 text-kathir-green ring-2 ring-kathir-green'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {step > 1 ? <Check size={14} /> : '1'}
              </span>
              <span className="text-xs sm:text-sm hidden xs:inline">1. Delivery</span>
            </button>

            <div
              className={`flex-1 h-0.5 mx-2 sm:mx-4 transition-colors ${
                step >= 2 ? 'bg-kathir-green' : 'bg-gray-200'
              }`}
            />

            {/* Step 2: Payment */}
            <button
              type="button"
              onClick={() => {
                if (validateAddress()) setStep(2);
              }}
              className={`flex items-center space-x-2 cursor-pointer focus:outline-hidden ${
                step >= 2 ? 'text-kathir-green font-semibold' : 'text-gray-400'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step > 2
                    ? 'bg-kathir-green text-white'
                    : step === 2
                    ? 'bg-emerald-100 text-kathir-green ring-2 ring-kathir-green'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {step > 2 ? <Check size={14} /> : '2'}
              </span>
              <span className="text-xs sm:text-sm hidden xs:inline">2. Payment</span>
            </button>

            <div
              className={`flex-1 h-0.5 mx-2 sm:mx-4 transition-colors ${
                step >= 3 ? 'bg-kathir-green' : 'bg-gray-200'
              }`}
            />

            {/* Step 3: Review */}
            <button
              type="button"
              onClick={() => {
                if (validateAddress() && paymentMethod !== 'online') setStep(3);
              }}
              className={`flex items-center space-x-2 cursor-pointer focus:outline-hidden ${
                step === 3 ? 'text-kathir-green font-semibold' : 'text-gray-400'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step === 3
                    ? 'bg-emerald-100 text-kathir-green ring-2 ring-kathir-green'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                3
              </span>
              <span className="text-xs sm:text-sm hidden xs:inline">3. Review</span>
            </button>
          </div>
        </div>

        {/* Mobile Accordion Toggle for Order Summary */}
        <div className="lg:hidden mb-4 bg-white rounded-xl border border-gray-100 shadow-2xs overflow-hidden">
          <button
            type="button"
            onClick={() => setIsSummaryOpenMobile(!isSummaryOpenMobile)}
            className="w-full px-4 py-3 flex items-center justify-between text-left text-sm font-semibold bg-emerald-50/50 hover:bg-emerald-50 transition-colors"
          >
            <div className="flex items-center space-x-2 text-kathir-green">
              <ShoppingBag size={18} />
              <span>
                {isSummaryOpenMobile ? 'Hide Order Summary' : 'Show Order Summary'} ({totalItems} {totalItems === 1 ? 'item' : 'items'})
              </span>
              {isSummaryOpenMobile ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
            <div className="text-base font-bold text-kathir-black">
              ₹{finalPayable}
            </div>
          </button>

          {isSummaryOpenMobile && (
            <div className="p-4 border-t border-gray-100 space-y-3 bg-white">
              <div className="divide-y divide-gray-100 max-h-60 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.cartItemId} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-lg bg-stone-50 overflow-hidden flex-shrink-0 border border-gray-100">
                        <ProductImagePlaceholder
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="font-semibold text-kathir-black line-clamp-1">{item.name}</div>
                        <div className="text-gray-500">
                          {item.weight} &bull; Qty: {item.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="font-bold text-kathir-green">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-kathir-black">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-medium text-kathir-green">FREE Delivery</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Discount ({appliedPromo?.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-kathir-black pt-2 border-t border-gray-100">
                  <span>Payable Total</span>
                  <span className="text-kathir-green text-base">₹{finalPayable}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Grid: Form (Col 2) + Sticky Order Summary (Col 1) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Checkout Steps Container */}
          <div className="lg:col-span-2 space-y-6">
            {/* STEP 1: DELIVERY ADDRESS */}
            {step === 1 && (
              <form onSubmit={handleNextToPayment} className="bg-white p-5 sm:p-7 rounded-2xl border border-gray-100 shadow-2xs space-y-5">
                <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-kathir-black flex items-center gap-2">
                      <MapPin size={20} className="text-kathir-green" />
                      Delivery Address
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Enter the destination address where you want your fresh dry fruits delivered.
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-emerald-50 text-kathir-green px-2.5 py-1 rounded-full">
                    Step 1 of 3
                  </span>
                </div>

                {/* Personal Information */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-semibold text-gray-700 mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="e.g. Ramesh Kumar"
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border focus:outline-hidden transition-all ${
                          errors.fullName
                            ? 'border-red-400 bg-red-50/20 focus:border-red-500 ring-1 ring-red-400'
                            : 'border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green'
                        }`}
                      />
                    </div>
                    {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-xs font-semibold text-gray-700 mb-1">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="10-digit mobile (e.g. 99651 41173)"
                        maxLength={13}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border focus:outline-hidden transition-all ${
                          errors.phone
                            ? 'border-red-400 bg-red-50/20 focus:border-red-500 ring-1 ring-red-400'
                            : 'border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green'
                        }`}
                      />
                    </div>
                    {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-gray-700 mb-1">
                    Email Address <span className="text-red-500">*</span>{' '}
                    <span className="text-kathir-green font-normal text-[11px]">(To receive your full order invoice & updates)</span>
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g. ramesh@example.com"
                      className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border focus:outline-hidden transition-all ${
                        errors.email
                          ? 'border-red-400 bg-red-50/20 focus:border-red-500 ring-1 ring-red-400'
                          : 'border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green'
                      }`}
                    />
                  </div>
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>

                {/* Address Details */}
                <div className="space-y-4 pt-1">
                  <div>
                    <label htmlFor="house" className="block text-xs font-semibold text-gray-700 mb-1">
                      Flat / House No., Apartment / Building Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="house"
                      name="house"
                      value={formData.house}
                      onChange={handleInputChange}
                      placeholder="e.g. Flat 302, Sri Krishna Residency"
                      className={`w-full px-3 py-2.5 text-sm rounded-xl border focus:outline-hidden transition-all ${
                        errors.house
                          ? 'border-red-400 bg-red-50/20 focus:border-red-500 ring-1 ring-red-400'
                          : 'border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green'
                      }`}
                    />
                    {errors.house && <p className="text-xs text-red-500 mt-1">{errors.house}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="street" className="block text-xs font-semibold text-gray-700 mb-1">
                        Street Address / Locality / Area <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="street"
                        name="street"
                        value={formData.street}
                        onChange={handleInputChange}
                        placeholder="e.g. 5th Cross, Gandhipuram"
                        className={`w-full px-3 py-2.5 text-sm rounded-xl border focus:outline-hidden transition-all ${
                          errors.street
                            ? 'border-red-400 bg-red-50/20 focus:border-red-500 ring-1 ring-red-400'
                            : 'border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green'
                        }`}
                      />
                      {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street}</p>}
                    </div>

                    <div>
                      <label htmlFor="landmark" className="block text-xs font-semibold text-gray-700 mb-1">
                        Landmark <span className="text-gray-400 text-[11px]">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        id="landmark"
                        name="landmark"
                        value={formData.landmark}
                        onChange={handleInputChange}
                        placeholder="e.g. Near Amman Temple, Opposite SBI"
                        className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="city" className="block text-xs font-semibold text-gray-700 mb-1">
                        City / Town <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="e.g. Coimbatore"
                        className={`w-full px-3 py-2.5 text-sm rounded-xl border focus:outline-hidden transition-all ${
                          errors.city
                            ? 'border-red-400 bg-red-50/20 focus:border-red-500 ring-1 ring-red-400'
                            : 'border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green'
                        }`}
                      />
                      {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                    </div>

                    <div>
                      <label htmlFor="state" className="block text-xs font-semibold text-gray-700 mb-1">
                        State <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2.5 text-sm rounded-xl border focus:outline-hidden bg-white transition-all ${
                          errors.state
                            ? 'border-red-400 bg-red-50/20 focus:border-red-500 ring-1 ring-red-400'
                            : 'border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green'
                        }`}
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                    </div>

                    <div>
                      <label htmlFor="pinCode" className="block text-xs font-semibold text-gray-700 mb-1">
                        PIN Code <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="pinCode"
                        name="pinCode"
                        value={formData.pinCode}
                        onChange={handleInputChange}
                        placeholder="6-digit PIN (e.g. 641001)"
                        maxLength={6}
                        className={`w-full px-3 py-2.5 text-sm rounded-xl border focus:outline-hidden transition-all ${
                          errors.pinCode
                            ? 'border-red-400 bg-red-50/20 focus:border-red-500 ring-1 ring-red-400'
                            : 'border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green'
                        }`}
                      />
                      {errors.pinCode && <p className="text-xs text-red-500 mt-1">{errors.pinCode}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="deliveryNotes" className="block text-xs font-semibold text-gray-700 mb-1">
                      Delivery Instructions <span className="text-gray-400 text-[11px]">(Optional)</span>
                    </label>
                    <div className="relative">
                      <FileText size={16} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
                      <input
                        type="text"
                        id="deliveryNotes"
                        name="deliveryNotes"
                        value={formData.deliveryNotes}
                        onChange={handleInputChange}
                        placeholder="e.g. Call before delivery, Leave with security, Ring 2nd bell"
                        className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:border-kathir-green focus:ring-1 focus:ring-kathir-green focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                {/* Billing Address Toggle */}
                <div className="pt-2 border-t border-gray-100">
                  <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      name="billingSameAsShipping"
                      checked={formData.billingSameAsShipping}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-kathir-green rounded border-gray-300 focus:ring-kathir-green"
                    />
                    <span className="text-xs sm:text-sm font-medium text-gray-700">
                      Billing address is same as delivery address
                    </span>
                  </label>

                  {!formData.billingSameAsShipping && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                      <h3 className="text-xs font-bold text-kathir-black uppercase tracking-wider">
                        Billing Details
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Billing Full Name
                          </label>
                          <input
                            type="text"
                            name="billingFullName"
                            value={formData.billingFullName}
                            onChange={handleInputChange}
                            placeholder="Full name for invoice"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-hidden"
                          />
                          {errors.billingFullName && (
                            <p className="text-xs text-red-500 mt-1">{errors.billingFullName}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Billing Address
                          </label>
                          <input
                            type="text"
                            name="billingAddress"
                            value={formData.billingAddress}
                            onChange={handleInputChange}
                            placeholder="Street / Office address"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-hidden"
                          />
                          {errors.billingAddress && (
                            <p className="text-xs text-red-500 mt-1">{errors.billingAddress}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Billing City
                          </label>
                          <input
                            type="text"
                            name="billingCity"
                            value={formData.billingCity}
                            onChange={handleInputChange}
                            placeholder="City"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-hidden"
                          />
                          {errors.billingCity && (
                            <p className="text-xs text-red-500 mt-1">{errors.billingCity}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Billing PIN Code
                          </label>
                          <input
                            type="text"
                            name="billingPinCode"
                            value={formData.billingPinCode}
                            onChange={handleInputChange}
                            placeholder="6-digit PIN"
                            maxLength={6}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white focus:outline-hidden"
                          />
                          {errors.billingPinCode && (
                            <p className="text-xs text-red-500 mt-1">{errors.billingPinCode}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Continue to Payment Button */}
                <div className="pt-4 flex items-center justify-between">
                  <Link
                    to="/cart"
                    className="text-xs sm:text-sm font-semibold text-gray-600 hover:text-kathir-black flex items-center gap-1.5"
                  >
                    <ArrowLeft size={16} /> Return to Cart
                  </Link>

                  <button
                    type="submit"
                    className="px-6 py-3 bg-kathir-green hover:bg-green-900 text-white font-semibold text-sm rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Proceed to Payment</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: PAYMENT METHOD */}
            {step === 2 && (
              <form onSubmit={handleNextToReview} className="bg-white p-5 sm:p-7 rounded-2xl border border-gray-100 shadow-2xs space-y-5">
                <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-kathir-black flex items-center gap-2">
                      <Banknote size={20} className="text-kathir-green" />
                      Select Payment Method
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Choose how you would like to pay for your Kathir Angadi order.
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-emerald-50 text-kathir-green px-2.5 py-1 rounded-full">
                    Step 2 of 3
                  </span>
                </div>

                {errors.payment && (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-800">
                    <AlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>{errors.payment}</span>
                  </div>
                )}

                {/* Payment Options */}
                <div className="space-y-3.5">
                  {/* Option 1: YouPI-PG (Instant UPI & QR Code) - RECOMMENDED */}
                  <label
                    className={`block p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                      paymentMethod === 'youpi'
                        ? 'border-kathir-green bg-emerald-50/40 shadow-xs'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="youpi"
                          checked={paymentMethod === 'youpi'}
                          onChange={() => {
                            setPaymentMethod('youpi');
                            setErrors({});
                          }}
                          className="mt-1 w-4 h-4 text-kathir-green focus:ring-kathir-green"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm sm:text-base text-kathir-black flex items-center gap-1.5">
                              <Zap size={16} className="text-amber-500 fill-amber-400" />
                              YouPI Payment Gateway (UPI, GPay, PhonePe, QR)
                            </span>
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-kathir-green rounded-full uppercase tracking-wider">
                              0% Fee &bull; Direct Bank
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                            Fast & zero-commission payment powered by <strong>YouPI-PG V2</strong>. Supports instant dynamic vector QR code and 1-tap app switchers for Google Pay, PhonePe, Paytm, and CRED.
                          </p>

                          <div className="mt-3 p-3 bg-white rounded-xl border border-gray-200 space-y-2 text-xs">
                            <div className="flex items-center justify-between text-gray-700">
                              <span className="text-gray-500">Merchant VPA:</span>
                              <span className="font-mono font-bold text-kathir-black bg-gray-100 px-2 py-0.5 rounded-md select-all">
                                9842555486@pthdfc
                              </span>
                            </div>
                            <div className="flex items-center space-x-1.5 text-[11px] text-gray-500">
                              <Smartphone size={13} className="text-kathir-green flex-shrink-0" />
                              <span>Supported: Google Pay, PhonePe, Paytm, BHIM, CRED</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 flex-shrink-0">
                        <Zap size={22} className="fill-amber-400" />
                      </div>
                    </div>
                  </label>

                  {/* Option 2: Cash on Delivery (COD) */}
                  <label
                    className={`block p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-kathir-green bg-emerald-50/40 shadow-xs'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cod"
                          checked={paymentMethod === 'cod'}
                          onChange={() => {
                            setPaymentMethod('cod');
                            setErrors({});
                          }}
                          className="mt-1 w-4 h-4 text-kathir-green focus:ring-kathir-green"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-sm sm:text-base text-kathir-black">
                              Cash on Delivery (COD)
                            </span>
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-kathir-green rounded-full uppercase tracking-wider">
                              Doorstep Payment
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">
                            Pay safely in cash or scan delivery partner's UPI QR when your order arrives at your doorstep.
                          </p>
                          <div className="mt-2 flex items-center space-x-2 text-[11px] text-kathir-green font-semibold">
                            <CheckCircle2 size={14} />
                            <span>Zero extra handling fees &bull; 100% Genuine pack guarantee</span>
                          </div>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-kathir-green flex-shrink-0">
                        <Truck size={20} />
                      </div>
                    </div>
                  </label>
                </div>

                {/* Security and Privacy Assurance Box */}
                <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 flex items-start space-x-3 text-xs text-emerald-950">
                  <Lock size={20} className="text-kathir-green flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-kathir-green text-xs sm:text-sm">
                      Truthful Security & Privacy Commitment
                    </h4>
                    <p className="mt-0.5 text-gray-600 leading-relaxed text-[11px] sm:text-xs">
                      Kathir Angadi strictly never asks for or stores your sensitive banking credentials, card CVVs, or UPI PINs. All transactions and addresses are handled with encrypted integrity.
                    </p>
                  </div>
                </div>

                {/* Step 2 Actions */}
                <div className="pt-4 flex items-center justify-between border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs sm:text-sm font-semibold text-gray-600 hover:text-kathir-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Back to Address
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-3 bg-kathir-green hover:bg-green-900 text-white font-semibold text-sm rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Review Order</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: ORDER REVIEW & PLACE ORDER */}
            {step === 3 && (
              <div className="bg-white p-5 sm:p-7 rounded-2xl border border-gray-100 shadow-2xs space-y-6">
                <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-kathir-black flex items-center gap-2">
                      <ShieldCheck size={20} className="text-kathir-green" />
                      Final Order Review
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Verify your delivery details and order items before final confirmation.
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-emerald-50 text-kathir-green px-2.5 py-1 rounded-full">
                    Step 3 of 3
                  </span>
                </div>

                {/* Delivery & Payment Details Card */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                  {/* Delivery Address Card */}
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-gray-500 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <MapPin size={14} className="text-kathir-green" /> Delivery Details
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-kathir-green font-semibold hover:underline flex items-center gap-1 text-xs cursor-pointer"
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="font-bold text-kathir-black text-sm sm:text-base">
                        {formData.fullName}
                      </div>
                      <div className="text-gray-600 mt-1 leading-relaxed">
                        {formData.house}, {formData.street}
                        {formData.landmark && <div>Landmark: {formData.landmark}</div>}
                        <div>
                          {formData.city}, {formData.state} - <span className="font-semibold text-kathir-black">{formData.pinCode}</span>
                        </div>
                      </div>
                      <div className="mt-2 text-gray-700 flex items-center gap-1.5 font-medium">
                        <Phone size={13} className="text-kathir-green" /> {formData.phone}
                      </div>
                      {formData.email && (
                        <div className="text-gray-500 text-xs mt-0.5">{formData.email}</div>
                      )}
                      {formData.deliveryNotes && (
                        <div className="mt-2 p-2 bg-white rounded-lg border border-gray-200 text-xs text-gray-600">
                          <span className="font-semibold text-kathir-black">Note:</span> {formData.deliveryNotes}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment Details Card */}
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-gray-500 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <Banknote size={14} className="text-kathir-green" /> Payment Method
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="text-kathir-green font-semibold hover:underline flex items-center gap-1 text-xs cursor-pointer"
                        >
                          <Edit3 size={12} /> Change
                        </button>
                      </div>
                      <div className="font-bold text-kathir-black text-sm sm:text-base flex items-center gap-2">
                        {paymentMethod === 'youpi' ? (
                          <>
                            <Zap size={18} className="text-amber-500 fill-amber-400" />
                            <span>YouPI Payment Gateway (UPI)</span>
                          </>
                        ) : (
                          <>
                            <Banknote size={18} className="text-kathir-green" />
                            <span>Cash on Delivery (COD)</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                        {paymentMethod === 'youpi'
                          ? 'Zero-Fee Direct Bank Settlement • Scan Vector QR or 1-Tap GPay/PhonePe • 9842555486@pthdfc'
                          : 'Pay when courier arrives at your address. Pay with cash or UPI QR.'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-200 text-xs flex items-center justify-between">
                      <span className="text-gray-500">Order Security:</span>
                      <span className="font-semibold text-kathir-green flex items-center gap-1">
                        <Lock size={12} /> Verified & Encrypted
                      </span>
                    </div>
                  </div>
                </div>

                {/* Items Summary Table in Review */}
                <div className="border border-gray-100 rounded-2xl overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2.5 text-xs font-bold text-gray-600 uppercase tracking-wider flex justify-between">
                    <span>Selected Products ({totalItems} items)</span>
                    <Link to="/cart" className="text-kathir-green font-semibold lowercase hover:underline">
                      modify cart
                    </Link>
                  </div>
                  <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                    {cart.map((item) => (
                      <div key={item.cartItemId} className="p-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-14 h-14 rounded-xl bg-stone-50 overflow-hidden flex-shrink-0 border border-gray-100">
                            <ProductImagePlaceholder
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-semibold text-kathir-black text-sm">{item.name}</div>
                            <div className="flex items-center space-x-2 text-xs text-gray-500 mt-0.5">
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-kathir-green font-semibold">
                                {item.weight}
                              </span>
                              <span>₹{item.price} &times; {item.quantity}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right font-bold text-kathir-green text-sm sm:text-base">
                          ₹{item.price * item.quantity}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Final Submission Section */}
                <div className="pt-4 border-t border-gray-100 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft size={16} /> Edit Details
                    </button>

                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      disabled={isSubmitting}
                      className="w-full sm:w-auto px-8 py-3.5 bg-kathir-green hover:bg-green-900 text-white font-bold text-sm sm:text-base rounded-xl shadow-md flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Processing Your Order...</span>
                        </>
                      ) : paymentMethod === 'youpi' ? (
                        <>
                          <Zap size={18} className="text-amber-400 fill-amber-400" />
                          <span>Proceed to YouPI Payment &bull; ₹{finalPayable}</span>
                        </>
                      ) : (
                        <>
                          <Lock size={18} />
                          <span>Place Order &bull; ₹{finalPayable}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-center text-[11px] text-gray-400">
                    By clicking "Place Order", you agree to receive order notifications and delivery communication from Kathir Angadi.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Order Summary Sidebar (Desktop) */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-2xs sticky top-24 space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="font-bold text-kathir-black text-base flex items-center gap-2">
                  <ShoppingBag size={18} className="text-kathir-green" />
                  Order Summary
                </h3>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-semibold">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'}
                </span>
              </div>

              {/* Items scroll list */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1 divide-y divide-gray-50">
                {cart.map((item) => (
                  <div key={item.cartItemId} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-stone-50 overflow-hidden flex-shrink-0 border border-gray-100">
                        <ProductImagePlaceholder
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="font-semibold text-kathir-black line-clamp-1">{item.name}</div>
                        <div className="text-gray-500 mt-0.5">
                          <span className="font-medium text-kathir-green">{item.weight}</span> &bull; Qty: {item.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="font-bold text-kathir-black text-right">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Code Section */}
              <form onSubmit={handleApplyPromo} className="pt-2 border-t border-gray-100">
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Coupon / Promo Code
                </label>
                {appliedPromo ? (
                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-kathir-green">{appliedPromo.code}</span>
                      <p className="text-[11px] text-emerald-700">{appliedPromo.label}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-xs text-red-500 font-semibold hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="e.g. KATHIR10"
                      className="flex-1 px-3 py-2 text-xs uppercase rounded-xl border border-gray-200 focus:border-kathir-green focus:outline-hidden"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 bg-kathir-black hover:bg-gray-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {promoError && <p className="text-[11px] text-red-500 mt-1">{promoError}</p>}
                {!appliedPromo && (
                  <p className="text-[10px] text-gray-400 mt-1">
                    Try <strong>KATHIR10</strong> for 10% off your order
                  </p>
                )}
              </form>

              {/* Price Breakdown */}
              <div className="space-y-2.5 pt-3 border-t border-gray-100 text-xs sm:text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-kathir-black">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charges</span>
                  <span className="font-semibold text-kathir-green">FREE</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Applicable GST</span>
                  <span className="text-gray-500 font-medium text-xs">Included in Price</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Discount ({appliedPromo?.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
              </div>

              {/* Final Amount */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Total Payable
                  </span>
                  <span className="text-[11px] text-gray-400">All taxes included</span>
                </div>
                <div className="text-2xl font-black text-kathir-green">
                  ₹{finalPayable}
                </div>
              </div>

              {/* Delivery Guarantee Card */}
              <div className="p-3 bg-stone-50 rounded-xl border border-gray-100 space-y-1.5 text-xs text-gray-600">
                <div className="flex items-center space-x-1.5 font-semibold text-kathir-black">
                  <Truck size={14} className="text-kathir-green" />
                  <span>Prompt Doorstep Delivery</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-tight">
                  Handpicked & packed in airtight freshness pouches within 24 hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* YouPI-PG Gateway Modal */}
      {isYoupiModalOpen && (
        <YoupiPaymentModal
          isOpen={isYoupiModalOpen}
          onClose={() => setIsYoupiModalOpen(false)}
          amount={finalPayable}
          orderId={activeOrderId}
          customerDetails={{
            fullName: formData.fullName,
            phone: formData.phone,
            email: formData.email,
          }}
          onPaymentSuccess={handleYoupiPaymentSuccess}
        />
      )}
    </div>
  );
};

export default CheckoutPage;
