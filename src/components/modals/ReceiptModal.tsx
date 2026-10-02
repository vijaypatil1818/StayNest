import React from 'react';
import { Modal } from '../ui/Modal';
import { RentInvoice } from '../../types';
import { Printer, CheckCircle, ShieldCheck } from 'lucide-react';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: RentInvoice | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose, invoice }) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Payment Receipt"
      subtitle={`Receipt #${invoice.invoiceNumber}`}
      maxWidth="lg"
    >
      <div className="space-y-6">
        {/* Printable Paper Canvas */}
        <div id="printable-receipt" className="border border-slate-200 rounded-xl p-6 bg-white space-y-6 text-xs text-slate-700">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">StayNest Living</span>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded font-mono">
                  TAX INVOICE
                </span>
              </div>
              <p className="text-slate-500 mt-1 font-medium">{invoice.pgName}</p>
              <p className="text-slate-400 text-[11px]">GSTIN: 27AABCS1429E1Z8 • RERA/Maha: P52100018920</p>
            </div>
            <div className="text-right">
              <p className="font-mono font-bold text-slate-900 text-sm">{invoice.invoiceNumber}</p>
              <p className="text-slate-500 mt-0.5">Date: {invoice.paidDate || new Date().toISOString().split('T')[0]}</p>
              <div className="flex items-center justify-end gap-1 mt-1">
                {invoice.status === 'paid' ? (
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> PAID
                  </span>
                ) : invoice.status === 'partially_paid' ? (
                  <span className="text-indigo-600 font-semibold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> PARTIALLY PAID
                  </span>
                ) : invoice.status === 'overdue' ? (
                  <span className="text-rose-600 font-semibold">OVERDUE</span>
                ) : (
                  <span className="text-amber-600 font-semibold">PENDING</span>
                )}
              </div>
            </div>
          </div>

          {/* Tenant & Room Details */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Billed To (Tenant)</p>
              <p className="font-semibold text-slate-900 text-sm mt-0.5">{invoice.tenantName}</p>
              <p className="text-slate-500">Phone: {invoice.tenantPhone}</p>
              <p className="text-slate-500">Room: {invoice.roomNumber}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Transaction Details</p>
              <p className="text-slate-600 mt-0.5">Billing Period: <span className="font-medium text-slate-900">{invoice.month} {invoice.year}</span></p>
              <p className="text-slate-600">Payment Mode: <span className="font-medium text-slate-900">{invoice.paymentMethod || 'UPI'}</span></p>
              <p className="text-slate-600 truncate font-mono text-[11px]">Ref: {invoice.transactionRef || 'N/A'}</p>
            </div>
          </div>

          {/* Line items */}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-semibold text-[11px]">
                <th className="py-2">Description</th>
                <th className="py-2">Period</th>
                <th className="py-2 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 font-medium text-slate-800">Room Rent (Single/Shared Bed Facility)</td>
                <td className="py-2.5 text-slate-500">{invoice.month} {invoice.year}</td>
                <td className="py-2.5 text-right font-mono">₹{invoice.rentAmount.toLocaleString('en-IN')}.00</td>
              </tr>
              <tr>
                <td className="py-2.5 font-medium text-slate-800">Maintenance & Housekeeping Charges</td>
                <td className="py-2.5 text-slate-500">Monthly Fixed</td>
                <td className="py-2.5 text-right font-mono">₹{invoice.maintenanceAmount.toLocaleString('en-IN')}.00</td>
              </tr>
              <tr>
                <td className="py-2.5 font-medium text-slate-800">Electricity & Common Utilities</td>
                <td className="py-2.5 text-slate-500">Sub-meter share</td>
                <td className="py-2.5 text-right font-mono">₹{invoice.electricityAmount.toLocaleString('en-IN')}.00</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 font-bold text-slate-900">
                <td className="py-2.5 text-xs" colSpan={2}>Total Invoiced Amount</td>
                <td className="py-2.5 text-right text-sm text-slate-800 font-mono">
                  ₹{invoice.totalAmount.toLocaleString('en-IN')}.00
                </td>
              </tr>
              {invoice.paidAmount > 0 && (
                <tr className="font-bold text-emerald-700">
                  <td className="py-1 text-xs" colSpan={2}>Total Amount Paid</td>
                  <td className="py-1 text-right text-sm font-mono">
                    ₹{invoice.paidAmount.toLocaleString('en-IN')}.00
                  </td>
                </tr>
              )}
              {invoice.pendingAmount > 0 && (
                <tr className="font-bold text-amber-700">
                  <td className="py-1 text-xs" colSpan={2}>Remaining Balance Due</td>
                  <td className="py-1 text-right text-sm font-mono">
                    ₹{invoice.pendingAmount.toLocaleString('en-IN')}.00
                  </td>
                </tr>
              )}
            </tfoot>
          </table>

          {/* Stamp & Footer */}
          <div className="flex justify-between items-end pt-4 border-t border-slate-100">
            <div className="text-[11px] text-slate-400 max-w-xs space-y-1">
              <p>This is a computer-generated tax receipt and does not require physical signature.</p>
              <div className="flex items-center gap-1 text-slate-500 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified by StayNest Platform</span>
              </div>
            </div>
            <div className="text-right">
              <div className="w-24 h-10 border border-dashed border-slate-300 rounded flex items-center justify-center text-[10px] text-slate-400 font-serif italic mx-auto">
                Authorized Signatory
              </div>
              <p className="text-[11px] font-semibold text-slate-800 mt-1">{invoice.pgName}</p>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
