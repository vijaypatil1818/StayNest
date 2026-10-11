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
  Building,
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
import { Modal } from '../../components/ui/Modal';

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
  const [isRoommateModalOpen, setIsRoommateModalOpen] = useState(false);

  const loadData = async () => {
    try {
      const invList = await rentPaymentService.getAll({ tenantId: currentUser?.id });
      setInvoices(invList);
    } catch {
      setInvoices(dataService.getInvoices(currentUser?.id));
    }
    setComplaints(dataService.getComplaints(currentUser?.id));

    let allBookingsList: Booking[] = [];
    try {
      allBookingsList = await bookingService.getAll();
    } catch {
      allBookingsList = dataService.getBookings();
    }

    if (currentUser) {
      const cEmail = currentUser.email?.toLowerCase();
      const cName = currentUser.name?.toLowerCase();
      const cDigits = currentUser.phone ? currentUser.phone.replace(/\D/g, '') : '';

      const userBookings = allBookingsList.filter((b) => {
        if (b.tenantId === currentUser.id) return true;
        if (cEmail && b.tenantEmail && b.tenantEmail.toLowerCase() === cEmail) return true;
        if (cName && b.tenantName && b.tenantName.toLowerCase() === cName) return true;
        if (cDigits.length >= 7) {
          const bDigits = b.tenantPhone ? b.tenantPhone.replace(/\D/g, '') : '';
          if (bDigits && (bDigits.endsWith(cDigits) || cDigits.endsWith(bDigits))) return true;
        }
        return false;
      });

      setBookings(userBookings.length > 0 ? userBookings : allBookingsList);
    } else {
      setBookings(allBookingsList);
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

  // Dynamic room & booking resolution
  const sortedBookings = [...bookings].sort((a, b) => {
    if (a.status === 'approved' && b.status !== 'approved') return -1;
    if (b.status === 'approved' && a.status !== 'approved') return 1;
    const dateA = new Date(a.bookingDate || 0).getTime();
    const dateB = new Date(b.bookingDate || 0).getTime();
    return dateB - dateA;
  });

  const approvedBooking = sortedBookings.find((b) => b.status === 'approved');
  const pendingBooking = sortedBookings.find((b) => b.status === 'pending');
  const activeBooking = approvedBooking || pendingBooking || sortedBookings[0] || null;

  const allRooms = dataService.getRooms();
  const currentRoom =
    (activeBooking &&
      allRooms.find(
        (r) =>
          r.roomNumber.toLowerCase() === activeBooking.roomNumber.toLowerCase() ||
          r.id === activeBooking.roomId
      )) ||
    (currentUser?.roomNumber &&
      allRooms.find(
        (r) => r.roomNumber.toLowerCase() === currentUser.roomNumber?.toLowerCase()
      )) ||
    allRooms[0];

  const pgInfo =
    (activeBooking && dataService.getPGById(activeBooking.pgId)) ||
    (currentRoom && dataService.getPGById(currentRoom.pgId)) ||
    dataService.getPGs()[0];

  const pgNameDisplay = activeBooking?.pgName || pgInfo?.name || 'Sunrise Residency';
  const pgCityDisplay = pgInfo?.city ? `${pgInfo.address}, ${pgInfo.city}` : 'Pune, Maharashtra';

  const roomNumberDisplay =
    (activeBooking && activeBooking.roomNumber) ||
    currentUser?.roomNumber ||
    currentRoom?.roomNumber ||
    'A-101';

  const roomTypeDisplay =
    activeBooking?.roomType ||
    currentRoom?.type ||
    'single';

  const monthlyRentDisplay =
    activeBooking?.monthlyRent ||
    currentRoom?.monthlyRent ||
    12000;

  const isApproved = activeBooking?.status === 'approved';
  const isPending = activeBooking?.status === 'pending';

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Tenant Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Welcome, <strong className="text-slate-800">{currentUser?.name || 'Resident Tenant'}</strong> • Resident of {pgNameDisplay}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsComplaintModalOpen(true)}
            className="px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-600" />
            <span>Raise Complaint</span>
          </button>

          <button
            onClick={() => setIsVisitorModalOpen(true)}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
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
          value={`Room ${roomNumberDisplay}`}
          subtitle={
            isApproved
              ? `${roomTypeDisplay.toUpperCase()} Sharing • ${pgNameDisplay}`
              : isPending
              ? 'Pending Approval by Owner'
              : `${pgNameDisplay}`
          }
          icon={Home}
          colorScheme="indigo"
          onClick={() => setIsRoommateModalOpen(true)}
        />
        <StatCard
          title="Monthly Rent"
          value={`₹${monthlyRentDisplay.toLocaleString('en-IN')}`}
          subtitle="+ Utilities & Electricity"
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
          subtitle={activeComplaintsCount > 0 ? `${activeComplaintsCount} Open Issue(s)` : 'No active issues'}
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
              <p className="text-[11px] text-slate-500">{pgNameDisplay} • {pgCityDisplay}</p>
            </div>
            <button
              onClick={() => setIsRoommateModalOpen(true)}
              className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              View Roommate Details →
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Room Identifier</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5">Room {roomNumberDisplay}</p>
                <p className="text-slate-500">Floor {currentRoom?.floor || 1} • {currentRoom?.type || roomTypeDisplay} Sharing</p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Room Type & Beds</span>
                <p className="font-bold text-slate-900 text-sm mt-0.5 capitalize">{roomTypeDisplay} Sharing</p>
                <p className="text-slate-500">
                  {currentRoom?.capacity || 1} Bed(s) ({currentRoom?.occupiedCount || 1} Occupied)
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-700">Room Inclusions:</span>
              <div className="flex flex-wrap gap-1">
                {(currentRoom?.amenities || ['Attached Washroom', 'High-Speed Wi-Fi', 'Study Desk', 'Geyser']).map((a) => (
                  <span key={a} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {a}
                  </span>
                ))}
              </div>
            </div>

            {activeBooking && (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">
                    Active Lease Pass: <strong className="text-slate-800">{activeBooking.bookingNumber}</strong>
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {isApproved ? 'Approved' : 'Pending Approval'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setSelectedBookingForVoucher(activeBooking);
                    setIsVoucherModalOpen(true);
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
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
              className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              All Invoices
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            {invoices.length > 0 ? (
              invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between hover:border-slate-200 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800">
                        {inv.month} {inv.year}
                      </span>
                      <StatusBadge status={inv.status} type="invoice" />
                    </div>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Amount: <strong>₹{inv.totalAmount.toLocaleString('en-IN')}</strong> • Due: {inv.dueDate}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {inv.status === 'paid' && (
                      <button
                        onClick={() => {
                          setSelectedInvoiceForReceipt(inv);
                          setIsReceiptModalOpen(true);
                        }}
                        className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors cursor-pointer"
                        title="View Receipt"
                      >
                        <Receipt className="w-4 h-4" />
                      </button>
                    )}

                    {inv.status !== 'paid' && (
                      <button
                        onClick={() => {
                          setSelectedInvoiceForPay(inv);
                          setIsPayModalOpen(true);
                        }}
                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                      >
                        Pay
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-6">No rent invoices generated yet.</p>
            )}
          </div>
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

      {/* Roommate & Bed Occupancy Modal */}
      <Modal
        isOpen={isRoommateModalOpen}
        onClose={() => setIsRoommateModalOpen(false)}
        title={`Room ${roomNumberDisplay} • Roommates & Bed Occupancy`}
        subtitle={`${pgNameDisplay} (${roomTypeDisplay.toUpperCase()} Sharing)`}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Total Capacity:</span>
              <span className="font-bold text-slate-900">{currentRoom?.capacity || 1} Bed(s)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Occupied Beds:</span>
              <span className="font-bold text-indigo-700">{currentRoom?.occupiedCount || 1} Bed(s)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Floor Level:</span>
              <span className="font-medium text-slate-900">{currentRoom?.floor || 1}st Floor</span>
            </div>
            <div className="flex justify-between border-t border-slate-200/60 pt-1.5 mt-1">
              <span className="text-slate-500">Monthly Rent:</span>
              <span className="font-bold text-slate-900">₹{monthlyRentDisplay.toLocaleString('en-IN')} / mo</span>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-slate-800 mb-2">Current Occupants in Room {roomNumberDisplay}:</h4>
            <div className="space-y-2">
              {currentRoom?.occupants && currentRoom.occupants.length > 0 ? (
                currentRoom.occupants.map((occ, idx) => (
                  <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
                        {occ.bedNumber || idx + 1}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{occ.name}</p>
                        <p className="text-[11px] text-slate-500">Bed #{occ.bedNumber || idx + 1} • Since {occ.moveInDate}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active Roommate
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
                      1
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{currentUser?.name || 'Resident'}</p>
                      <p className="text-[11px] text-slate-500">Bed #1 • {activeBooking?.moveInDate || 'Active'}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                    You
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
