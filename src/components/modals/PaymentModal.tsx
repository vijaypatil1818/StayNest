import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { RentInvoice } from '../../types';
import { rentPaymentService } from '../../services/rentPaymentService';
import { QrCode, CreditCard, Building2, CheckCircle2, ShieldCheck, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: RentInvoice | null;
  onPaymentSuccess?: (invoice: RentInvoice) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  invoice,
  onPaymentSuccess,
}) => {
  const [method, setMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [upiId, setUpiId] = useState('rahul.patil@okaxis');
  const [bank, setBank] = useState('HDFC Bank');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8920');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('883');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedInvoice, setCompletedInvoice] = useState<RentInvoice | null>(null);

  if (!invoice) return null;

  const handlePay = async () => {
    setIsProcessing(true);
    setErrorMessage(null);

    const txRef =
      method === 'UPI'
        ? `UPI/${Math.floor(100000000000 + Math.random() * 900000000000)}/AXIS`
        : method === 'Card'
        ? `CARD/TXN${Math.floor(100000 + Math.random() * 900000)}`
        : `NETB/${Math.floor(10000000 + Math.random() * 90000000)}/${bank.substring(0, 4).toUpperCase()}`;

    try {
      const updated = await rentPaymentService.recordPayment(invoice.id, {
        amount: invoice.pendingAmount,
        paymentMethod: method,
        transactionReference: txRef,
      });

      setIsProcessing(false);
      setIsSuccess(true);
      if (updated) {
        setCompletedInvoice(updated);
        if (onPaymentSuccess) onPaymentSuccess(updated);
      }
    } catch (err: any) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'Payment processing failed. Please check your credentials or contact administrator.');
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setIsProcessing(false);
    setErrorMessage(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleResetAndClose}
      title={isSuccess ? 'Payment Successful!' : 'Secure Rent Checkout'}
      subtitle={
        isSuccess
          ? `Receipt #${completedInvoice?.invoiceNumber || invoice.invoiceNumber} generated`
          : `Invoice #${invoice.invoiceNumber} • ${invoice.pgName} (${invoice.roomNumber})`
      }
      maxWidth="md"
    >
      {isSuccess ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <h4 className="text-xl font-bold text-slate-900">
              ₹{invoice.pendingAmount.toLocaleString('en-IN')} Paid Successfully
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              Transaction Ref: <span className="font-mono font-medium text-slate-700">{completedInvoice?.transactionRef}</span>
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-4 text-left text-xs space-y-2 text-slate-600">
            <div className="flex justify-between">
              <span>Paid For:</span>
              <span className="font-semibold text-slate-900">{invoice.month} {invoice.year} Rent</span>
            </div>
            <div className="flex justify-between">
              <span>Tenant:</span>
              <span className="font-medium text-slate-900">{invoice.tenantName}</span>
            </div>
            <div className="flex justify-between">
              <span>Room:</span>
              <span className="font-medium text-slate-900">{invoice.roomNumber} ({invoice.pgName})</span>
            </div>
            <div className="flex justify-between">
              <span>Payment Mode:</span>
              <span className="font-medium text-slate-900">{method}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-emerald-700 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>Instant notification sent to PG Owner & Tenant Dashboard</span>
          </div>

          <button
            onClick={handleResetAndClose}
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors shadow-xs"
          >
            Done & Return to Invoices
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Payment Failed</p>
                <p className="text-[11px] text-red-600 mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Bill Summary */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2.5">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Base Monthly Rent</span>
              <span>₹{invoice.rentAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Maintenance Charges</span>
              <span>₹{invoice.maintenanceAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Electricity & Utility</span>
              <span>₹{invoice.electricityAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
              <span>Total Payable</span>
              <span className="text-indigo-600">₹{invoice.pendingAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wider">
              Choose Payment Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMethod('UPI')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition-all ${
                  method === 'UPI'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 ring-2 ring-indigo-600/10'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <QrCode className="w-5 h-5 mb-1.5" />
                <span>UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('Card')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition-all ${
                  method === 'Card'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 ring-2 ring-indigo-600/10'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <CreditCard className="w-5 h-5 mb-1.5" />
                <span>Card (Debit/Credit)</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('NetBanking')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition-all ${
                  method === 'NetBanking'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 ring-2 ring-indigo-600/10'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <Building2 className="w-5 h-5 mb-1.5" />
                <span>Net Banking</span>
              </button>
            </div>
          </div>

          {/* Method Details */}
          {method === 'UPI' && (
            <div className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-xl space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white border border-indigo-200 rounded-lg shadow-2xs">
                  <div className="w-16 h-16 bg-slate-900 rounded flex items-center justify-center text-white">
                    <QrCode className="w-12 h-12 text-slate-100" />
                  </div>
                </div>
                <div className="flex-1 text-xs">
                  <p className="font-semibold text-slate-800">Scan via GPay, PhonePe, Paytm</p>
                  <p className="text-slate-500 mt-0.5">UPI ID: <span className="font-mono text-indigo-700">staynest@okhdfcbank</span></p>
                  <span className="inline-block mt-1 text-[11px] text-emerald-600 font-medium">● 0% Convenience Fee</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Or Enter Your VPA / UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. yourname@oksbi"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {method === 'Card' && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Card Number (Simulated)</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3 py-2 font-mono text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Expiry</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-3 py-2 font-mono text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">CVV</label>
                  <input
                    type="password"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="w-full px-3 py-2 font-mono text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {method === 'NetBanking' && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
              <label className="block font-medium text-slate-700 mb-1">Select Bank</label>
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="State Bank of India">State Bank of India (SBI)</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="Axis Bank">Axis Bank</option>
                <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                <option value="Punjab National Bank">Punjab National Bank</option>
              </select>
            </div>
          )}

          {/* Secure disclaimer */}
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>256-bit SSL encrypted. 100% safe mock payment gateway for testing.</span>
          </div>

          {/* Submit Button */}
          <button
            onClick={handlePay}
            disabled={isProcessing}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authorizing ₹{invoice.pendingAmount.toLocaleString('en-IN')}...</span>
              </>
            ) : (
              <>
                <span>Pay ₹{invoice.pendingAmount.toLocaleString('en-IN')} via {method}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}
    </Modal>
  );
};
