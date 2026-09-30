import React, { useState, useEffect, useCallback } from 'react';
import { rentPaymentService } from '../../services/rentPaymentService';
import { pgService } from '../../services/pgService';
import { roomService } from '../../services/roomService';
import { dataService } from '../../services/dataService';
import { RentInvoice } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Plus, Receipt, QrCode, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PaymentModal } from '../../components/modals/PaymentModal';
import { ReceiptModal } from '../../components/modals/ReceiptModal';

export const RentManagementPage: React.FC = () => {
  const { role, currentUser } = useAuth();
  const [invoices, setInvoices] = useState<RentInvoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedInvoiceForPay, setSelectedInvoiceForPay] = useState<RentInvoice | null>(null);
  const [selectedInvoiceForReceipt, setSelectedInvoiceForReceipt] = useState<RentInvoice | null>(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  const reloadData = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await rentPaymentService.getAll({
        tenantId: role === 'tenant' ? currentUser?.id : undefined,
      });
      setInvoices(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load invoices from server');
    } finally {
      setLoading(false);
    }
  }, [role, currentUser]);

  useEffect(() => {
    reloadData();
    const handleUpdate = () => reloadData();
    window.addEventListener('staynest_data_updated', handleUpdate);
    return () => window.removeEventListener('staynest_data_updated', handleUpdate);
  }, [reloadData]);

  const handleGenerateNextMonthRent = async () => {
    const nextMonth = 4; // April
    const nextMonthName = 'April';
    const year = 2025;

    setGenerating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // Fetch active rooms & occupants
      const allRooms = await roomService.getAll();
      const activeRooms = allRooms.filter((r) => r.occupants && r.occupants.length > 0);

      let createdCount = 0;
      const errors: string[] = [];

      for (const rm of activeRooms) {
        for (const occ of rm.occupants) {
          try {
            await rentPaymentService.create({
              tenantId: occ.tenantId,
              pgId: rm.pgId,
              roomId: rm.id,
              billingMonth: nextMonth,
              billingYear: year,
              rentAmount: rm.monthlyRent,
              maintenanceAmount: 500,
              electricityAmount: 400,
              dueDate: `${year}-04-05`,
              notes: `Monthly invoice for ${nextMonthName} ${year}`,
            });
            createdCount++;
          } catch (err: any) {
            errors.push(`${occ.name} (${rm.roomNumber}): ${err.message}`);
          }
        }
      }

      await reloadData();

      if (createdCount > 0) {
        setSuccessMessage(`Successfully generated ${createdCount} rent invoice(s) for ${nextMonthName} ${year}!`);
      }
      if (errors.length > 0) {
        setErrorMessage(`Some invoices could not be created: ${errors.slice(0, 3).join('; ')}`);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to generate next month invoices');
    } finally {
      setGenerating(false);
    }
  };

  const filteredInvoices = invoices.filter((i) => {
    if (selectedStatus !== 'all' && i.status !== selectedStatus) return false;
    return true;
  });

  const totalCollected = invoices.reduce((acc, curr) => acc + (curr.paidAmount || 0), 0);
  const totalPending = invoices.reduce((acc, curr) => acc + (curr.pendingAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Rent & Invoicing Operations
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {role === 'tenant'
              ? 'View monthly room fee statements, pay via instant UPI QR, and download tax receipts'
              : 'Automated billing ledger, overdue tracking, and collections processing'}
          </p>
        </div>

        {role !== 'tenant' && (
          <button
            onClick={handleGenerateNextMonthRent}
            disabled={generating}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Generate Next Month Invoices</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Notifications / Error Banner */}
      {errorMessage && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Notice</p>
            <p className="text-[11px] text-red-600 mt-0.5">{errorMessage}</p>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-xs font-bold text-red-500 hover:text-red-700"
          >
            ×
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Success</p>
            <p className="text-[11px] text-emerald-700 mt-0.5">{successMessage}</p>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-xs font-bold text-emerald-600 hover:text-emerald-800"
          >
            ×
          </button>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-slate-500 font-medium uppercase text-[10px] tracking-wider">Total Billed Invoices</p>
          <h3 className="text-xl font-bold text-slate-900 mt-1">{invoices.length} Statements</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Across all occupied rooms</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-slate-500 font-medium uppercase text-[10px] tracking-wider">Total Realized Cash</p>
          <h3 className="text-xl font-bold text-emerald-600 mt-1">₹{totalCollected.toLocaleString('en-IN')}</h3>
          <p className="text-[11px] text-emerald-600 font-medium mt-0.5 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> 100% Verified Bank Transfers
          </p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-slate-500 font-medium uppercase text-[10px] tracking-wider">Pending Dues</p>
          <h3 className="text-xl font-bold text-amber-600 mt-1">₹{totalPending.toLocaleString('en-IN')}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Automated UPI reminders active</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-700 ml-2 mr-1">Status Filter:</span>
        {(['all', 'paid', 'pending', 'overdue'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setSelectedStatus(st)}
            className={`px-3 py-1.5 rounded-lg capitalize transition-colors font-medium ${
              selectedStatus === st
                ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <p className="text-xs">Loading rent statements from backend...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                <tr>
                  <th className="p-3.5">Invoice #</th>
                  <th className="p-3.5">Tenant & Room</th>
                  <th className="p-3.5">Billing Month</th>
                  <th className="p-3.5">Fee Breakdown</th>
                  <th className="p-3.5">Total Payable</th>
                  <th className="p-3.5">Due Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No invoices found matching selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3.5 font-mono font-semibold text-slate-900">
                        {inv.invoiceNumber}
                      </td>

                      <td className="p-3.5">
                        <p className="font-bold text-slate-900">{inv.tenantName}</p>
                        <p className="text-[11px] text-slate-500">
                          Room {inv.roomNumber} • {inv.pgName}
                        </p>
                      </td>

                      <td className="p-3.5 font-semibold text-slate-800">
                        {inv.month} {inv.year}
                      </td>

                      <td className="p-3.5 text-[11px]">
                        <p className="text-slate-600">Rent: ₹{inv.rentAmount.toLocaleString('en-IN')}</p>
                        <p className="text-slate-400">
                          Maint: ₹{inv.maintenanceAmount} • Elect: ₹{inv.electricityAmount}
                        </p>
                      </td>

                      <td className="p-3.5">
                        <span className="font-bold text-slate-900 text-sm block">
                          ₹{inv.totalAmount.toLocaleString('en-IN')}
                        </span>
                        {inv.pendingAmount > 0 && (
                          <span className="text-[10px] text-amber-700 font-semibold">
                            Due: ₹{inv.pendingAmount.toLocaleString('en-IN')}
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 text-[11px] font-medium text-slate-600">
                        {inv.dueDate}
                      </td>

                      <td className="p-3.5">
                        <StatusBadge status={inv.status} type="invoice" />
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {inv.status === 'paid' ? (
                            <button
                              onClick={() => {
                                setSelectedInvoiceForReceipt(inv);
                                setIsReceiptModalOpen(true);
                              }}
                              className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-colors"
                            >
                              <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Receipt</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setSelectedInvoiceForPay(inv);
                                setIsPayModalOpen(true);
                              }}
                              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>Pay Now</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PaymentModal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        invoice={selectedInvoiceForPay}
        onPaymentSuccess={() => {
          reloadData();
        }}
      />

      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        invoice={selectedInvoiceForReceipt}
      />
    </div>
  );
};
