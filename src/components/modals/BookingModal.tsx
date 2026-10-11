import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Room, PGProperty, Booking } from '../../types';
import { dataService } from '../../services/dataService';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import { Calendar, User, Phone, Mail, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room | null;
  pg: PGProperty | null;
  onBookingSuccess?: (booking: Booking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  room,
  pg,
  onBookingSuccess,
}) => {
  const { currentUser } = useAuth();

  const [moveInDate, setMoveInDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    return tomorrow.toISOString().split('T')[0];
  });
  const [durationMonths, setDurationMonths] = useState(6);
  const [tenantName, setTenantName] = useState(currentUser?.name || 'Rahul Patil');
  const [tenantEmail, setTenantEmail] = useState(currentUser?.email || 'tenant@staynest.com');
  const [tenantPhone, setTenantPhone] = useState(currentUser?.phone || '+91 91234 56789');
  const [idProofType, setIdProofType] = useState('Aadhaar Card');
  const [idProofNumber, setIdProofNumber] = useState('XXXX-XXXX-4819');
  const [notes, setNotes] = useState('Looking forward to smooth move-in. Clean vegetarian meal preferred.');
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!room || !pg) return null;

  const totalAdvance = room.monthlyRent + room.securityDeposit;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // OCL Rule: Room occupancy cannot exceed capacity
    if (room.occupiedCount >= room.capacity) {
      setError('This room has reached maximum occupancy and cannot accept new bookings.');
      return;
    }

    if (!tenantName.trim() || !tenantPhone.trim()) {
      setError('Please fill out all required tenant details.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Determine or register tenant user
      let resolvedTenantId = currentUser?.id;
      const cleanPhone = tenantPhone.replace(/\D/g, '');
      const existingUser = dataService.getUsers().find(
        (u) =>
          (tenantEmail && u.email.toLowerCase() === tenantEmail.trim().toLowerCase()) ||
          (cleanPhone && u.phone.replace(/\D/g, '').endsWith(cleanPhone)) ||
          u.name.toLowerCase() === tenantName.trim().toLowerCase()
      );

      if (existingUser) {
        resolvedTenantId = existingUser.id;
        dataService.updateUser(existingUser.id, {
          name: tenantName.trim(),
          phone: tenantPhone.trim(),
          aadhaarMasked: idProofNumber.trim(),
          email: tenantEmail.trim() || existingUser.email,
        });
      } else if (!currentUser || currentUser.role !== 'tenant') {
        resolvedTenantId = `usr-${Date.now()}`;
        const newResident = {
          id: resolvedTenantId,
          name: tenantName.trim(),
          email: tenantEmail.trim() || `${cleanPhone || 'tenant'}@staynest.com`,
          phone: tenantPhone.trim(),
          role: 'tenant' as const,
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
          aadhaarMasked: idProofNumber.trim(),
          pgId: pg.id,
          roomNumber: room.roomNumber,
          createdAt: new Date().toISOString(),
        };
        dataService.addUser(newResident);
      } else {
        dataService.updateUser(currentUser.id, {
          name: tenantName.trim(),
          phone: tenantPhone.trim(),
          aadhaarMasked: idProofNumber.trim(),
        });
      }

      const newBooking: Partial<Booking> = {
        id: `bkg-${Date.now()}`,
        bookingNumber: `SN-BKG-2025-${Math.floor(100 + Math.random() * 900)}`,
        pgId: pg.id,
        pgName: pg.name,
        roomId: room.id,
        roomNumber: room.roomNumber,
        roomType: room.type,
        tenantId: resolvedTenantId || `usr-temp-${Date.now()}`,
        tenantName: tenantName.trim(),
        tenantEmail: tenantEmail.trim(),
        tenantPhone: tenantPhone.trim(),
        bookingDate: new Date().toISOString().split('T')[0],
        moveInDate,
        durationMonths,
        monthlyRent: room.monthlyRent,
        depositAmount: room.securityDeposit,
        totalPaid: 0,
        status: 'pending',
        idProofType,
        idProofNumber: idProofNumber.trim(),
        notes,
      };

      const result = await bookingService.create(newBooking);
      setCreatedBooking(result);
      if (onBookingSuccess) {
        onBookingSuccess(result);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit booking request. Please check room availability.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setCreatedBooking(null);
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={createdBooking ? 'Booking Application Submitted!' : 'Reserve Bed / Room'}
      subtitle={
        createdBooking
          ? `Booking ID: ${createdBooking.bookingNumber}`
          : `${pg.name} • Room ${room.roomNumber} (${room.type} sharing)`
      }
      maxWidth="lg"
    >
      {createdBooking ? (
        <div className="text-center py-3 space-y-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <h4 className="text-xl font-bold text-slate-900">Application Sent to PG Owner</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Your request for Room {createdBooking.roomNumber} at {createdBooking.pgName} has been submitted. The owner has been notified and will review your booking shortly.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-left text-xs space-y-2 text-slate-600">
            <div className="flex justify-between">
              <span>Booking Ref:</span>
              <span className="font-mono font-semibold text-slate-900">{createdBooking.bookingNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>Move-In Date:</span>
              <span className="font-semibold text-slate-900">{createdBooking.moveInDate}</span>
            </div>
            <div className="flex justify-between">
              <span>Monthly Rent:</span>
              <span className="font-semibold text-slate-900">₹{createdBooking.monthlyRent.toLocaleString('en-IN')}/month</span>
            </div>
            <div className="flex justify-between">
              <span>Refundable Deposit:</span>
              <span className="font-semibold text-slate-900">₹{createdBooking.depositAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-800">
                Pending Owner Approval
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Tip: Switch to PG Owner in the top navigation to instantly approve this booking!
          </p>

          <button
            onClick={handleClose}
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Room Summary Header */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-slate-800 text-sm">Room {room.roomNumber}</p>
              <p className="text-slate-500 capitalize">{room.type} Sharing • Floor {room.floor}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-indigo-600 text-base">₹{room.monthlyRent.toLocaleString('en-IN')}<span className="text-xs text-slate-400 font-normal">/mo</span></p>
              <p className="text-slate-400 text-[11px]">Deposit: ₹{room.securityDeposit.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {/* Dates & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Move-In Date
              </label>
              <input
                type="date"
                required
                value={moveInDate}
                onChange={(e) => setMoveInDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Stay Duration</label>
              <select
                value={durationMonths}
                onChange={(e) => setDurationMonths(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
              >
                <option value={3}>3 Months</option>
                <option value={6}>6 Months (Recommended)</option>
                <option value={11}>11 Months (Standard Agreement)</option>
              </select>
            </div>
          </div>

          {/* Tenant Details */}
          <div className="space-y-3 pt-1 border-t border-slate-100">
            <h5 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">Tenant Information</h5>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={tenantPhone}
                  onChange={(e) => setTenantPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={tenantEmail}
                  onChange={(e) => setTenantEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  ID Proof (KYC)
                </label>
                <div className="flex gap-2">
                  <select
                    value={idProofType}
                    onChange={(e) => setIdProofType(e.target.value)}
                    className="w-1/2 px-2 py-2 border border-slate-200 rounded-lg bg-white text-xs"
                  >
                    <option value="Aadhaar Card">Aadhaar</option>
                    <option value="PAN Card">PAN</option>
                    <option value="Passport">Passport</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={idProofNumber}
                    onChange={(e) => setIdProofNumber(e.target.value)}
                    placeholder="XXXX-XXXX-1234"
                    className="w-1/2 px-2 py-2 border border-slate-200 rounded-lg bg-white text-xs"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1 text-xs">Notes / Special Requests (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Need study desk near window, parking spot for 2-wheeler"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"
              />
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-3 text-xs space-y-1.5 text-slate-700">
            <div className="flex justify-between">
              <span>First Month Rent:</span>
              <span className="font-medium">₹{room.monthlyRent.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span>Security Deposit (Refundable):</span>
              <span className="font-medium">₹{room.securityDeposit.toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-1.5 border-t border-indigo-200/60 flex justify-between font-bold text-slate-900">
              <span>Payable upon Owner Approval:</span>
              <span className="text-indigo-600">₹{totalAdvance.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="w-1/3 py-2.5 px-4 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-2/3 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
            >
              {isSubmitting ? 'Submitting Application...' : 'Submit Booking Application'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
