import React from 'react';
import { BookingStatus, ComplaintPriority, ComplaintStatus, InvoiceStatus, RoomStatus, VisitorStatus } from '../../types';

interface StatusBadgeProps {
  status:
    | BookingStatus
    | ComplaintStatus
    | ComplaintPriority
    | InvoiceStatus
    | RoomStatus
    | VisitorStatus
    | string;
  type?: 'booking' | 'complaint' | 'priority' | 'invoice' | 'room' | 'visitor' | 'general';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'general' }) => {
  const formatLabel = (s: string) => {
    return s
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getStyle = (): { bg: string; text: string; dot: string } => {
    const s = status.toLowerCase();

    // Positive / Success states
    if (['approved', 'resolved', 'closed', 'paid', 'available', 'checked_out', 'active'].includes(s)) {
      return {
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
        text: 'text-emerald-700',
        dot: 'bg-emerald-500',
      };
    }

    // In Progress / Warning / Active states
    if (['pending', 'in_progress', 'assigned', 'partially_occupied', 'expected', 'partially_paid', 'medium', 'notice_period'].includes(s)) {
      return {
        bg: 'bg-amber-50 text-amber-700 border-amber-200/60',
        text: 'text-amber-700',
        dot: 'bg-amber-500',
      };
    }

    // Info / Checked in / High priority
    if (['checked_in', 'high', 'occupied'].includes(s)) {
      return {
        bg: 'bg-blue-50 text-blue-700 border-blue-200/60',
        text: 'text-blue-700',
        dot: 'bg-blue-500',
      };
    }

    // Critical / Danger / Rejected / Overdue / Maintenance
    if (['rejected', 'cancelled', 'overdue', 'critical', 'maintenance', 'open'].includes(s)) {
      return {
        bg: 'bg-rose-50 text-rose-700 border-rose-200/60',
        text: 'text-rose-700',
        dot: 'bg-rose-500',
      };
    }

    return {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      text: 'text-slate-700',
      dot: 'bg-slate-400',
    };
  };

  const style = getStyle();

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border ${style.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      <span>{formatLabel(status)}</span>
    </span>
  );
};
