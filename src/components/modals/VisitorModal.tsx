import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Visitor, VisitorStatus } from '../../types';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { UserCheck } from 'lucide-react';

interface VisitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (visitor: Visitor) => void;
  initialStatus?: VisitorStatus;
}

export const VisitorModal: React.FC<VisitorModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialStatus = 'expected',
}) => {
  const { currentUser, role } = useAuth();
  const [visitorName, setVisitorName] = useState('');
  const [phone, setPhone] = useState('');
  const [idType, setIdType] = useState<'Aadhaar' | 'Driving License' | 'Voter ID' | 'Passport'>('Aadhaar');
  const [idNumber, setIdNumber] = useState('');
  const [tenantName, setTenantName] = useState(
    role === 'tenant' ? currentUser?.name || 'Rahul Patil' : 'Rahul Patil'
  );
  const [roomNumber, setRoomNumber] = useState(
    role === 'tenant' ? currentUser?.roomNumber || 'A-203' : 'A-203'
  );
  const [purpose, setPurpose] = useState('');
  const [expectedDate, setExpectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [autoCheckIn, setAutoCheckIn] = useState(role === 'security');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !phone.trim() || !purpose.trim()) {
      return;
    }

    const masked =
      idNumber.length > 4
        ? 'XXXX-XXXX-' + idNumber.slice(-4)
        : 'XXXX-XXXX-9901';

    const now = new Date().toISOString();
    const finalStatus: VisitorStatus = autoCheckIn ? 'checked_in' : 'expected';

    const newVisitor: Visitor = {
      id: `vis-${Date.now()}`,
      passNumber: `VIS-2025-${Math.floor(100 + Math.random() * 900)}`,
      visitorName: visitorName.trim(),
      phone: phone.trim(),
      idType,
      idNumberMasked: masked,
      tenantId: currentUser?.id || 'usr-tenant-1',
      tenantName,
      pgId: 'pg-1',
      pgName: 'Sunrise Residency',
      roomNumber,
      purpose: purpose.trim(),
      expectedDate,
      checkInTime: autoCheckIn ? now : undefined,
      status: finalStatus,
      photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    };

    dataService.addVisitor(newVisitor);
    if (onSuccess) onSuccess(newVisitor);
    handleClose();
  };

  const handleClose = () => {
    setVisitorName('');
    setPhone('');
    setIdNumber('');
    setPurpose('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={role === 'security' ? 'Register Walk-in Visitor at Gate' : 'Pre-Authorize Expected Guest / Visitor'}
      subtitle="Maintains security gate records and notifies tenant & guard"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Visitor Full Name</label>
            <input
              type="text"
              required
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="e.g. Ramesh Patil"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Contact Phone</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">ID Proof Type</label>
            <select
              value={idType}
              onChange={(e) => setIdType(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            >
              <option value="Aadhaar">Aadhaar Card</option>
              <option value="Driving License">Driving License</option>
              <option value="Voter ID">Voter ID</option>
              <option value="Passport">Passport</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">ID Number (Last 4 digits or full)</label>
            <input
              type="text"
              required
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value)}
              placeholder="e.g. 8831"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Visiting Tenant</label>
            <input
              type="text"
              required
              value={tenantName}
              onChange={(e) => setTenantName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Room Number</label>
            <input
              type="text"
              required
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">Visit Purpose</label>
          <input
            type="text"
            required
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="e.g. Family visit, Delivering books, Project discussion"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Visit Date</label>
            <input
              type="date"
              required
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div className="pt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoCheckIn}
                onChange={(e) => setAutoCheckIn(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300"
              />
              <span className="text-slate-700 font-medium">Check-In Immediately at Gate</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs transition-colors"
          >
            <UserCheck className="w-4 h-4" />
            <span>{autoCheckIn ? 'Register & Check In' : 'Create Gate Pass'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
