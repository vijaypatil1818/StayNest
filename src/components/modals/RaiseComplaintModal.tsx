import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Complaint, ComplaintCategory, ComplaintPriority } from '../../types';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Image as ImageIcon } from 'lucide-react';

interface RaiseComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (complaint: Complaint) => void;
}

export const RaiseComplaintModal: React.FC<RaiseComplaintModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { currentUser } = useAuth();
  const [category, setCategory] = useState<ComplaintCategory>('internet');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<ComplaintPriority>('medium');
  const [roomNumber, setRoomNumber] = useState(currentUser?.roomNumber || 'A-203');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');

  const categories: { id: ComplaintCategory; label: string }[] = [
    { id: 'internet', label: 'Wi-Fi / Internet' },
    { id: 'plumbing', label: 'Plumbing & Taps' },
    { id: 'electricity', label: 'Electricity & Lighting' },
    { id: 'cleaning', label: 'Cleaning & Housekeeping' },
    { id: 'ac', label: 'Air Conditioner / Geyser' },
    { id: 'furniture', label: 'Furniture & Bedding' },
    { id: 'water', label: 'Drinking Water' },
    { id: 'security', label: 'Security & Gate' },
    { id: 'other', label: 'Other' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Please provide both title and description.');
      return;
    }

    // A complaint is authored by the resident who is experiencing the problem.
    // Without this, whoever clicks the button is written into the tenant fields —
    // an owner raising a ticket would be recorded as having raised it as a tenant.
    if (!currentUser || currentUser.role !== 'tenant') {
      setError('Only a tenant can raise a complaint. Sign in with the tenant account for this room.');
      return;
    }

    const pgId = currentUser.pgId || 'pg-1';
    const pg = dataService.getPGById(pgId);

    const newTicket: Complaint = {
      id: `cmp-${Date.now()}`,
      ticketNumber: `CMP-${Math.floor(1000 + Math.random() * 9000)}`,
      tenantId: currentUser.id,
      tenantName: currentUser.name,
      tenantPhone: currentUser.phone,
      pgId,
      pgName: pg?.name || 'Unknown PG',
      roomId: 'rm-101',
      roomNumber,
      category,
      title: title.trim(),
      description: description.trim(),
      priority,
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      imageUrl: imageUrl || undefined,
      comments: [
        {
          id: `comm-${Date.now()}`,
          senderName: currentUser.name,
          role: currentUser.role,
          message: 'Ticket created with priority ' + priority.toUpperCase(),
          timestamp: new Date().toISOString(),
        },
      ],
    };

    dataService.addComplaint(newTicket);
    if (onSuccess) onSuccess(newTicket);
    handleClose();
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setImageUrl('');
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Raise a Maintenance Request / Complaint"
      subtitle="Our management and technician team will be notified immediately"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Category & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Issue Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Priority Level</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="low">Low - Routine issue</option>
              <option value="medium">Medium - Normal resolution</option>
              <option value="high">High - Affecting daily routine</option>
              <option value="critical">Critical - Urgent attention</option>
            </select>
          </div>
        </div>

        {/* Room selection */}
        <div>
          <label className="block font-medium text-slate-700 mb-1">Room / Location</label>
          <input
            type="text"
            required
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            placeholder="e.g. Room A-203 or Common Kitchen"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
          />
        </div>

        {/* Title */}
        <div>
          <label className="block font-medium text-slate-700 mb-1">Brief Title / Headline</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Wi-Fi router on 2nd floor disconnecting repeatedly"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block font-medium text-slate-700 mb-1">Detailed Description</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened, when it started, and any symptoms..."
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
          />
        </div>

        {/* Optional photo URL or preset */}
        <div>
          <label className="block font-medium text-slate-700 mb-1 flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
            Attach Photo (Optional URL)
          </label>
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg or leave blank"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
          />
        </div>

        {/* Action buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs transition-colors"
          >
            Submit Complaint
          </button>
        </div>
      </form>
    </Modal>
  );
};
