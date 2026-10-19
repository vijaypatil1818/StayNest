import { KycSummary, useKycLookup } from '../../components/kyc/useKycLookup';
import React, { useState, useEffect } from 'react';
import { dataService } from '../../services/dataService';
import { bookingService } from '../../services/bookingService';
import { Booking, BookingStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { BookmarkCheck, Check, X, Receipt, Eye } from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { BookingVoucherModal } from '../../components/modals/BookingVoucherModal';

interface BookingManagementPageProps {
  onNavigate?: (path: string) => void;
}

export const BookingManagementPage: React.FC<BookingManagementPageProps> = () => {
  const kycFor = useKycLookup();
  const { role, currentUser } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedBookingForVoucher, setSelectedBookingForVoucher] = useState<Booking | null>(null);
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);

  const reloadData = async () => {
    setLoading(true);
    try {
      const data = await bookingService.getAll(
        role === 'tenant' ? { tenantId: currentUser?.id } : undefined
      );
      setBookings(data);
    } catch {
      if (role === 'tenant') {
        setBookings(dataService.getBookings(currentUser?.id));
      } else {
        setBookings(dataService.getBookings());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reloadData();
  }, [role, currentUser]);

  const handleApprove = async (id: string) => {
    try {
      await bookingService.updateStatus(id, 'approved');
      await reloadData();
    } catch (err: any) {
      alert(err.message || 'Failed to approve booking');
    }
  };

  const handleReject = async (id: string) => {
    const reason = window.prompt('Specify reason for rejection:', 'Room capacity fully booked');
    if (reason !== null) {
      try {
        await bookingService.updateStatus(id, 'rejected', reason);
        await reloadData();
      } catch (err: any) {
        alert(err.message || 'Failed to reject booking');
      }
    }
  };

  const handleCancel = async (id: string) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingService.cancel(id);
        await reloadData();
      } catch (err: any) {
        alert(err.message || 'Failed to cancel booking');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Room Booking Applications
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {role === 'tenant'
              ? 'Track your reservation status and download official accommodation passes'
              : 'Review tenant KYC applications, approve move-in dates, and allocate beds'}
          </p>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
              <tr>
                <th className="p-3.5">Booking Ref</th>
                <th className="p-3.5">Tenant Details</th>
                <th className="p-3.5">PG & Room</th>
                <th className="p-3.5">Move-In Schedule</th>
                <th className="p-3.5">Monthly Rent / Deposit</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No booking records found.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3.5 font-mono font-semibold text-slate-900">
                      {b.bookingNumber}
                      <span className="block text-[10px] text-slate-400 font-sans font-normal">
                        Booked: {b.bookingDate}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <p className="font-bold text-slate-900">{b.tenantName}</p>
                      <p className="text-[11px] text-slate-500">{b.tenantPhone}</p>
                      <KycSummary kyc={kycFor(b.tenantEmail)} className="block text-[10px] text-slate-400 font-mono" />
                    </td>

                    <td className="p-3.5">
                      <span className="font-bold text-slate-900 block">Room {b.roomNumber}</span>
                      <span className="text-[11px] text-slate-500 capitalize">
                        {b.roomType} Sharing • {b.pgName}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <span className="font-medium text-slate-800 block">From: {b.moveInDate}</span>
                      <span className="text-[11px] text-slate-500">{b.durationMonths} Months Tenure</span>
                    </td>

                    <td className="p-3.5">
                      <span className="font-bold text-slate-900 block">
                        ₹{b.monthlyRent.toLocaleString('en-IN')}<span className="text-slate-400 font-normal">/mo</span>
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Dep: ₹{b.depositAmount.toLocaleString('en-IN')}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <StatusBadge status={b.status} type="booking" />
                      {b.rejectionReason && (
                        <p className="text-[10px] text-rose-600 mt-0.5 max-w-xs">{b.rejectionReason}</p>
                      )}
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedBookingForVoucher(b);
                            setIsVoucherModalOpen(true);
                          }}
                          className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="View Allocation Pass"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>

                        {role !== 'tenant' && b.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(b.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-2xs flex items-center gap-1 cursor-pointer"
                              title="Approve Booking"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>

                            <button
                              onClick={() => handleReject(b.id)}
                              className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold cursor-pointer"
                              title="Reject Booking"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}

                        {b.status === 'approved' && (
                          <button
                            onClick={() => handleCancel(b.id)}
                            className="text-[11px] text-slate-400 hover:text-rose-600 ml-1"
                          >
                            Cancel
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

      <BookingVoucherModal
        isOpen={isVoucherModalOpen}
        onClose={() => setIsVoucherModalOpen(false)}
        booking={selectedBookingForVoucher}
      />
    </div>
  );
};
