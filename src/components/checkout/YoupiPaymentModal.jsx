import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  Smartphone,
  QrCode,
  ArrowRight,
  Lock,
} from 'lucide-react';
import {
  YOUPI_CONFIG,
  buildUpiUri,
  getUpiAppIntents,
  generateYoupiQrCode,
  validateUtr,
  verifyYoupiPayment,
} from '../../services/youpiService';

const YoupiPaymentModal = ({
  isOpen,
  onClose,
  amount,
  orderId,
  customerDetails,
  onPaymentSuccess,
}) => {
  const [timeLeft, setTimeLeft] = useState(YOUPI_CONFIG.timeoutSeconds);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedAmt, setCopiedAmt] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [utrError, setUtrError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('qr'); // 'qr' | 'apps'

  // Build UPI URI & Intents
  const upiUri = buildUpiUri({ amount, orderId });
  const appIntents = getUpiAppIntents({ upiUri, amount, orderId });

  // Generate QR code on open
  useEffect(() => {
    let isMounted = true;
    if (isOpen && upiUri) {
      generateYoupiQrCode(upiUri).then((url) => {
        if (isMounted) setQrCodeUrl(url);
      });
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen, upiUri]);

  // Countdown Timer
  useEffect(() => {
    if (!isOpen || verificationSuccess) return;

    if (timeLeft <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, timeLeft, verificationSuccess]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isTimeCritical = timeLeft < 60 && timeLeft > 0;
  const isExpired = timeLeft === 0;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(YOUPI_CONFIG.merchantVpa);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleCopyAmount = () => {
    navigator.clipboard.writeText(String(amount));
    setCopiedAmt(true);
    setTimeout(() => setCopiedAmt(false), 2000);
  };

  const handleVerifyPayment = async (e) => {
    e.preventDefault();
    setUtrError('');

    if (utrNumber.trim() && !validateUtr(utrNumber)) {
      setUtrError('Please enter a valid 12-digit numeric UTR / Reference number from your UPI app receipt.');
      return;
    }

    setIsVerifying(true);

    try {
      const generatedUtr = utrNumber.trim() || `YOUPI${Date.now().toString().slice(-8)}`;
      const result = await verifyYoupiPayment({
        orderId,
        amount,
        utr: generatedUtr,
      });

      if (result.success) {
        setVerificationSuccess(true);
        setTimeout(() => {
          onPaymentSuccess({
            paymentMethod: 'YouPI Payment Gateway (UPI)',
            utrNumber: generatedUtr,
            amount,
            orderId,
          });
        }, 1000);
      }
    } catch (err) {
      setUtrError(err.message || 'Payment verification failed. Please try again.');
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-900/10 overflow-hidden flex flex-col max-h-[92vh]">
        {/* YouPI Gateway Header */}
        <div className="bg-gradient-to-r from-emerald-950 via-kathir-green to-emerald-900 text-white p-4 sm:p-5 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 text-emerald-200 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close YouPI Gateway"
          >
            <X size={20} />
          </button>

          <div className="flex items-center space-x-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-400 text-emerald-950 font-black text-xs flex items-center justify-center shadow-xs">
              ⚡
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold tracking-wide text-sm sm:text-base">
                  YOUPI-PG
                </span>
                <span className="px-2 py-0.2 bg-white/20 text-emerald-100 text-[10px] font-bold rounded-full uppercase tracking-wider">
                  0% Fee Gateway
                </span>
              </div>
              <p className="text-[11px] text-emerald-200">
                Direct P2P Settlement &bull; Powered by YouPI Gateway V2
              </p>
            </div>
          </div>

          {/* Amount & Order Bar */}
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-emerald-200 uppercase tracking-wider block">
                Total Payable Amount
              </span>
              <span className="text-2xl sm:text-3xl font-black text-white">
                ₹{amount}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-emerald-200 uppercase tracking-wider block">
                Order Reference
              </span>
              <span className="text-xs font-mono font-bold text-amber-300 bg-white/10 px-2 py-0.5 rounded-md">
                {orderId}
              </span>
              {customerDetails?.fullName && (
                <span className="block text-[10px] text-emerald-200 mt-0.5 truncate max-w-[140px] text-right">
                  Billed to: {customerDetails.fullName}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Dual Countdown Timer Bar */}
        <div
          className={`px-4 py-2 border-b flex items-center justify-between text-xs font-semibold ${
            isExpired
              ? 'bg-red-50 border-red-200 text-red-700'
              : isTimeCritical
              ? 'bg-amber-50 border-amber-200 text-amber-800 animate-pulse'
              : 'bg-emerald-50 border-emerald-100 text-kathir-green'
          }`}
        >
          <div className="flex items-center space-x-1.5">
            <Clock size={14} />
            <span>
              {isExpired ? 'Session Expired' : `Payment Window: ${formattedTime}`}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 text-[11px]">
            <ShieldCheck size={14} />
            <span>NPCI UPI Protected</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {verificationSuccess ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-16 h-16 bg-emerald-100 text-kathir-green rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50 animate-bounce">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="text-xl font-bold text-kathir-black">
                Payment Verified by YouPI!
              </h3>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                Your transaction has been confirmed on UPI rails. Confirming order dispatch...
              </p>
            </div>
          ) : isExpired ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-lg font-bold text-kathir-black">
                Payment Session Expired
              </h3>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                The 5-minute YouPI security window elapsed. Please restart your payment session.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-kathir-green text-white font-semibold text-xs rounded-xl"
              >
                Return to Checkout
              </button>
            </div>
          ) : (
            <>
              {/* Desktop / Mobile Segmented Tabs */}
              <div className="flex rounded-xl bg-gray-100 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab('qr')}
                  className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'qr'
                      ? 'bg-white text-kathir-black shadow-2xs font-bold'
                      : 'text-gray-500 hover:text-kathir-black'
                  }`}
                >
                  <QrCode size={14} />
                  <span>Scan Vector QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('apps')}
                  className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'apps'
                      ? 'bg-white text-kathir-black shadow-2xs font-bold'
                      : 'text-gray-500 hover:text-kathir-black'
                  }`}
                >
                  <Smartphone size={14} />
                  <span>1-Tap UPI Apps</span>
                </button>
              </div>

              {/* TAB 1: VECTOR QR CODE */}
              {activeTab === 'qr' && (
                <div className="flex flex-col items-center justify-center py-2 space-y-3">
                  <div className="p-3 bg-white rounded-2xl border-2 border-emerald-100 shadow-sm relative group">
                    {qrCodeUrl ? (
                      <img
                        src={qrCodeUrl}
                        alt="YouPI UPI Payment QR Code"
                        className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
                      />
                    ) : (
                      <div className="w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center bg-gray-50 text-gray-400">
                        Generating Dynamic QR...
                      </div>
                    )}
                    <div className="text-center mt-1">
                      <span className="text-[10px] text-gray-500 font-semibold tracking-wider uppercase">
                        Scan with Any UPI App
                      </span>
                    </div>
                  </div>

                  {/* Payee VPA Pill */}
                  <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-mono font-bold text-kathir-green">
                    <span className="text-[10px] uppercase font-sans font-semibold text-emerald-800">
                      UPI ID:
                    </span>
                    <span className="select-all">{YOUPI_CONFIG.merchantVpa}</span>
                  </div>

                  <p className="text-[11px] text-gray-500 text-center max-w-xs">
                    Scan with GPay, PhonePe, Paytm, or BHIM &bull; Approve payment of <strong>₹{amount}</strong> to <strong>{YOUPI_CONFIG.merchantVpa}</strong>
                  </p>

                  {/* Copy Quick Actions */}
                  <div className="w-full grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-[11px] font-semibold text-gray-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedUpi ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                      <span>{copiedUpi ? 'UPI ID Copied!' : 'Copy UPI ID'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyAmount}
                      className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-[11px] font-semibold text-gray-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedAmt ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                      <span>{copiedAmt ? 'Amount Copied!' : `Copy ₹${amount}`}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: 1-TAP MOBILE UPI APPS */}
              {activeTab === 'apps' && (
                <div className="space-y-2.5 py-1">
                  <p className="text-xs text-gray-600 text-center mb-2">
                    Click any UPI application below to open and pay instantly:
                  </p>

                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Google Pay */}
                    <a
                      href={appIntents.gpay}
                      className="p-3 rounded-xl border border-gray-200 hover:border-kathir-green hover:bg-emerald-50/40 flex items-center space-x-2.5 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center flex-shrink-0">
                        G
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-bold text-kathir-black group-hover:text-kathir-green">
                          Google Pay
                        </div>
                        <div className="text-[10px] text-gray-400">1-Tap Direct</div>
                      </div>
                    </a>

                    {/* PhonePe */}
                    <a
                      href={appIntents.phonepe}
                      className="p-3 rounded-xl border border-gray-200 hover:border-kathir-green hover:bg-emerald-50/40 flex items-center space-x-2.5 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 font-black text-xs flex items-center justify-center flex-shrink-0">
                        Pe
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-bold text-kathir-black group-hover:text-kathir-green">
                          PhonePe
                        </div>
                        <div className="text-[10px] text-gray-400">1-Tap Direct</div>
                      </div>
                    </a>

                    {/* Paytm */}
                    <a
                      href={appIntents.paytm}
                      className="p-3 rounded-xl border border-gray-200 hover:border-kathir-green hover:bg-emerald-50/40 flex items-center space-x-2.5 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 font-black text-xs flex items-center justify-center flex-shrink-0">
                        Py
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-bold text-kathir-black group-hover:text-kathir-green">
                          Paytm UPI
                        </div>
                        <div className="text-[10px] text-gray-400">1-Tap Direct</div>
                      </div>
                    </a>

                    {/* BHIM / CRED */}
                    <a
                      href={appIntents.generic}
                      className="p-3 rounded-xl border border-gray-200 hover:border-kathir-green hover:bg-emerald-50/40 flex items-center space-x-2.5 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 font-black text-xs flex items-center justify-center flex-shrink-0">
                        UPI
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-bold text-kathir-black group-hover:text-kathir-green">
                          BHIM / Cred
                        </div>
                        <div className="text-[10px] text-gray-400">Any UPI App</div>
                      </div>
                    </a>
                  </div>
                </div>
              )}

              {/* UTR / Reference Number Verification Form */}
              <form onSubmit={handleVerifyPayment} className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="utrNumber" className="block text-xs font-bold text-kathir-black">
                    Confirm UPI Payment (12-Digit UTR)
                  </label>
                  <span className="text-[10px] text-gray-500 font-medium">
                    From app receipt
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    id="utrNumber"
                    value={utrNumber}
                    onChange={(e) => {
                      setUtrNumber(e.target.value);
                      setUtrError('');
                    }}
                    placeholder="e.g. 429381029481 (12 digits)"
                    maxLength={14}
                    className="flex-1 px-3 py-2 text-xs font-mono rounded-xl border border-gray-200 bg-white focus:border-kathir-green focus:outline-hidden"
                  />
                  <button
                    type="submit"
                    disabled={isVerifying}
                    className="px-4 py-2 bg-kathir-green hover:bg-green-900 text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    {isVerifying ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify & Confirm</span>
                        <ArrowRight size={13} />
                      </>
                    )}
                  </button>
                </div>
                {utrError && <p className="text-[11px] text-red-500">{utrError}</p>}
                <p className="text-[10px] text-gray-400">
                  After paying in your UPI app, enter the 12-digit UTR/Ref number above or click "Verify & Confirm" to validate order automatically.
                </p>
              </form>

              {/* Security Banner */}
              <div className="p-2.5 bg-emerald-50/70 rounded-xl border border-emerald-100 flex items-center space-x-2 text-[11px] text-emerald-950">
                <Lock size={14} className="text-kathir-green flex-shrink-0" />
                <span>
                  Zero aggregator commissions. 100% peer-to-peer bank transfer to Kathir Angadi.
                </span>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer with YouPI Repository Reference */}
        <div className="p-3 bg-stone-50 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
          <div className="flex items-center space-x-1.5">
            <span className="font-semibold text-kathir-black">Gateway:</span>
            <span>YouPI-PG v2 Self-Hosted</span>
          </div>

          <a
            href="https://github.com/youpi-pg/YouPI-PG"
            target="_blank"
            rel="noopener noreferrer"
            className="text-kathir-green hover:underline flex items-center space-x-1 font-medium"
          >
            <span>YouPI GitHub</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default YoupiPaymentModal;
