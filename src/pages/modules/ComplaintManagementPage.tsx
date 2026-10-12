import React, { useState, useEffect } from 'react';
import { dataService } from '../../services/dataService';
import { Complaint, ComplaintStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  AlertCircle,
  Plus,
  MessageSquare,
  CheckCircle2,
  Clock,
  Send,
  UserCheck,
  Check,
} from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { RaiseComplaintModal } from '../../components/modals/RaiseComplaintModal';

export const ComplaintManagementPage: React.FC = () => {
  const { role, currentUser } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isRaiseModalOpen, setIsRaiseModalOpen] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [assignedTechnician, setAssignedTechnician] = useState('');

  const reloadData = () => {
    let list: Complaint[] = [];
    if (role === 'tenant') {
      list = dataService.getComplaints(currentUser?.id);
    } else {
      list = dataService.getComplaints();
    }
    setComplaints(list);
    if (selectedComplaint) {
      const refreshed = list.find((c) => c.id === selectedComplaint.id);
      setSelectedComplaint(refreshed || list[0] || null);
    } else if (list.length > 0) {
      setSelectedComplaint(list[0]);
    }
  };

  useEffect(() => {
    reloadData();
    const handleUpdate = () => reloadData();
    window.addEventListener('staynest_data_updated', handleUpdate);
    return () => window.removeEventListener('staynest_data_updated', handleUpdate);
  }, [role, currentUser]);

  const handleStatusAdvance = (nextStatus: ComplaintStatus) => {
    if (!selectedComplaint) return;
    dataService.updateComplaintStatus(
      selectedComplaint.id,
      nextStatus,
      assignedTechnician || selectedComplaint.assignedTo,
      `Status transitioned to ${nextStatus.toUpperCase().replace('_', ' ')}`,
      role,
      currentUser?.name || 'Staff'
    );
    reloadData();
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint || !newComment.trim()) return;

    dataService.addComplaintComment(
      selectedComplaint.id,
      currentUser?.name || 'User',
      role,
      newComment.trim()
    );
    setNewComment('');
    reloadData();
  };

  const steps: ComplaintStatus[] = ['open', 'assigned', 'in_progress', 'resolved', 'closed'];

  const getStepIndex = (status: ComplaintStatus) => steps.indexOf(status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Maintenance & Grievance Operations
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            5-stage state machine tracking for plumbing, Wi-Fi, electricity, and room appliances
          </p>
        </div>

        {/* Only a resident raises a complaint. Owners and admins act on existing
            tickets instead. ponytail: no raise-on-behalf-of-tenant flow yet —
            add a tenant picker here if owners need to log walk-in complaints. */}
        {role === 'tenant' && (
        <button
          onClick={() => setIsRaiseModalOpen(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Raise New Maintenance Ticket</span>
        </button>
        )}
      </div>

      {/* Main 2-Column Layout: Left List & Right Detail Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Ticket Roster */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Tickets ({complaints.length})
            </span>
          </div>

          <div className="space-y-2.5 max-h-[750px] overflow-y-auto">
            {complaints.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
                No complaints recorded.
              </div>
            ) : (
              complaints.map((c) => {
                const isSelected = selectedComplaint?.id === c.id;

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedComplaint(c)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all text-xs space-y-2 ${
                      isSelected
                        ? 'border-indigo-600 bg-white shadow-sm ring-2 ring-indigo-600/10'
                        : 'border-slate-200/80 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-slate-400">{c.ticketNumber}</span>
                          <span className="capitalize text-[10px] px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-700">
                            {c.category}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">{c.title}</h4>
                      </div>
                      <StatusBadge status={c.status} type="complaint" />
                    </div>

                    <p className="text-slate-600 line-clamp-2 text-xs">{c.description}</p>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                      <span>Room {c.roomNumber} ({c.tenantName})</span>
                      <StatusBadge status={c.priority} type="priority" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Ticket Detail & Interactive Lifecycle Timeline */}
        <div className="lg:col-span-7">
          {selectedComplaint ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6 text-xs">
              {/* Ticket Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-400">{selectedComplaint.ticketNumber}</span>
                    <StatusBadge status={selectedComplaint.priority} type="priority" />
                    <span className="capitalize px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                      {selectedComplaint.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedComplaint.title}</h3>
                  <p className="text-slate-500">
                    Reported by <strong className="text-slate-800">{selectedComplaint.tenantName}</strong> ({selectedComplaint.tenantPhone}) • Room {selectedComplaint.roomNumber}
                  </p>
                </div>

                <StatusBadge status={selectedComplaint.status} type="complaint" />
              </div>

              {/* Visual State Machine Progression Timeline */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Lifecycle State Machine Timeline
                </span>
                <div className="grid grid-cols-5 gap-1 p-2 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  {steps.map((st, idx) => {
                    const currentIdx = getStepIndex(selectedComplaint.status);
                    const isPassed = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div key={st} className="space-y-1">
                        <div
                          className={`w-6 h-6 rounded-full mx-auto flex items-center justify-center font-bold text-[10px] transition-colors ${
                            isCurrent
                              ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                              : isPassed
                              ? 'bg-emerald-500 text-white'
                              : 'bg-slate-200 text-slate-400'
                          }`}
                        >
                          {isPassed ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                        </div>
                        <span
                          className={`text-[10px] capitalize block ${
                            isCurrent ? 'font-bold text-indigo-700' : isPassed ? 'text-slate-700 font-medium' : 'text-slate-400'
                          }`}
                        >
                          {st.replace('_', ' ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100 space-y-1">
                <span className="font-semibold text-slate-800">Issue Description:</span>
                <p className="text-slate-600 leading-relaxed text-xs">{selectedComplaint.description}</p>
                {selectedComplaint.imageUrl && (
                  <div className="mt-2">
                    <img src={selectedComplaint.imageUrl} alt="" className="rounded-lg h-32 object-cover border" />
                  </div>
                )}
              </div>

              {/* Status Action Controls */}
              <div className="p-4 bg-indigo-50/40 border border-indigo-100 rounded-xl space-y-3">
                <span className="font-bold text-indigo-950 text-xs">Advance Ticket Workflow:</span>

                <div className="flex flex-wrap items-center gap-2">
                  {role !== 'tenant' && (
                    <>
                      {selectedComplaint.status === 'open' && (
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <input
                            type="text"
                            placeholder="Assign technician (e.g. Ramesh Plumber)"
                            value={assignedTechnician}
                            onChange={(e) => setAssignedTechnician(e.target.value)}
                            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs"
                          />
                          <button
                            onClick={() => handleStatusAdvance('assigned')}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
                          >
                            Assign Ticket
                          </button>
                        </div>
                      )}

                      {selectedComplaint.status === 'assigned' && (
                        <button
                          onClick={() => handleStatusAdvance('in_progress')}
                          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center gap-1.5"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Mark In Progress</span>
                        </button>
                      )}

                      {selectedComplaint.status === 'in_progress' && (
                        <button
                          onClick={() => handleStatusAdvance('resolved')}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Resolved</span>
                        </button>
                      )}
                    </>
                  )}

                  {/* Tenant can close if resolved */}
                  {(selectedComplaint.status === 'resolved' || role !== 'tenant') && selectedComplaint.status !== 'closed' && (
                    <button
                      onClick={() => handleStatusAdvance('closed')}
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Verify & Close Ticket</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Comments Feed */}
              <div className="space-y-3 pt-2">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  Activity & Communication History ({selectedComplaint.comments.length})
                </span>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedComplaint.comments.map((comm) => (
                    <div key={comm.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="font-bold text-slate-800">
                          {comm.senderName} ({comm.role})
                        </span>
                        <span className="text-slate-400">
                          {new Date(comm.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-600 text-xs">{comm.message}</p>
                    </div>
                  ))}
                </div>

                {/* Add comment form */}
                <form onSubmit={handleSendComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    required
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Post status update or comment..."
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-xs flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
              Select a complaint from the list to view its progression timeline.
            </div>
          )}
        </div>
      </div>

      <RaiseComplaintModal
        isOpen={isRaiseModalOpen}
        onClose={() => setIsRaiseModalOpen(false)}
        onSuccess={() => {
          reloadData();
        }}
      />
    </div>
  );
};
