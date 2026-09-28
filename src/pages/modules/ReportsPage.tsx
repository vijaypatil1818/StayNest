import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Printer,
  Calendar,
  CreditCard,
  Building,
  Users,
  CheckCircle2,
} from 'lucide-react';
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
import { dataService } from '../../services/dataService';

export const ReportsPage: React.FC = () => {
  const [activeReportTab, setActiveReportTab] = useState<'revenue' | 'occupancy' | 'collection' | 'complaints'>('revenue');
  const [selectedProperty, setSelectedProperty] = useState('all');

  const pgs = dataService.getPGs();
  const invoices = dataService.getInvoices();

  const monthlyCollections = [
    { month: 'Oct 2024', totalBilled: 980000, collected: 940000, pending: 40000 },
    { month: 'Nov 2024', totalBilled: 1040000, collected: 990000, pending: 50000 },
    { month: 'Dec 2024', totalBilled: 1080000, collected: 1020000, pending: 60000 },
    { month: 'Jan 2025', totalBilled: 1110000, collected: 1060000, pending: 50000 },
    { month: 'Feb 2025', totalBilled: 1125000, collected: 1090000, pending: 35000 },
    { month: 'Mar 2025', totalBilled: 1136000, collected: 988000, pending: 148000 },
  ];

  const occupancyByProperty = [
    { name: 'Sunrise Residency', occupied: 38, capacity: 45, rate: 84.4 },
    { name: 'Urban Nest PG', occupied: 44, capacity: 50, rate: 88.0 },
    { name: 'Green View Residence', occupied: 32, capacity: 40, rate: 80.0 },
    { name: 'Royal Stay PG', occupied: 28, capacity: 51, rate: 54.9 },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Month,Billed_INR,Collected_INR,Pending_INR\n';
    monthlyCollections.forEach((row) => {
      csvContent += `${row.month},${row.totalBilled},${row.collected},${row.pending}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `StayNest_Report_${activeReportTab}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Financial & Operational Intelligence Reports
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Aggregated revenue realization, occupancy yields, and grievance turnaround times
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-indigo-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Filter & Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
          {[
            { id: 'revenue', label: 'Revenue Yield' },
            { id: 'occupancy', label: 'Occupancy Distribution' },
            { id: 'collection', label: 'Rent Collection Ledger' },
            { id: 'complaints', label: 'Maintenance Audit' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveReportTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                activeReportTab === tab.id
                  ? 'bg-white text-indigo-700 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">Property Filter:</span>
          <select
            value={selectedProperty}
            onChange={(e) => setSelectedProperty(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg bg-white text-xs"
          >
            <option value="all">All 12 Properties (Consolidated)</option>
            {pgs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.area})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Report Canvas */}
      <div id="printable-report" className="space-y-6">
        {/* Tab 1: Revenue Yield */}
        {activeReportTab === 'revenue' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Monthly Revenue & Collection Analysis</h3>
              <p className="text-xs text-slate-500">Gross billing amounts vs collected cash over the last 6 cycles</p>
            </div>

            <div className="h-72 text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyCollections} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v / 1000}k`}
                  />
                  <Tooltip
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Amount']}
                  />
                  <Legend />
                  <Bar dataKey="totalBilled" name="Total Billed" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="collected" name="Realized Cash" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pending Dues" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                  <tr>
                    <th className="p-3">Billing Month</th>
                    <th className="p-3">Gross Billed</th>
                    <th className="p-3">Collected Amount</th>
                    <th className="p-3">Pending Amount</th>
                    <th className="p-3">Realization %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {monthlyCollections.map((m) => {
                    const pct = ((m.collected / m.totalBilled) * 100).toFixed(1);
                    return (
                      <tr key={m.month} className="hover:bg-slate-50">
                        <td className="p-3 font-semibold text-slate-900">{m.month}</td>
                        <td className="p-3 font-mono font-medium">₹{m.totalBilled.toLocaleString('en-IN')}</td>
                        <td className="p-3 font-mono text-emerald-600 font-semibold">₹{m.collected.toLocaleString('en-IN')}</td>
                        <td className="p-3 font-mono text-amber-600">₹{m.pending.toLocaleString('en-IN')}</td>
                        <td className="p-3 font-semibold text-indigo-600">{pct}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Occupancy Distribution */}
        {activeReportTab === 'occupancy' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Property-Wise Occupancy Yields</h3>
              <p className="text-xs text-slate-500">Bed capacity utilization across prime Pune IT hubs</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {occupancyByProperty.map((p) => (
                <div key={p.name} className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 text-xs">
                  <h4 className="font-bold text-slate-900">{p.name}</h4>
                  <div className="flex justify-between text-slate-600">
                    <span>{p.occupied} of {p.capacity} Beds</span>
                    <span className="font-bold text-indigo-600">{p.rate}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full rounded-full"
                      style={{ width: `${p.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Collection Ledger */}
        {activeReportTab === 'collection' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Consolidated Collections Ledger</h3>
              <p className="text-xs text-slate-500">Live invoices status and transaction timestamps</p>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                  <tr>
                    <th className="p-3">Invoice #</th>
                    <th className="p-3">Tenant Name</th>
                    <th className="p-3">Month</th>
                    <th className="p-3">Total Amount</th>
                    <th className="p-3">Payment Mode</th>
                    <th className="p-3">Transaction Reference</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="p-3 font-mono font-medium text-slate-900">{inv.invoiceNumber}</td>
                      <td className="p-3 font-semibold">{inv.tenantName}</td>
                      <td className="p-3">{inv.month} {inv.year}</td>
                      <td className="p-3 font-bold font-mono">₹{inv.totalAmount.toLocaleString('en-IN')}</td>
                      <td className="p-3">{inv.paymentMethod || 'Pending'}</td>
                      <td className="p-3 font-mono text-[10px] text-slate-400">{inv.transactionRef || 'N/A'}</td>
                      <td className="p-3 capitalize font-semibold text-slate-700">{inv.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Maintenance Audit */}
        {activeReportTab === 'complaints' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Maintenance Audit & SLA Performance</h3>
              <p className="text-xs text-slate-500">Average ticket resolution speed: 28.4 hours</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-emerald-700 font-semibold">92.4% Resolved within SLA</p>
                <p className="text-[11px] text-emerald-600 mt-1">Target is 48-hour resolution</p>
              </div>
              <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                <p className="text-indigo-700 font-semibold">Average Feedback: 4.8 / 5.0</p>
                <p className="text-[11px] text-indigo-600 mt-1">Tenant satisfaction score</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                <p className="text-amber-700 font-semibold">Top Category: Wi-Fi / Router</p>
                <p className="text-[11px] text-amber-600 mt-1">38% of total recorded requests</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
