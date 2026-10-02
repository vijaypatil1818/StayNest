import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { RentInvoice, Booking } from '../../types';
import { bookingService, parseBookingNumericId } from '../../services/bookingService';
import { parsePgNumericId } from '../../services/pgService';
import { parseRoomNumericId } from '../../services/roomService';
import { parseUserNumericId, rentPaymentService } from '../../services/rentPaymentService';
import { Loader2, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvoiceCreated: (invoice: RentInvoice) => void;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({
  isOpen,
  onClose,
  onInvoiceCreated,
}) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [month, setMonth] = useState<string>('April');
  const [year, setYear] = useState<number>(2026);
  const [rentAmount, setRentAmount] = useState<number>(8500);
  const [maintenanceAmount, setMaintenanceAmount] = useState<number>(500);
  const [electricityAmount, setElectricityAmount] = useState<number>(400);
  const [dueDate, setDueDate] = useState<string>('2026-04-05');
  const [isLoadingBookings, setIsLoadingBookings] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setIsLoadingBookings(true);
      bookingService
        .getAll({ status: 'approved' })
        .then((list) => {
          setBookings(list);
          if (list.length > 0) {
            const first = list[0];
            setSelectedBookingId(first.id);
            setRentAmount(first.monthlyRent || 8500);
          }
        })
        .catch((err) => {
          console.error('Failed to load bookings', err);
        })
        .finally(() => {
          setIsLoadingBookings(false);
        });
    }
  }, [isOpen]);

  const selectedBooking = bookings.find((b) => b.id === selectedBookingId);

  const handleBookingChange = (id: string) => {
    setSelectedBookingId(id);
    const b = bookings.find((item) => item.id === id);
    if (b) {
      setRentAmount(b.monthlyRent || 8500);
    }
  };

  const handleMonthChange = (newMonth: string) => {
    setMonth(newMonth);
    const mIndex = MONTHS.indexOf(newMonth) + 1;
    const mStr = mIndex < 10 ? `0${mIndex}` : `${mIndex}`;
    setDueDate(`${year}-${mStr}-05`);
  };

  const totalCalculated = rentAmount + maintenanceAmount + electricityAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) {
      setErrorMessage('Please select an active tenant booking.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const payload = {
        tenantId: parseUserNumericId(selectedBooking.tenantId),
        bookingId: parseBookingNumericId(selectedBooking.id),
        pgId: parsePgNumericId(selectedBooking.pgId),
        roomId: parseRoomNumericId(selectedBooking.roomId),
        billingMonth: month,
        billingYear: Number(year),
        rentAmount: Number(rentAmount),
        maintenanceAmount: Number(maintenanceAmount),
        electricityAmount: Number(electricityAmount),
        totalAmount: Number(totalCalculated),
        dueDate,
      };

      const created = await rentPaymentService.create(payload);
      onInvoiceCreated(created);
      onClose();
    } catch (err: any) {
      console.error('Invoice creation failed', err);
      setErrorMessage(err.message || 'Failed to create rent invoice.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Issue Rent Invoice"
      subtitle="Generate an authoritative billing statement in MySQL ledger"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
            <div className="flex-1">
              <p className="font-semibold">Creation Error</p>
              <p className="mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Tenant & Booking Selection */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Active Tenant & Booking *
          </label>
          {isLoadingBookings ? (
            <div className="flex items-center gap-2 py-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span>Loading verified tenant bookings...</span>
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
              No approved bookings found. Please approve an active tenant booking first.
            </p>
          ) : (
            <select
              value={selectedBookingId}
              onChange={(e) => handleBookingChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.tenantName} • Room {b.roomNumber} ({b.pgName})
                </option>
              ))}
            </select>
          )}
        </div>

        {selectedBooking && (
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 grid grid-cols-2 gap-2 text-slate-600">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Property</span>
              <p className="font-medium text-slate-800">{selectedBooking.pgName}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Room Assigned</span>
              <p className="font-medium text-slate-800">
                Room {selectedBooking.roomNumber} ({selectedBooking.roomType})
              </p>
            </div>
          </div>
        )}

        {/* Month & Year Selection */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Billing Month *</label>
            <select
              value={month}
              onChange={(e) => handleMonthChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Billing Year *</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value, 10) || 2026)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
        </div>

        {/* Fee Breakdown */}
        <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
          <p className="font-semibold text-slate-800">Fee Breakdown (₹)</p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-slate-500 mb-0.5">Rent Amount *</label>
              <input
                type="number"
                min="0"
                value={rentAmount}
                onChange={(e) => setRentAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-medium"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-0.5">Maintenance</label>
              <input
                type="number"
                min="0"
                value={maintenanceAmount}
                onChange={(e) => setMaintenanceAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-0.5">Electricity</label>
              <input
                type="number"
                min="0"
                value={electricityAmount}
                onChange={(e) => setElectricityAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-medium"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs">
            <span className="font-bold text-slate-700">Total Payable:</span>
            <span className="font-extrabold text-indigo-700 text-sm">
              ₹{totalCalculated.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Due Date *</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || bookings.length === 0}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Invoice...</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>Issue Invoice</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};
