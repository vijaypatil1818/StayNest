import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Clock,
  CheckCircle2,
  Users,
  Search,
  Filter,
  DoorOpen,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { dataService } from '../../services/dataService';
import { Visitor } from '../../types';
import { VisitorModal } from '../../components/modals/VisitorModal';

interface SecurityDashboardProps {
  onNavigate: (path: string) => void;
}

export const SecurityDashboard: React.FC<SecurityDashboardProps> = ({ onNavigate }) => {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'expected' | 'checked_in' | 'checked_out'>('all');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  const reloadData = () => {
    setVisitors(dataService.getVisitors());
  };

  useEffect(() => {
    reloadData();
    const handleUpdate = () => reloadData();
    window.addEventListener('staynest_data_updated', handleUpdate);
    return () => window.removeEventListener('staynest_data_updated', handleUpdate);
  }, []);

  const handleCheckIn = (id: string) => {
    dataService.updateVisitorStatus(id, 'checked_in');
    reloadData();
  };

  const handleCheckOut = (id: string) => {
    dataService.updateVisitorStatus(id, 'checked_out');
    reloadData();
  };

  const expectedCount = visitors.filter((v) => v.status === 'expected').length;
  const insideCount = visitors.filter((v) => v.status === 'checked_in').length;
  const checkedOutCount = visitors.filter((v) => v.status === 'checked_out').length;

  const filteredVisitors = visitors.filter((v) => {
    if (statusFilter !== 'all' && v.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = v.visitorName.toLowerCase().includes(q);
      const matchPass = v.passNumber.toLowerCase().includes(q);
      const matchTenant = v.tenantName.toLowerCase().includes(q);
      const matchRoom = v.roomNumber.toLowerCase().includes(q);
      if (!matchName && !matchPass && !matchTenant && !matchRoom) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Security Gate & Visitor Operations
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Sunrise Residency Main Gate • Guard: Santosh Shinde • Live ID Verification
          </p>
        </div>

        <button
          onClick={() => setIsRegisterModalOpen(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register Walk-in Guest</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Today"
          value={visitors.length}
          subtitle="Processed at Gate"
          icon={Users}
          colorScheme="indigo"
        />
        <StatCard
          title="Currently Inside"
          value={insideCount}
          subtitle="Active on premises"
          icon={DoorOpen}
          colorScheme="sky"
        />
        <StatCard
          title="Expected Guests"
          value={expectedCount}
          subtitle="Pre-authorized by Tenants"
          icon={Clock}
          colorScheme="amber"
        />
        <StatCard
          title="Checked Out"
          value={checkedOutCount}
          subtitle="Departed safely"
          icon={CheckCircle2}
          colorScheme="emerald"
        />
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Visitor Name, Pass Number, Tenant, or Room A-203..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          {(['all', 'checked_in', 'expected', 'checked_out'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors capitalize ${
                statusFilter === filter
                  ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {filter.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Gate Visitor Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            Gate Entry & Exit Roster
          </h3>
          <span className="text-[11px] text-slate-500">
            {filteredVisitors.length} record(s) found
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
              <tr>
                <th className="p-3.5">Visitor Pass</th>
                <th className="p-3.5">Visitor & ID Details</th>
                <th className="p-3.5">Visiting Tenant</th>
                <th className="p-3.5">Visit Purpose</th>
                <th className="p-3.5">Gate Timings</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Gate Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVisitors.map((vis) => (
                <tr key={vis.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-3.5 font-mono font-semibold text-slate-900">
                    {vis.passNumber}
                  </td>

                  <td className="p-3.5">
                    <p className="font-bold text-slate-900">{vis.visitorName}</p>
                    <p className="text-[11px] text-slate-500">{vis.phone}</p>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {vis.idType}: {vis.idNumberMasked}
                    </span>
                  </td>

                  <td className="p-3.5">
                    <p className="font-semibold text-slate-800">{vis.tenantName}</p>
                    <p className="text-[11px] text-indigo-600 font-medium">Room {vis.roomNumber}</p>
                  </td>

                  <td className="p-3.5 max-w-xs">
                    <p className="line-clamp-2 text-[11px]">{vis.purpose}</p>
                    {vis.notes && <p className="text-[10px] text-slate-400 italic">Note: {vis.notes}</p>}
                  </td>

                  <td className="p-3.5 text-[11px]">
                    {vis.checkInTime ? (
                      <p>
                        In:{' '}
                        <strong className="text-slate-800">
                          {new Date(vis.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </strong>
                      </p>
                    ) : (
                      <p className="text-slate-400">Expected: {vis.expectedDate}</p>
                    )}
                    {vis.checkOutTime && (
                      <p className="text-emerald-700">
                        Out:{' '}
                        <strong>
                          {new Date(vis.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </strong>
                      </p>
                    )}
                  </td>

                  <td className="p-3.5">
                    <StatusBadge status={vis.status} type="visitor" />
                  </td>

                  <td className="p-3.5 text-right">
                    {vis.status === 'expected' && (
                      <button
                        onClick={() => handleCheckIn(vis.id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                      >
                        Check In
                      </button>
                    )}

                    {vis.status === 'checked_in' && (
                      <button
                        onClick={() => handleCheckOut(vis.id)}
                        className="px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Check Out
                      </button>
                    )}

                    {vis.status === 'checked_out' && (
                      <span className="text-[11px] text-slate-400 font-medium">Archived</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Modal */}
      <VisitorModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSuccess={() => {
          reloadData();
        }}
        initialStatus="checked_in"
      />
    </div>
  );
};
