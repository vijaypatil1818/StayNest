import React, { useState, useEffect } from 'react';
import {
  Building,
  BedDouble,
  Users,
  CreditCard,
  AlertCircle,
  TrendingUp,
  BookmarkCheck,
  CheckCircle2,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { dataService } from '../../services/dataService';
import { bookingService } from '../../services/bookingService';
import { rentPaymentService } from '../../services/rentPaymentService';
import { Booking, RentInvoice } from '../../types';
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
  Legend,
} from 'recharts';

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month' | 'year'>('month');
  const [bookings, setBookings] = useState<Booking[]>(() => dataService.getBookings());
  const [invoices, setInvoices] = useState<RentInvoice[]>(() => dataService.getInvoices());

  useEffect(() => {
    bookingService.getAll().then(setBookings).catch(() => {});
    rentPaymentService.getAll().then(setInvoices).catch(() => {});
  }, []);

  const complaints = dataService.getComplaints();

  const totalCollected = invoices.reduce((acc, inv) => acc + (inv.paidAmount || 0), 0);
  const totalPending = invoices.reduce((acc, inv) => acc + (inv.pendingAmount || 0), 0);
  const overdueCount = invoices.filter((inv) => inv.status === 'overdue').length;

  // Revenue chart data
  const revenueData = [
    { month: 'Oct', revenue: 980000, collected: 940000 },
    { month: 'Nov', revenue: 1040000, collected: 990000 },
    { month: 'Dec', revenue: 1080000, collected: 1020000 },
    { month: 'Jan', revenue: 1110000, collected: 1060000 },
    { month: 'Feb', revenue: 1125000, collected: 1090000 },
    { month: 'Mar', revenue: 1136000, collected: 988000 },
  ];

  // Room occupancy donut data
  const occupancyData = [
    { name: 'Occupied', value: 142, color: '#4f46e5' }, // indigo
    { name: 'Available', value: 32, color: '#10b981' }, // emerald
    { name: 'Maintenance', value: 12, color: '#f43f5e' }, // rose
  ];

  // Complaint categories breakdown
  const complaintCategoriesData = [
    { category: 'Internet / Wi-Fi', count: 7 },
    { category: 'Plumbing', count: 4 },
    { category: 'Housekeeping', count: 3 },
    { category: 'AC / Geyser', count: 2 },
    { category: 'Electricity', count: 2 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Administrator Global Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            System overview across all 12 registered PG properties and 186 rooms
          </p>
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shadow-2xs text-xs font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
          {(['today', 'week', 'month', 'year'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setTimeFilter(filter)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${
                timeFilter === filter
                  ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {filter === 'today' ? 'Today' : filter === 'week' ? 'This Week' : filter === 'month' ? 'This Month' : 'This Year'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total PGs"
          value="12"
          subtitle="Pune & Bengaluru Clusters"
          icon={Building}
          colorScheme="indigo"
          onClick={() => onNavigate('/admin/pgs')}
        />
        <StatCard
          title="Total Rooms"
          value="186"
          subtitle="142 Occupied • 32 Vacant"
          icon={BedDouble}
          colorScheme="sky"
          onClick={() => onNavigate('/admin/rooms')}
        />
        <StatCard
          title="Total Tenants"
          value="142"
          subtitle="98% Aadhaar Verified"
          icon={Users}
          colorScheme="emerald"
          trend={{ value: '8.4%', isPositive: true }}
          onClick={() => onNavigate('/admin/tenants')}
        />
        <StatCard
          title="Rent Collected"
          value={`₹${totalCollected.toLocaleString('en-IN')}`}
          subtitle={`₹${totalPending.toLocaleString('en-IN')} pending • ${overdueCount} overdue`}
          icon={CreditCard}
          colorScheme="emerald"
          trend={{ value: `${invoices.length} Invoices`, isPositive: true }}
          onClick={() => onNavigate('/admin/payments')}
        />
      </div>

      {/* Second Row: Specific Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Occupied Beds"
          value="142"
          subtitle="76.3% Occupancy rate"
          icon={CheckCircle2}
          colorScheme="indigo"
        />
        <StatCard
          title="Vacant Beds"
          value="32"
          subtitle="Ready for instant booking"
          icon={TrendingUp}
          colorScheme="emerald"
        />
        <StatCard
          title="Under Maintenance"
          value="12"
          subtitle="Painting & plumbing overhaul"
          icon={AlertCircle}
          colorScheme="rose"
        />
        <StatCard
          title="Open Complaints"
          value="18"
          subtitle="4 Critical • 14 Normal"
          icon={AlertCircle}
          colorScheme="amber"
          onClick={() => onNavigate('/admin/complaints')}
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Monthly Revenue & Collection (INR)</h3>
              <p className="text-[11px] text-slate-500">Billed amount vs Realized cashflow over the past 6 months</p>
            </div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
              ₹11.36 Lakhs / mo
            </span>
          </div>

          <div className="h-64 text-xs">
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
                  formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Amount']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="revenue" name="Billed Revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collected" name="Collected Cash" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room Occupancy Donut */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Room Occupancy Breakdown</h3>
            <p className="text-[11px] text-slate-500">Total capacity: 186 beds</p>
          </div>

          <div className="h-48 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {occupancyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [`${val} beds`, 'Count']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-extrabold text-slate-900">76.3%</span>
              <span className="text-[10px] text-slate-400 font-medium">Occupied</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-100">
            <div>
              <span className="w-2 h-2 rounded-full bg-indigo-600 inline-block mr-1" />
              <p className="font-bold text-slate-900 text-sm">142</p>
              <p className="text-[10px] text-slate-500">Occupied</p>
            </div>
            <div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block mr-1" />
              <p className="font-bold text-slate-900 text-sm">32</p>
              <p className="text-[10px] text-slate-500">Available</p>
            </div>
            <div>
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block mr-1" />
              <p className="font-bold text-slate-900 text-sm">12</p>
              <p className="text-[10px] text-slate-500">Maint.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Complaints by Category & Recent Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Complaints Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Open Complaints by Category</h3>
            <button
              onClick={() => onNavigate('/admin/complaints')}
              className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              View all
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {complaintCategoriesData.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700 text-[11px]">
                  <span>{cat.category}</span>
                  <span className="font-bold text-slate-900">{cat.count} tickets</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full"
                    style={{ width: `${(cat.count / 18) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <BookmarkCheck className="w-4 h-4 text-indigo-600" /> Recent Bookings
            </h3>
            <button
              onClick={() => onNavigate('/admin/bookings')}
              className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              Manage
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {bookings.slice(0, 3).map((bkg) => (
              <div key={bkg.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{bkg.tenantName}</span>
                  <StatusBadge status={bkg.status} type="booking" />
                </div>
                <p className="text-[11px] text-slate-500">
                  {bkg.pgName} • Room {bkg.roomNumber} ({bkg.roomType})
                </p>
                <div className="flex justify-between text-[10px] text-slate-400 pt-0.5">
                  <span>Move In: {bkg.moveInDate}</span>
                  <span className="font-semibold text-slate-700">₹{bkg.monthlyRent.toLocaleString('en-IN')}/mo</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-emerald-600" /> Recent Payments
            </h3>
            <button
              onClick={() => onNavigate('/admin/payments')}
              className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              All Invoices
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {invoices.slice(0, 3).map((inv) => (
              <div key={inv.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{inv.tenantName}</span>
                  <StatusBadge status={inv.status} type="invoice" />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>{inv.month} {inv.year} ({inv.roomNumber})</span>
                  <span className="font-bold text-slate-900">₹{inv.totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-[10px] text-slate-400 font-mono">
                  {inv.paymentMethod ? `${inv.paymentMethod} • ${inv.transactionRef?.slice(0, 16)}...` : `Due: ${inv.dueDate}`}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
