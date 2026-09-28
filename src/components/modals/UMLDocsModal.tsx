import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { GitBranch, Box, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface UMLDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UMLDocsModal: React.FC<UMLDocsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'usecases' | 'classes' | 'statemachines' | 'ocl' | 'schema'>('usecases');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Software Engineering & UML System Documentation"
      subtitle="Complete architecture reference for Viva, SEML evaluation & Academic review"
      maxWidth="4xl"
    >
      <div className="space-y-5 text-xs text-slate-700">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80">
          {[
            { id: 'usecases', label: 'Use Case Diagram' },
            { id: 'classes', label: 'Class Diagram & Entities' },
            { id: 'statemachines', label: 'State Machine Transitions' },
            { id: 'ocl', label: 'OCL Business Invariants' },
            { id: 'schema', label: 'MySQL Relational Schema' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Use Case Diagram */}
        {activeTab === 'usecases' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="bg-indigo-50/50 border border-indigo-200/70 p-3.5 rounded-xl">
                <span className="font-bold text-indigo-900 flex items-center gap-1.5 mb-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-600" />
                  Admin Actor
                </span>
                <ul className="space-y-1.5 text-slate-600">
                  <li>• System-wide Authentication</li>
                  <li>• Manage Platform Users & Owners</li>
                  <li>• Global Property & Room Audit</li>
                  <li>• Financial Audits & Aggregation</li>
                  <li>• Master Complaint Escalations</li>
                  <li>• Generate Executive Reports</li>
                </ul>
              </div>

              <div className="bg-emerald-50/50 border border-emerald-200/70 p-3.5 rounded-xl">
                <span className="font-bold text-emerald-900 flex items-center gap-1.5 mb-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  PG Owner Actor
                </span>
                <ul className="space-y-1.5 text-slate-600">
                  <li>• Register & Edit PG Properties</li>
                  <li>• Configure Rooms & Bed Inventories</li>
                  <li>• Review, Approve & Reject Bookings</li>
                  <li>• Onboard & Offboard Tenants</li>
                  <li>• Generate Monthly Invoices</li>
                  <li>• Resolve Maintenance Complaints</li>
                  <li>• View Occupancy & Rent Analytics</li>
                </ul>
              </div>

              <div className="bg-blue-50/50 border border-blue-200/70 p-3.5 rounded-xl">
                <span className="font-bold text-blue-900 flex items-center gap-1.5 mb-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  Tenant Actor
                </span>
                <ul className="space-y-1.5 text-slate-600">
                  <li>• Search & Filter PG Rooms</li>
                  <li>• Submit Booking Applications</li>
                  <li>• Download Allocation Voucher</li>
                  <li>• Pay Rent via UPI / NetBanking</li>
                  <li>• Download GST Tax Invoices</li>
                  <li>• Raise & Track Maintenance Tickets</li>
                  <li>• Pre-authorize Expected Visitors</li>
                </ul>
              </div>

              <div className="bg-amber-50/50 border border-amber-200/70 p-3.5 rounded-xl">
                <span className="font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                  <span className="w-2 h-2 rounded-full bg-amber-600" />
                  Security Guard Actor
                </span>
                <ul className="space-y-1.5 text-slate-600">
                  <li>• Guard Gate Login</li>
                  <li>• View Today's Expected Visitors</li>
                  <li>• Walk-in Visitor Registration</li>
                  <li>• ID Verification & Check-In</li>
                  <li>• Gate Check-Out Timestamping</li>
                  <li>• Emergency Gate Notifications</li>
                </ul>
              </div>
            </div>

            {/* Sequence flow preview */}
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
              <h5 className="font-bold text-slate-900 flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-indigo-600" />
                Key Sequence & Activity Flows
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                <div className="bg-white p-3 rounded-lg border border-slate-200/70">
                  <span className="font-semibold text-slate-800">1. Room Booking Flow</span>
                  <p className="text-slate-500 mt-1">Tenant searches PG → Inspects Room A-203 → Submits Booking with Move-in date & KYC → Owner receives Notification → Approves Request → Bed Occupancy decrements → Tenant receives Allocation Pass.</p>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200/70">
                  <span className="font-semibold text-slate-800">2. Rent Payment Flow</span>
                  <p className="text-slate-500 mt-1">System generates Monthly Invoice → Tenant reviews breakdown (Rent + Maintenance + Electricity) → Initiates UPI checkout → Mock Gateway verifies → Invoice marked Paid → Instant Tax Receipt generated.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Class Diagram */}
        {activeTab === 'classes' && (
          <div className="space-y-3">
            <p className="text-slate-600">
              Object-oriented domain modeling adhering to UML Class Diagram conventions and clean REST entity relationships:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[11px]">
              <div className="border border-slate-300 rounded-lg p-3 bg-white shadow-2xs">
                <div className="font-bold text-indigo-700 border-b pb-1 mb-1.5">User (Abstract / Concrete)</div>
                <div className="text-slate-600 space-y-0.5">
                  <div>+ id: String [PK]</div>
                  <div>+ name: String</div>
                  <div>+ email: String [Unique]</div>
                  <div>+ phone: String</div>
                  <div>+ role: Enum (Admin, Owner, Tenant, Security)</div>
                  <div>+ aadhaarMasked: String</div>
                </div>
                <div className="border-t pt-1 mt-1.5 text-slate-800">
                  <div>+ login(): Token</div>
                  <div>+ updateProfile(): Boolean</div>
                </div>
              </div>

              <div className="border border-slate-300 rounded-lg p-3 bg-white shadow-2xs">
                <div className="font-bold text-indigo-700 border-b pb-1 mb-1.5">PGProperty</div>
                <div className="text-slate-600 space-y-0.5">
                  <div>+ id: String [PK]</div>
                  <div>+ name: String</div>
                  <div>+ ownerId: String [FK]</div>
                  <div>+ address: String</div>
                  <div>+ totalRooms: Integer</div>
                  <div>+ occupiedRooms: Integer</div>
                </div>
                <div className="border-t pt-1 mt-1.5 text-slate-800">
                  <div>+ calculateOccupancy(): Float</div>
                  <div>+ getMonthlyRevenue(): Double</div>
                </div>
              </div>

              <div className="border border-slate-300 rounded-lg p-3 bg-white shadow-2xs">
                <div className="font-bold text-indigo-700 border-b pb-1 mb-1.5">Room</div>
                <div className="text-slate-600 space-y-0.5">
                  <div>+ id: String [PK]</div>
                  <div>+ pgId: String [FK]</div>
                  <div>+ roomNumber: String</div>
                  <div>+ type: RoomType</div>
                  <div>+ capacity: Integer</div>
                  <div>+ occupiedCount: Integer</div>
                  <div>+ monthlyRent: Double</div>
                </div>
                <div className="border-t pt-1 mt-1.5 text-slate-800">
                  <div>+ allocateBed(tenantId): Boolean</div>
                  <div>+ deallocateBed(tenantId): Void</div>
                </div>
              </div>

              <div className="border border-slate-300 rounded-lg p-3 bg-white shadow-2xs">
                <div className="font-bold text-indigo-700 border-b pb-1 mb-1.5">Booking</div>
                <div className="text-slate-600 space-y-0.5">
                  <div>+ id: String [PK]</div>
                  <div>+ tenantId: String [FK]</div>
                  <div>+ roomId: String [FK]</div>
                  <div>+ moveInDate: Date</div>
                  <div>+ status: BookingStatus</div>
                </div>
                <div className="border-t pt-1 mt-1.5 text-slate-800">
                  <div>+ approve(): Void</div>
                  <div>+ reject(reason): Void</div>
                </div>
              </div>

              <div className="border border-slate-300 rounded-lg p-3 bg-white shadow-2xs">
                <div className="font-bold text-indigo-700 border-b pb-1 mb-1.5">RentInvoice / Payment</div>
                <div className="text-slate-600 space-y-0.5">
                  <div>+ id: String [PK]</div>
                  <div>+ tenantId: String [FK]</div>
                  <div>+ totalAmount: Double</div>
                  <div>+ paidAmount: Double</div>
                  <div>+ status: InvoiceStatus</div>
                  <div>+ txRef: String</div>
                </div>
                <div className="border-t pt-1 mt-1.5 text-slate-800">
                  <div>+ processPayment(method, ref): Receipt</div>
                </div>
              </div>

              <div className="border border-slate-300 rounded-lg p-3 bg-white shadow-2xs">
                <div className="font-bold text-indigo-700 border-b pb-1 mb-1.5">Complaint</div>
                <div className="text-slate-600 space-y-0.5">
                  <div>+ id: String [PK]</div>
                  <div>+ category: ComplaintCategory</div>
                  <div>+ priority: Priority</div>
                  <div>+ status: ComplaintStatus</div>
                  <div>+ assignedTo: String</div>
                </div>
                <div className="border-t pt-1 mt-1.5 text-slate-800">
                  <div>+ advanceStatus(nextStatus): Void</div>
                  <div>+ addComment(msg): Void</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: State Machines */}
        {activeTab === 'statemachines' && (
          <div className="space-y-4">
            {/* Booking State Machine */}
            <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-2">
              <span className="font-bold text-slate-900 flex items-center gap-2">
                <Box className="w-4 h-4 text-indigo-600" />
                1. Booking Lifecycle State Machine
              </span>
              <div className="flex flex-wrap items-center gap-2 py-2">
                <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded font-semibold text-[11px]">Pending</span>
                <span className="text-slate-400">──(Owner Approves)──▶</span>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded font-semibold text-[11px]">Approved</span>
                <span className="text-slate-400">──(Move In & Term)──▶</span>
                <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded font-semibold text-[11px]">Completed</span>
              </div>
              <div className="text-slate-500 text-[11px] space-y-0.5 pl-2 border-l-2 border-slate-200">
                <div>• Alternate path: <span className="font-mono text-amber-700">Pending</span> ──(Capacity full / ID invalid)──▶ <span className="font-mono text-rose-700">Rejected</span></div>
                <div>• Alternate path: <span className="font-mono text-emerald-700">Approved</span> ──(Tenant notice)──▶ <span className="font-mono text-slate-700">Cancelled</span></div>
              </div>
            </div>

            {/* Complaint State Machine */}
            <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-2">
              <span className="font-bold text-slate-900 flex items-center gap-2">
                <Box className="w-4 h-4 text-emerald-600" />
                2. Complaint Lifecycle State Machine
              </span>
              <div className="flex flex-wrap items-center gap-2 py-2">
                <span className="px-2 py-1 bg-rose-100 text-rose-800 rounded font-semibold text-[11px]">Open</span>
                <span className="text-slate-400">──▶</span>
                <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded font-semibold text-[11px]">Assigned</span>
                <span className="text-slate-400">──▶</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-semibold text-[11px]">In Progress</span>
                <span className="text-slate-400">──▶</span>
                <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded font-semibold text-[11px]">Resolved</span>
                <span className="text-slate-400">──▶</span>
                <span className="px-2 py-1 bg-slate-100 text-slate-800 rounded font-semibold text-[11px]">Closed</span>
              </div>
            </div>

            {/* Room State Machine */}
            <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-2">
              <span className="font-bold text-slate-900 flex items-center gap-2">
                <Box className="w-4 h-4 text-blue-600" />
                3. Room Inventory State Machine
              </span>
              <div className="flex flex-wrap items-center gap-2 py-2">
                <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded font-semibold text-[11px]">Available</span>
                <span className="text-slate-400">──(Bed reserved)──▶</span>
                <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded font-semibold text-[11px]">Partially Occupied</span>
                <span className="text-slate-400">──(At max beds)──▶</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-semibold text-[11px]">Occupied</span>
                <span className="text-slate-400">──(Renovation)──▶</span>
                <span className="px-2 py-1 bg-rose-100 text-rose-800 rounded font-semibold text-[11px]">Maintenance</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: OCL Invariants */}
        {activeTab === 'ocl' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-indigo-700 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Object Constraint Language (OCL) Invariants Enforced in StayNest:</span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-[11px]">
                  <tr>
                    <th className="p-2.5">Rule #</th>
                    <th className="p-2.5">Natural Language Constraint</th>
                    <th className="p-2.5 font-mono">Formal OCL Specification</th>
                    <th className="p-2.5">System Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  <tr>
                    <td className="p-2.5 font-semibold">OCL-1</td>
                    <td className="p-2.5">Room occupancy cannot exceed capacity</td>
                    <td className="p-2.5 font-mono text-indigo-700">context Room inv: self.occupiedCount &lt;= self.capacity</td>
                    <td className="p-2.5 text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Enforced</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">OCL-2</td>
                    <td className="p-2.5">Rent amount must be greater than zero</td>
                    <td className="p-2.5 font-mono text-indigo-700">context Room inv: self.monthlyRent &gt; 0</td>
                    <td className="p-2.5 text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Enforced</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">OCL-3</td>
                    <td className="p-2.5">Booking move-out date &gt; move-in date</td>
                    <td className="p-2.5 font-mono text-indigo-700">context Booking inv: self.moveOutDate &gt; self.moveInDate</td>
                    <td className="p-2.5 text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Enforced</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">OCL-4</td>
                    <td className="p-2.5">Tenant must be at least 18 years old</td>
                    <td className="p-2.5 font-mono text-indigo-700">context Tenant inv: self.age &gt;= 18</td>
                    <td className="p-2.5 text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Enforced</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">OCL-5</td>
                    <td className="p-2.5">Room cannot be booked if zero available beds</td>
                    <td className="p-2.5 font-mono text-indigo-700">context Booking::create() pre: room.status &lt;&gt; #occupied</td>
                    <td className="p-2.5 text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Enforced</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">OCL-6</td>
                    <td className="p-2.5">Payment transaction amount must be positive</td>
                    <td className="p-2.5 font-mono text-indigo-700">context Payment inv: self.amount &gt; 0</td>
                    <td className="p-2.5 text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Enforced</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">OCL-7</td>
                    <td className="p-2.5">Tenant cannot hold dual active room allocations</td>
                    <td className="p-2.5 font-mono text-indigo-700">context Tenant inv: self.activeRooms-&gt;size() &lt;= 1</td>
                    <td className="p-2.5 text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Enforced</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Schema */}
        {activeTab === 'schema' && (
          <div className="space-y-3 font-mono text-[11px]">
            <p className="text-slate-600 font-sans">
              Production MySQL relational database schema with Foreign Key constraints and cascading referential integrity:
            </p>
            <pre className="p-3 bg-slate-900 text-slate-200 rounded-xl overflow-x-auto text-[10.5px] leading-relaxed">
{`-- MySQL DDL Relational Schema for StayNest
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'owner', 'tenant', 'security') NOT NULL,
  aadhaar_masked VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pg_properties (
  id VARCHAR(36) PRIMARY KEY,
  owner_id VARCHAR(36) NOT NULL,
  name VARCHAR(150) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(50) NOT NULL,
  gender_allowed ENUM('male', 'female', 'unisex') NOT NULL,
  starting_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE rooms (
  id VARCHAR(36) PRIMARY KEY,
  pg_id VARCHAR(36) NOT NULL,
  room_number VARCHAR(20) NOT NULL,
  floor_num INT NOT NULL,
  type ENUM('single', 'double', 'triple', 'four') NOT NULL,
  capacity INT NOT NULL,
  occupied_count INT DEFAULT 0,
  monthly_rent DECIMAL(10,2) NOT NULL,
  status ENUM('available', 'partially_occupied', 'occupied', 'maintenance') DEFAULT 'available',
  FOREIGN KEY (pg_id) REFERENCES pg_properties(id) ON DELETE CASCADE
);

CREATE TABLE bookings (
  id VARCHAR(36) PRIMARY KEY,
  booking_number VARCHAR(30) UNIQUE NOT NULL,
  tenant_id VARCHAR(36) NOT NULL,
  room_id VARCHAR(36) NOT NULL,
  move_in_date DATE NOT NULL,
  duration_months INT NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'cancelled', 'completed') DEFAULT 'pending',
  FOREIGN KEY (tenant_id) REFERENCES users(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE rent_invoices (
  id VARCHAR(36) PRIMARY KEY,
  invoice_number VARCHAR(30) UNIQUE NOT NULL,
  tenant_id VARCHAR(36) NOT NULL,
  month VARCHAR(20) NOT NULL,
  year INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  paid_amount DECIMAL(10,2) DEFAULT 0,
  status ENUM('paid', 'pending', 'partially_paid', 'overdue') DEFAULT 'pending',
  FOREIGN KEY (tenant_id) REFERENCES users(id)
);`}
            </pre>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold"
          >
            Close Documentation
          </button>
        </div>
      </div>
    </Modal>
  );
};
