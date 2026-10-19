import { KycSummary, useKycLookup } from '../kyc/useKycLookup';
import React from 'react';
import { Modal } from '../ui/Modal';
import { Booking } from '../../types';
import { Printer, Calendar, User, Home, QrCode } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';

interface BookingVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
}

export const BookingVoucherModal: React.FC<BookingVoucherModalProps> = ({
  isOpen,
  onClose,
  booking,
}) => {
  const kycFor = useKycLookup();
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Booking Confirmation Pass"
      subtitle={`Voucher #${booking.bookingNumber}`}
      maxWidth="lg"
    >
      <div className="space-y-6">
        <div id="printable-voucher" className="border border-slate-200 rounded-xl p-6 bg-white space-y-6 text-xs text-slate-700">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">StayNest</span>
                <span className="text-[10px] bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono">
                  ACCOMMODATION ALLOCATION VOUCHER
                </span>
              </div>
              <p className="text-slate-600 font-semibold mt-1">{booking.pgName}</p>
            </div>
            <div className="text-right">
              <p className="font-mono font-bold text-slate-900 text-sm">{booking.bookingNumber}</p>
              <div className="mt-1">
                <StatusBadge status={booking.status} type="booking" />
              </div>
            </div>
          </div>

          {/* Core Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <User className="w-3 h-3" /> Tenant Details
              </span>
              <p className="font-semibold text-slate-900 text-sm mt-1">{booking.tenantName}</p>
              <p className="text-slate-500">{booking.tenantPhone}</p>
              <p className="text-slate-500 truncate">{booking.tenantEmail}</p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <Home className="w-3 h-3" /> Room Allocated
              </span>
              <p className="font-semibold text-slate-900 text-sm mt-1">Room {booking.roomNumber}</p>
              <p className="text-slate-500 capitalize">{booking.roomType} Sharing</p>
              <p className="text-slate-500">Rent: ₹{booking.monthlyRent.toLocaleString('en-IN')}/mo</p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Stay Schedule
              </span>
              <p className="font-semibold text-slate-900 text-sm mt-1">From: {booking.moveInDate}</p>
              <p className="text-slate-500">Tenure: {booking.durationMonths} Months</p>
              <p className="text-slate-500">Deposit: ₹{booking.depositAmount.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {/* KYC verification block */}
          <div className="flex items-center justify-between p-3.5 bg-indigo-50/40 border border-indigo-100 rounded-lg text-xs">
            <div>
              <p className="font-semibold text-indigo-900">
                {kycFor(booking.tenantEmail)?.fullyVerified ? 'Identity Fully Verified' : 'Identity Verification In Progress'}
              </p>
              <KycSummary kyc={kycFor(booking.tenantEmail)} className="text-indigo-700/80 font-mono" />
            </div>
            <div className="p-2 bg-white rounded border border-indigo-200 text-slate-800">
              <QrCode className="w-8 h-8" />
            </div>
          </div>

          {/* Instructions */}
          <div className="text-[11px] text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">Check-in Instructions:</p>
            <ul className="list-disc pl-4 space-y-0.5">
              <li>Present this electronic or printed pass at the security gate upon arrival.</li>
              <li>Carry physical original photo ID proof for biometric gate enrollment.</li>
              <li>Collect physical keys and inventory inspection checklist from building manager.</li>
            </ul>
          </div>
        </div>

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
            <span>Print / Save Voucher</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
