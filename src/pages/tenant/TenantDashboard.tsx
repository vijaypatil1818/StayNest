import React, { useState, useEffect } from 'react';
import {
  Home,
  CreditCard,
  Calendar,
  AlertCircle,
  Plus,
  ShieldCheck,
  ArrowRight,
  Receipt,
  Users,
  QrCode,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../services/dataService';
import { bookingService } from '../../services/bookingService';
import { rentPaymentService } from '../../services/rentPaymentService';
import { RentInvoice, Complaint, Booking } from '../../types';
import { PaymentModal } from '../../components/modals/PaymentModal';
import { ReceiptModal } from '../../components/modals/ReceiptModal';
import { RaiseComplaintModal } from '../../components/modals/RaiseComplaintModal';
import { VisitorModal } from '../../components/modals/VisitorModal';
import { BookingVoucherModal } from '../../components/modals/BookingVoucherModal';

interface TenantDashboardProps {
  onNavigate: (path: string) => void;
}

export const TenantDashboard: React.FC<TenantDashboardProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const [invoices, setInvoices] = useState<RentInvoice[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Modals state
  const [selectedInvoiceForPay, setSelectedInvoiceForPay] = useState<RentInvoice | null>(null);
  const [selectedInvoiceForReceipt, setSelectedInvoiceForReceipt] = useState<RentInvoice | null>(null);
  const [selectedBookingForVoucher, setSelectedBookingForVoucher] = useState<Booking | null>(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [isVisitorModalOpen, setIsVisitorModalOpen] = useState(false);
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);

  const loadData = async () => {
    try {
      const invList = await rentPaymentService.getAll({ tenantId: currentUser?.id });
      setInvoices(invList);
    } catch {
      setInvoices(dataService.getInvoices(currentUser?.id));
    }
    setComplaints(dataService.getComplaints(currentUser?.id));
    try {
      const bList = await bookingService.getAll({ tenantId: currentUser?.id });
      setBookings(bList);
    } catch {
      setBookings(dataService.getBookings(currentUser?.id));
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const pendingInvoices = invoices.filter(
    (i) => i.status === 'pending' || i.status === 'overdue' || i.status === 'partially_paid'
  );
  const pendingInvoice = pendingInvoices[0] || null;
  const pendingAmount = pendingInvoices.reduce((acc, inv) => acc + (inv.pendingAmount || 0), 0);
  const activeComplaintsCount = complaints.filter((c) => c.status !== 'closed').length;

  const currentRoom = dataService.getRooms().find((r) => r.roomNumber === 'A-203') || dataService.getRooms()[0];

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Tenant Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Welcome, <strong className="text-slate-800">{currentUser?.name || 'Rahul Patil'}</strong> • Resident of Sunrise Residency, Kothrud
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsComplaintModalOpen(true)}
            className="px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-600" />
            <span>Raise Complaint</span>
          </button>

          <button
            onClick={() => setIsVisitorModalOpen(true)}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Pre-Approve Visitor</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Allocated Room"
          value="Room A-203"
          subtitle="Double Sharing • Bed #1"
          icon={Home}
          colorScheme="indigo"
          onClick={() => onNavigate('/tenant/room')}
        />
        <StatCard
          title="Monthly Rent"
          value="₹8,000"
          subtitle="+ ₹500 Maint. + Electricity"
          icon={CreditCard}
          colorScheme="sky"
        />
        <StatCard
          title="Payment Due"
          value={pendingAmount > 0 ? `₹${pendingAmount.toLocaleString('en-IN')}` : '₹0.00'}
          subtitle={pendingInvoice ? `Due by ${pendingInvoice.dueDate}` : 'All dues cleared!'}
          icon={Calendar}
          colorScheme={pendingAmount > 0 ? 'amber' : 'emerald'}
          onClick={() => onNavigate('/tenant/rent')}
        />
        <StatCard
          title="Active Complaints"
          value={activeComplaintsCount}
          subtitle="1 Under Technician Review"
          icon={AlertCircle}
          colorScheme={activeComplaintsCount > 0 ? 'rose' : 'emerald'}
          onClick={() => onNavigate('/tenant/complaints')}
        />
      </div>

      {/* Rent Due Banner (if pending) */}
      {pendingInvoice && (
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-300/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
              Payment Action Required
            </span>
            <h3 className="text-base font-bold text-slate-900">
              Rent for {pendingInvoice.month} {pendingInvoice.year} is Due
            </h3>
            <p className="text-xs text-slate-600">
              Total Amount Payable: <strong className="text-slate-900">₹{pendingInvoice.totalAmount.toLocaleString('en-IN')}</strong> (Rent ₹{pendingInvoice.rentAmount} + Maintenance ₹{pendingInvoice.maintenanceAmount} + Electricity ₹{pendingInvoice.electricityAmount})
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setSelectedInvoiceForPay(pendingInvoice);
                setIsPayModalOpen(true);
              }}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>Pay Now via UPI</span>
            </button>
          </div>
        </div>
      )}

      {/* 2-Column Info Grid: Room Info & Recent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Room Info Card */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Home className="w-4 h-4 text-indigo-600" />
                My Allocated Bed & Room
              </h3>
              <p className="text-[11px] text-slate-500">Sunrise Residency, Kothrud, Pune</p>
            </div>
            <button
              onClick={() => onNavigate('/tenant/room')}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View Roommate Details →
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Room Identifier</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">Room {currentRoom.roomNumber}</p>
                <p className="text-slate-500">2nd Floor • West Wing</p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Room Type</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5 capitalize">{currentRoom.type} Sharing</p>
                <p className="text-slate-500">2 Beds (1 Occupant + You)</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-700">Room Inclusions:</span>
              <div className="flex flex-wrap gap-1">
                {currentRoom.amenities.map((a) => (
                  <span key={a} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {a}
                  </span>
                ))}
              </div>
            </div>

            {bookings.length > 0 && (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Active Lease Pass: {bookings[0].bookingNumber}</span>
                <button
                  onClick={() => {
                    setSelectedBookingForVoucher(bookings[0]);
                    setIsVoucherModalOpen(true);
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Download Pass</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Payment History & Receipts */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                Rent Invoices & Receipts
              </h3>
              <p className="text-[11px] text-slate-500">View recent monthly statements & download GST invoices</p>
            </div>
            <button
              onClick={() => onNavigate('/tenant/rent')}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              All Invoices
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between hover:border-slate-200 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{inv.month} {inv.year}</span>
                    <StatusBadge status={inv.status} type="invoice" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Total: <strong className="text-slate-800">₹{inv.totalAmount.toLocaleString('en-IN')}</strong> • Due: {inv.dueDate}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {inv.paidAmount > 0 && (
                    <button
                      onClick={() => {
                        setSelectedInvoiceForReceipt(inv);
                        setIsReceiptModalOpen(true);
                      }}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1 shadow-2xs"
                    >
                      <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Receipt</span>
                    </button>
                  )}
                  {inv.status !== 'paid' && (
                    <button
                      onClick={() => {
                        setSelectedInvoiceForPay(inv);
                        setIsPayModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                    >
                      {inv.status === 'partially_paid' ? 'Pay Due' : 'Pay Now'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Complaints Tracker Preview */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              My Maintenance Complaints
            </h3>
            <p className="text-[11px] text-slate-500">Track technician dispatch & add feedback</p>
          </div>
          <button
            onClick={() => onNavigate('/tenant/complaints')}
            className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
          >
            <span>Full Complaint Timeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {complaints.map((c) => (
            <div key={c.id} className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-slate-400">{c.ticketNumber}</span>
                    <span className="capitalize text-[10px] bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded font-medium">
                      {c.category}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 mt-1 text-sm">{c.title}</h4>
                  <p className="text-slate-600 text-xs mt-0.5">{c.description}</p>
                </div>
                <StatusBadge status={c.status} type="complaint" />
              </div>

              {/* Status progression bar */}
              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                <span>Assigned to: <strong className="text-slate-700">{c.assignedTo || 'Owner Review'}</strong></span>
                <span>Created: {new Date(c.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <PaymentModal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        invoice={selectedInvoiceForPay}
        onPaymentSuccess={() => {
          loadData();
        }}
      />

      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        invoice={selectedInvoiceForReceipt}
      />

      <RaiseComplaintModal
        isOpen={isComplaintModalOpen}
        onClose={() => setIsComplaintModalOpen(false)}
        onSuccess={() => {
          loadData();
        }}
      />

      <VisitorModal
        isOpen={isVisitorModalOpen}
        onClose={() => setIsVisitorModalOpen(false)}
        onSuccess={() => {
          loadData();
        }}
      />

      <BookingVoucherModal
        isOpen={isVoucherModalOpen}
        onClose={() => setIsVoucherModalOpen(false)}
        booking={selectedBookingForVoucher}
      />
    </div>
  );
};
