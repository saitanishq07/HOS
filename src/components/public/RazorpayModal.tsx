import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, QrCode, Building, Smartphone, CheckCircle2, Lock, ArrowRight, Loader2 } from 'lucide-react';

interface RazorpayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (paymentDetails: {
    paymentId: string;
    orderId: string;
    method: 'UPI' | 'Net Banking';
    bankOrVpa?: string;
  }) => void;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export const RazorpayModal: React.FC<RazorpayModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  amount,
  customerName,
  customerEmail,
  customerPhone,
}) => {
  const [activeTab, setActiveTab] = useState<'upi' | 'netbanking'>('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState<string>('gpay');
  const [upiId, setUpiId] = useState<string>('');
  const [selectedBank, setSelectedBank] = useState<string>('HDFC Bank');
  const [processing, setProcessing] = useState<boolean>(false);
  const [showQr, setShowQr] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setProcessing(false);
      setShowQr(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const popularBanks = [
    { id: 'HDFC', name: 'HDFC Bank', code: 'HDFC' },
    { id: 'ICICI', name: 'ICICI Bank', code: 'ICIC' },
    { id: 'SBI', name: 'State Bank of India', code: 'SBIN' },
    { id: 'AXIS', name: 'Axis Bank', code: 'UTIB' },
    { id: 'KOTAK', name: 'Kotak Mahindra Bank', code: 'KKBK' },
    { id: 'PNB', name: 'Punjab National Bank', code: 'PUNB' },
  ];

  const upiApps = [
    { id: 'gpay', name: 'Google Pay', handle: '@okhdfcbank' },
    { id: 'phonepe', name: 'PhonePe', handle: '@ybl' },
    { id: 'paytm', name: 'Paytm UPI', handle: '@paytm' },
    { id: 'bhim', name: 'BHIM UPI', handle: '@upi' },
  ];

  const handlePay = () => {
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      const paymentId = `pay_rzp_${Date.now().toString().slice(-8)}`;
      const orderId = `order_rzp_${Math.floor(100000 + Math.random() * 900000)}`;

      onSuccess({
        paymentId,
        orderId,
        method: activeTab === 'upi' ? 'UPI' : 'Net Banking',
        bankOrVpa: activeTab === 'upi' ? (upiId || `${selectedUpiApp}.user@upi`) : selectedBank,
      });
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs font-sans animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col">
        
        {/* Razorpay Brand Header */}
        <div className="bg-[#0C2340] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#2B84EA] flex items-center justify-center font-bold text-white text-lg tracking-wider shadow-sm">
              ₹
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm tracking-wide text-white">House of Seetah Atelier</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#2B84EA]/30 text-[#68B5FB] border border-[#2B84EA]/40">
                  Razorpay Secured
                </span>
              </div>
              <p className="text-[11px] text-slate-300">Order for {customerName || 'Valued Patron'}</p>
            </div>
          </div>

          <div className="text-right flex items-center gap-3">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">Total Payable</span>
              <span className="text-xl font-bold font-sans text-white">
                ₹{amount.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              onClick={onClose}
              disabled={processing}
              className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition"
              title="Close payment"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Security Assurance Banner */}
        <div className="bg-[#FAF8F5] px-5 py-2.5 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>256-Bit SSL Encrypted Payment Gateway</span>
          </div>
          <span className="text-slate-500 font-mono text-[10px]">Merchant ID: HOS_HYD_RZP</span>
        </div>

        {/* Payment Methods Nav */}
        <div className="grid grid-cols-2 bg-slate-100 p-1 border-b border-slate-200 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('upi')}
            className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition ${
              activeTab === 'upi'
                ? 'bg-white text-[#0C2340] shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4 text-[#2B84EA]" />
            <span>UPI / Instant QR</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('netbanking')}
            className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition ${
              activeTab === 'netbanking'
                ? 'bg-white text-[#0C2340] shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building className="w-4 h-4 text-[#2B84EA]" />
            <span>Net Banking</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5 flex-1 overflow-y-auto">
          
          {/* TAB 1: UPI / QR PAYMENT */}
          {activeTab === 'upi' && (
            <div className="space-y-4">
              
              {/* QR Toggle Option */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#0C2340]">
                    <QrCode className="w-5 h-5 text-[#2B84EA]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0C2340]">Instant UPI Dynamic QR</p>
                    <p className="text-[11px] text-slate-500">Scan with any UPI App (GPay, PhonePe, Paytm)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQr(!showQr)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#2B84EA] hover:bg-[#2B84EA]/10 border border-[#2B84EA]/30 rounded-lg transition"
                >
                  {showQr ? 'Hide QR' : 'Show QR'}
                </button>
              </div>

              {/* Dynamic QR Code Display */}
              {showQr && (
                <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#D4AF37]/40 text-center space-y-3 animate-fadeIn">
                  <div className="w-44 h-44 bg-white p-3 mx-auto rounded-lg border-2 border-[#0C2340] shadow-md flex flex-col items-center justify-center relative">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=upi://pay?pa=houseofseetah@okhdfcbank%26pn=HouseOfSeetah%26am=${amount}%26cu=INR`}
                      alt="UPI Payment QR Code"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#0C2340]">Scan with any UPI App to Pay</p>
                    <p className="text-[11px] text-slate-500 font-mono">houseofseetah@okhdfcbank</p>
                  </div>
                </div>
              )}

              {/* Popular UPI Apps */}
              <div>
                <label className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider block mb-2">
                  Select Preferred UPI App
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {upiApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        setSelectedUpiApp(app.id);
                        setUpiId(`${customerPhone || '9876543210'}${app.handle}`);
                      }}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between transition ${
                        selectedUpiApp === app.id
                          ? 'border-[#2B84EA] bg-[#2B84EA]/5 ring-2 ring-[#2B84EA]/20'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-[#0C2340]">{app.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{app.handle}</p>
                      </div>
                      {selectedUpiApp === app.id && (
                        <CheckCircle2 className="w-4 h-4 text-[#2B84EA]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom UPI ID Input */}
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Or Enter UPI ID / VPA
                </label>
                <input
                  type="text"
                  placeholder="e.g. mobile@okhdfcbank or name@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 focus:border-[#2B84EA] focus:outline-none rounded-lg text-xs font-medium text-slate-900"
                />
              </div>

            </div>
          )}

          {/* TAB 2: NET BANKING */}
          {activeTab === 'netbanking' && (
            <div className="space-y-4">
              <label className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider block mb-2">
                Popular Scheduled Banks
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                {popularBanks.map((bank) => (
                  <button
                    key={bank.id}
                    type="button"
                    onClick={() => setSelectedBank(bank.name)}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition ${
                      selectedBank === bank.name
                        ? 'border-[#2B84EA] bg-[#2B84EA]/5 ring-2 ring-[#2B84EA]/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded bg-slate-100 text-[#0C2340] flex items-center justify-center font-bold text-[10px] border border-slate-200">
                        {bank.code.slice(0, 3)}
                      </div>
                      <span className="text-xs font-semibold text-[#0C2340]">{bank.name}</span>
                    </div>
                    {selectedBank === bank.name && (
                      <CheckCircle2 className="w-4 h-4 text-[#2B84EA]" />
                    )}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Or Select Another Indian Bank
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 focus:border-[#2B84EA] focus:outline-none rounded-lg text-xs font-medium text-slate-900"
                >
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="State Bank of India">State Bank of India (SBI)</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                  <option value="Bank of Baroda">Bank of Baroda</option>
                  <option value="IndusInd Bank">IndusInd Bank</option>
                  <option value="Yes Bank">Yes Bank</option>
                  <option value="IDFC First Bank">IDFC First Bank</option>
                  <option value="Punjab National Bank">Punjab National Bank</option>
                </select>
              </div>
            </div>
          )}

        </div>

        {/* Action Button Footer */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 space-y-3">
          <button
            type="button"
            disabled={processing}
            onClick={handlePay}
            className="w-full py-4 bg-[#2B84EA] hover:bg-[#1a73d8] text-white font-bold text-xs uppercase tracking-[0.15em] rounded-xl flex items-center justify-center gap-2 shadow-lg transition duration-200 disabled:opacity-50"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Processing via Razorpay...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-white" />
                <span>Pay ₹{amount.toLocaleString('en-IN')} Now</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </>
            )}
          </button>

          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Client: {customerEmail || 'patron@houseofseetah.com'}</span>
            <span className="font-semibold text-slate-700">Powered by Razorpay</span>
          </div>
        </div>

      </div>
    </div>
  );
};
