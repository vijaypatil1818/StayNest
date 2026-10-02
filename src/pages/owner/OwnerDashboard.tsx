import React, { useState, useEffect } from 'react';
import {
  BedDouble,
  Users,
  CreditCard,
  AlertCircle,
  Building,
  CheckCircle2,
  TrendingUp,
  BookmarkCheck,
  Calendar,
  Check,
  X,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { dataService } from '../../services/dataService';
import { bookingService } from '../../services/bookingService';
import { rentPaymentService } from '../../services/rentPaymentService';
import { Booking, RentInvoice, Complaint } from '../../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';

interface OwnerDashboardProps {
  onNavigate: (path: string) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ onNavigate }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [invoices, setInvoices] = useState<RentInvoice[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  const loadData = async () => {
    try {
      const invList = await rentPaymentService.getAll();
      setInvoices(invList);
    } catch {
      setInvoices(dataService.getInvoices());
    }
    setComplaints(dataService.getComplaints());
    try {
      const bList = await bookingService.getAll();
      setBookings(bList);
    } catch {
      setBookings(dataService.getBookings());
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproveBooking = async (id: string) => {
    try {
      await bookingService.updateStatus(id, 'approved');
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to approve booking');
    }
  };

  const handleRejectBooking = async (id: string) => {
    const reason = window.prompt('Enter reason for rejection:', 'No bed available');
    if (reason !== null) {
      try {
        await bookingService.updateStatus(id, 'rejected', reason);
        await loadData();
      } catch (err: any) {
        alert(err.message || 'Failed to reject booking');
      }
    }
  };

  // Owner specific metrics (Sunrise Residency + Urban Nest)
  const totalOwnerRooms = 95;
  const occupiedRooms = 82;
  const availableRooms = 13;
  const totalTenants = 82;
  const totalCollected = invoices.reduce((acc, inv) => acc + (inv.paidAmount || 0), 0);
  const pendingRent = invoices.reduce((acc, inv) => acc + (inv.pendingAmount || 0), 0);
  const overdueCount = invoices.filter((inv) => inv.status === 'overdue').length;
  const openComplaintsCount = complaints.filter((c) => c.status !== 'closed' && c.status !== 'resolved').length;

  const revenueData = [
    { month: 'Oct', revenue: 610000 },
    { month: 'Nov', revenue: 635000 },
    { month: 'Dec', revenue: 650000 },
    { month: 'Jan', revenue: 670000 },
    { month: 'Feb', revenue: 680000 },
    { month: 'Mar', revenue: 684000 },
  ];

  const occupancyPie = [
    { name: 'Occupied', value: 82, color: '#4f46e5' },
    { name: 'Available', value: 13, color: '#10b981' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            PG Owner Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Welcome back, Rajesh Sharma • Managing <strong className="text-slate-800">Sunrise Residency</strong> & <strong className="text-slate-800">Urban Nest PG</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('/owner/pgs')}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Building className="w-4 h-4" />
            <span>Manage Properties</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Rooms"
          value={totalOwnerRooms}
          subtitle={`${occupiedRooms} Occupied • ${availableRooms} Vacant`}
          icon={BedDouble}
          colorScheme="indigo"
          onClick={() => onNavigate('/owner/rooms')}
        />
        <StatCard
          title="Total Active Tenants"
          value={totalTenants}
          subtitle="All KYC Verified"
          icon={Users}
          colorScheme="sky"
          trend={{ value: '6.2%', isPositive: true }}
          onClick={() => onNavigate('/owner/tenants')}
        />
        <StatCard
          title="Rent Collection"
          value={totalCollected > 0 ? `₹${totalCollected.toLocaleString('en-IN')}` : '₹0'}
          subtitle={`₹${pendingRent.toLocaleString('en-IN')} pending (${overdueCount} overdue)`}
          icon={CreditCard}
          colorScheme="emerald"
          onClick={() => onNavigate('/owner/rent')}
        />
        <StatCard
          title="Active Complaints"
          value={openComplaintsCount}
          subtitle="Requires attention"
          icon={AlertCircle}
          colorScheme="rose"
          onClick={() => onNavigate('/owner/complaints')}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Growth Bar */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Monthly Collections (Last 6 Months)</h3>
              <p className="text-[11px] text-slate-500">Steady occupancy growth across Kothrud and Wakad</p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
              97.5% Realization
            </span>
          </div>

          <div className="h-60 text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <Tooltip
                  formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Occupancy Donut */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Portfolio Occupancy</h3>
            <p className="text-[11px] text-slate-500">82 of 95 beds booked</p>
          </div>

          <div className="h-44 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyPie}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {occupancyPie.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-bold text-slate-900">86.3%</span>
              <span className="text-[10px] text-slate-400 font-medium">Occupied</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-xs pt-2 border-t border-slate-100">
            <div>
              <span className="w-2 h-2 rounded-full bg-indigo-600 inline-block mr-1" />
              <span className="font-bold text-slate-900">82 Occupied</span>
            </div>
            <div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block mr-1" />
              <span className="font-bold text-slate-900">13 Available</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bookings Awaiting Approval & Live Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bookings requiring action */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <BookmarkCheck className="w-4 h-4 text-indigo-600" />
                Booking Requests & Approvals
              </h3>
              <p className="text-[11px] text-slate-500">Approve or reject new tenant applications</p>
            </div>
            <button
              onClick={() => onNavigate('/owner/bookings')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View all
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-xl space-y-2 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{b.tenantName}</h4>
                    <p className="text-[11px] text-slate-500">
                      {b.roomNumber} ({b.roomType} sharing) • Move in: {b.moveInDate}
                    </p>
                  </div>
                  <StatusBadge status={b.status} type="booking" />
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-600 pt-1 border-t border-slate-200/60">
                  <span>Rent: ₹{b.monthlyRent.toLocaleString('en-IN')}/mo</span>
                  <span>Deposit: ₹{b.depositAmount.toLocaleString('en-IN')}</span>

                  {b.status === 'pending' ? (
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleApproveBooking(b.id)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center gap-1 shadow-2xs"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleRejectBooking(b.id)}
                        className="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg font-semibold border border-rose-200 flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-slate-400 font-mono text-[10px]">{b.bookingNumber}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Complaints Requiring Resolution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                Maintenance Complaints
              </h3>
              <p className="text-[11px] text-slate-500">Active tenant tickets in Sunrise Residency</p>
            </div>
            <button
              onClick={() => onNavigate('/owner/complaints')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Manage all
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-xl space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      {c.category} • {c.ticketNumber}
                    </span>
                    <h4 className="font-bold text-slate-900">{c.title}</h4>
                    <p className="text-[11px] text-slate-500">
                      Raised by {c.tenantName} ({c.roomNumber})
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={c.status} type="complaint" />
                    <StatusBadge status={c.priority} type="priority" />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-1 border-t border-slate-200/60 text-[11px]">
                  <span className="text-slate-500">
                    Assigned: <strong className="text-slate-700">{c.assignedTo || 'Unassigned'}</strong>
                  </span>

                  <button
                    onClick={() => onNavigate('/owner/complaints')}
                    className="text-indigo-600 font-semibold hover:underline"
                  >
                    Update Status →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
