import React, { useState, useEffect, useCallback } from 'react';
import { rentPaymentService } from '../../services/rentPaymentService';
import { bookingService, parseBookingNumericId } from '../../services/bookingService';
import { parsePgNumericId } from '../../services/pgService';
import { parseRoomNumericId } from '../../services/roomService';
import { parseUserNumericId } from '../../services/rentPaymentService';
import { RentInvoice } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  CreditCard,
  Plus,
  Receipt,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Trash2,
  CheckSquare,
  FilePlus,
} from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PaymentModal } from '../../components/modals/PaymentModal';
import { ReceiptModal } from '../../components/modals/ReceiptModal';
import { CreateInvoiceModal } from '../../components/modals/CreateInvoiceModal';

export const RentManagementPage: React.FC = () => {
  const { role, currentUser } = useAuth();
  const [invoices, setInvoices] = useState<RentInvoice[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [selectedInvoiceForPay, setSelectedInvoiceForPay] = useState<RentInvoice | null>(null);
  const [selectedInvoiceForReceipt, setSelectedInvoiceForReceipt] = useState<RentInvoice | null>(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const reloadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Backend automatically applies role authorization:
      // Tenant gets only their own, Owner gets only their PG, Admin gets all
      const list = await rentPaymentService.getAll({
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
      });
      setInvoices(list);
    } catch (err: any) {
      console.error('Failed to load rent invoices', err);
      setError(err.message || 'Unable to connect to Rent & Payment backend.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedStatus]);

  useEffect(() => {
    reloadData();
    const handleUpdate = () => reloadData();
    window.addEventListener('staynest_data_updated', handleUpdate);
    return () => window.removeEventListener('staynest_data_updated', handleUpdate);
  }, [reloadData, role, currentUser]);

  const handleGenerateNextMonthRent = async () => {
    setIsGenerating(true);
    setError(null);
    setSuccessMessage(null);

    const nextMonth = 'April';
    const year = 2026;
    const dueDate = `${year}-04-05`;

    try {
      // Get all approved tenant bookings to generate authoritative invoices
      const approvedBookings = await bookingService.getAll({ status: 'approved' });
      if (approvedBookings.length === 0) {
        setError('No active approved tenant bookings found to generate invoices for.');
        setIsGenerating(false);
        return;
      }

      let createdCount = 0;
      let alreadyExistsCount = 0;

      for (const b of approvedBookings) {
        try {
          const payload = {
            tenantId: parseUserNumericId(b.tenantId),
            bookingId: parseBookingNumericId(b.id),
            pgId: parsePgNumericId(b.pgId),
            roomId: parseRoomNumericId(b.roomId),
            billingMonth: nextMonth,
            billingYear: year,
            rentAmount: Number(b.monthlyRent || 8500),
            maintenanceAmount: 500,
            electricityAmount: 400,
            totalAmount: Number(b.monthlyRent || 8500) + 500 + 400,
            dueDate,
          };

          await rentPaymentService.create(payload);
          createdCount++;
        } catch (err: any) {
          // If invoice already exists for this tenant & period, count and continue
          if (err.message && err.message.toLowerCase().includes('already exists')) {
            alreadyExistsCount++;
          } else {
            console.warn(`Could not create invoice for booking ${b.id}:`, err.message);
          }
        }
      }

      let msg = `Successfully created ${createdCount} invoices for ${nextMonth} ${year}.`;
      if (alreadyExistsCount > 0) {
        msg += ` (${alreadyExistsCount} were already billed for this period).`;
      }
      setSuccessMessage(msg);
      await reloadData();
    } catch (err: any) {
      console.error('Batch invoice generation failed', err);
      setError(err.message || 'Failed to generate monthly rent invoices.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMarkAsPaidOffline = async (inv: RentInvoice) => {
    if (!window.confirm(`Mark invoice #${inv.invoiceNumber} as fully paid offline?`)) {
      return;
    }

    try {
      await rentPaymentService.updateStatus(inv.id, {
        status: 'PAID',
        paymentMethod: 'Cash',
        transactionRef: `CASH/OFFLINE-${Date.now().toString().slice(-6)}`,
        paidAmount: inv.totalAmount,
        paidDate: new Date().toISOString().split('T')[0],
      });
      setSuccessMessage(`Invoice #${inv.invoiceNumber} marked as PAID.`);
      await reloadData();
    } catch (err: any) {
      setError(err.message || 'Failed to update invoice payment status.');
    }
  };

  const handleDeleteInvoice = async (inv: RentInvoice) => {
    if (!window.confirm(`Are you sure you want to delete invoice #${inv.invoiceNumber}? This action cannot be undone.`)) {
      return;
    }

    try {
      await rentPaymentService.delete(inv.id);
      setSuccessMessage(`Invoice #${inv.invoiceNumber} deleted successfully.`);
      await reloadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete invoice.');
    }
  };

  const filteredInvoices = invoices.filter((i) => {
    if (selectedStatus !== 'all' && i.status !== selectedStatus) return false;
    return true;
  });

  const totalCollected = invoices.reduce((acc, curr) => acc + (curr.paidAmount || 0), 0);
  const totalPending = invoices.reduce((acc, curr) => acc + (curr.pendingAmount || 0), 0);
  const overdueCount = invoices.filter((i) => i.status === 'overdue').length;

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
              ? 'View monthly fee statements, make full or partial payments via instant UPI/Cards, and download receipts'
              : 'Automated billing ledger, overdue tracking, and collections processing backed by MySQL'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={reloadData}
            disabled={isLoading}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh from server"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>

          {role !== 'tenant' && (
            <>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="px-3.5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FilePlus className="w-4 h-4 text-indigo-600" />
                <span>Issue Invoice</span>
              </button>

              <button
                onClick={handleGenerateNextMonthRent}
                disabled={isGenerating}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Generate Next Month</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Error & Success Feedback Alerts */}
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Backend Error</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-rose-500 hover:text-rose-700 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
            <p className="font-medium">{successMessage}</p>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-600 hover:text-emerald-800 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-slate-500 font-medium uppercase text-[10px] tracking-wider">
            Total Invoices
          </p>
          <h3 className="text-xl font-bold text-slate-900 mt-1">{invoices.length} Statements</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Authoritative MySQL records</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-slate-500 font-medium uppercase text-[10px] tracking-wider">
            Total Realized Cash
          </p>
          <h3 className="text-xl font-bold text-emerald-600 mt-1">
            ₹{totalCollected.toLocaleString('en-IN')}
          </h3>
          <p className="text-[11px] text-emerald-600 font-medium mt-0.5 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Synchronized Ledger Collections
          </p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-slate-500 font-medium uppercase text-[10px] tracking-wider">
            Pending Dues
          </p>
          <h3 className="text-xl font-bold text-amber-600 mt-1">
            ₹{totalPending.toLocaleString('en-IN')}
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {overdueCount > 0 ? (
              <span className="text-rose-600 font-semibold">{overdueCount} Overdue Statement(s)</span>
            ) : (
              'All current accounts in good standing'
            )}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-700 ml-2 mr-1">Status Filter:</span>
        {(['all', 'pending', 'partially_paid', 'paid', 'overdue'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setSelectedStatus(st)}
            className={`px-3 py-1.5 rounded-lg capitalize transition-colors font-medium cursor-pointer ${
              selectedStatus === st
                ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {st.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
              <tr>
                <th className="p-3.5">Invoice #</th>
                <th className="p-3.5">Tenant & Room</th>
                <th className="p-3.5">Billing Month</th>
                <th className="p-3.5">Fee Breakdown</th>
                <th className="p-3.5">Payment Balances</th>
                <th className="p-3.5">Due Date</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && invoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-indigo-600 mb-2" />
                    <span>Loading rent statements from Spring Boot API...</span>
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No rent invoices found matching the current filter.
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
                      <p className="text-slate-700 font-medium">
                        Rent: ₹{inv.rentAmount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-slate-400">
                        Maint: ₹{inv.maintenanceAmount} • Elect: ₹{inv.electricityAmount}
                      </p>
                    </td>

                    <td className="p-3.5">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 text-sm block">
                          ₹{inv.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <div className="flex items-center gap-2 text-[10px]">
                          {inv.paidAmount > 0 && (
                            <span className="text-emerald-700 font-semibold">
                              Paid: ₹{inv.paidAmount.toLocaleString('en-IN')}
                            </span>
                          )}
                          {inv.pendingAmount > 0 ? (
                            <span className="text-amber-700 font-semibold">
                              Due: ₹{inv.pendingAmount.toLocaleString('en-IN')}
                            </span>
                          ) : (
                            <span className="text-emerald-600 font-medium">Cleared</span>
                          )}
                        </div>
                        {inv.transactionRef && (
                          <p className="text-[10px] text-slate-400 font-mono truncate max-w-[140px]" title={inv.transactionRef}>
                            {inv.paymentMethod} • {inv.transactionRef}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="p-3.5 text-[11px] font-medium text-slate-600">
                      <span className={inv.status === 'overdue' ? 'text-rose-600 font-bold' : ''}>
                        {inv.dueDate}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <StatusBadge status={inv.status} type="invoice" />
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {inv.paidAmount > 0 && (
                          <button
                            onClick={() => {
                              setSelectedInvoiceForReceipt(inv);
                              setIsReceiptModalOpen(true);
                            }}
                            className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                            title="View/Print Receipt"
                          >
                            <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Receipt</span>
                          </button>
                        )}

                        {inv.status !== 'paid' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedInvoiceForPay(inv);
                                setIsPayModalOpen(true);
                              }}
                              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>{role === 'tenant' ? (inv.status === 'partially_paid' ? 'Pay Due' : 'Pay Now') : 'Record Pay'}</span>
                            </button>

                            {role !== 'tenant' && (
                              <button
                                onClick={() => handleMarkAsPaidOffline(inv)}
                                title="Mark as Fully Paid Offline"
                                className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-emerald-200"
                              >
                                <CheckSquare className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}

                        {role !== 'tenant' && (
                          <button
                            onClick={() => handleDeleteInvoice(inv)}
                            title="Delete invoice"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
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

      <CreateInvoiceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onInvoiceCreated={(newInv) => {
          setSuccessMessage(`Invoice #${newInv.invoiceNumber} created successfully.`);
          reloadData();
        }}
      />
    </div>
  );
};
