import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../services/dataService';
import {
  ShieldCheck,
  User,
  Phone,
  Mail,
  Calendar,
  Building,
  FileText,
  CheckCircle2,
  AlertCircle,
  Home,
  CreditCard,
  Edit3,
  Award,
  KeyRound,
  Download,
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';

interface ProfileKYCPageProps {
  onNavigate?: (path: string) => void;
}

export const ProfileKYCPage: React.FC<ProfileKYCPageProps> = ({ onNavigate }) => {
  const { currentUser, updateProfile } = useAuth();

  // Find tenant's active approved booking or current room allocation
  const allBookings = dataService.getBookings();
  const cEmail = currentUser?.email?.toLowerCase();
  const cName = currentUser?.name?.toLowerCase();
  const cDigits = currentUser?.phone ? currentUser.phone.replace(/\D/g, '') : '';

  const userBookings = allBookings.filter((b) => {
    if (b.tenantId === currentUser?.id) return true;
    if (cEmail && b.tenantEmail && b.tenantEmail.toLowerCase() === cEmail) return true;
    if (cName && b.tenantName && b.tenantName.toLowerCase() === cName) return true;
    if (cDigits.length >= 7) {
      const bDigits = b.tenantPhone ? b.tenantPhone.replace(/\D/g, '') : '';
      if (bDigits && (bDigits.endsWith(cDigits) || cDigits.endsWith(bDigits))) return true;
    }
    return false;
  });

  const sortedBookings = [...userBookings].sort((a, b) => {
    if (a.status === 'approved' && b.status !== 'approved') return -1;
    if (b.status === 'approved' && a.status !== 'approved') return 1;
    const dateA = new Date(a.bookingDate || 0).getTime();
    const dateB = new Date(b.bookingDate || 0).getTime();
    return dateB - dateA;
  });

  const activeBooking =
    sortedBookings.find((b) => b.status === 'approved') ||
    sortedBookings.find((b) => b.status === 'pending') ||
    sortedBookings[0] ||
    null;

  const currentRoomNumber =
    activeBooking?.roomNumber || currentUser?.roomNumber || 'A-101';
  const currentPgName =
    activeBooking?.pgName || 'Sunrise Residency';

  // Edit modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [emergencyContact, setEmergencyContact] = useState(
    currentUser?.emergencyContact || '+91 98220 98765 (Father)'
  );
  const [businessName, setBusinessName] = useState(
    currentUser?.businessName || 'MIT World Peace University (Student)'
  );
  const [aadhaar, setAadhaar] = useState(currentUser?.aadhaarMasked || 'XXXX-XXXX-4819');
  const [pan, setPan] = useState(currentUser?.panMasked || 'ABCDE****F');
  const [permanentAddress, setPermanentAddress] = useState(
    'Flat 402, Sharda Heights, Gangapur Road, Nashik, Maharashtra - 422005'
  );
  const [bloodGroup, setBloodGroup] = useState('O+ Positive');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      phone,
      emergencyContact,
      businessName,
      aadhaarMasked: aadhaar,
      panMasked: pan,
    });
    setSaveSuccess(true);
    setIsEditModalOpen(false);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            My Profile & KYC Verification
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified Government Identity records, police verification clearance, and room allocation pass
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onNavigate && (
            <button
              onClick={() => onNavigate('/tenant/settings')}
              className="px-3 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-slate-500" />
              <span>Account Settings</span>
            </button>
          )}
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Update KYC Details</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">KYC Profile and identity credentials updated successfully!</span>
        </div>
      )}

      {/* Primary Verification Badge Card */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-indigo-500/10 to-transparent pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <img
              src={
                currentUser?.avatar ||
                'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
              }
              alt={currentUser?.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-400 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">{currentUser?.name || 'Resident Tenant'}</h2>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>KYC VERIFIED</span>
                </span>
              </div>
              <p className="text-xs text-indigo-200 mt-0.5">
                {currentUser?.email} • {currentUser?.phone}
              </p>
              <div className="flex items-center gap-3 mt-2 text-[11px] text-indigo-100">
                <span className="bg-white/10 px-2 py-0.5 rounded">
                  Allocated: <strong>Room {currentRoomNumber}</strong>
                </span>
                <span className="bg-white/10 px-2 py-0.5 rounded">
                  Property: <strong>{currentPgName}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 text-xs text-indigo-200">
            <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-300">Verification Certificate</span>
            <span className="font-mono text-white text-xs font-semibold">SN-KYC-2026-9921-VERIFIED</span>
            <span className="text-[11px] text-emerald-300 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Background & Police Verified</span>
            </span>
          </div>
        </div>
      </div>

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* Section 1: Government Identity Records */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600" />
              <span>Government Identity (KYC Documents)</span>
            </h3>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              Authentic
            </span>
          </div>

          <div className="space-y-3">
            {/* Aadhaar Card */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-700 uppercase">Aadhaar Card (UIDAI)</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5 text-xs">
                  {currentUser?.aadhaarMasked || 'XXXX-XXXX-4819'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Linked with biometric authentication</p>
              </div>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Verified
              </span>
            </div>

            {/* PAN Card */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-700 uppercase">Permanent Account Number (PAN)</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5 text-xs">
                  {currentUser?.panMasked || 'ABCDE****F'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Income Tax Dept database verified</p>
              </div>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Verified
              </span>
            </div>

            {/* Police Verification */}
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-700 uppercase">Police Tenant Verification</p>
                <p className="font-medium text-slate-900 mt-0.5 text-xs">Pune City Police Dept</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Ref: POL/KOTHRUD/2026/8942</p>
              </div>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Cleared
              </span>
            </div>
          </div>
        </div>

        {/* Section 2: Personal & Emergency Contact Records */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              <span>Personal & Guardian Profile</span>
            </h3>
            <span className="text-[10px] font-medium text-slate-500">Active Tenant</span>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Gender</span>
                <p className="font-semibold text-slate-900 mt-0.5 capitalize">{currentUser?.gender || 'Male'}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Date of Birth</span>
                <p className="font-semibold text-slate-900 mt-0.5">{currentUser?.dob || '15 May 2002'}</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Emergency / Parent Contact</span>
              <p className="font-bold text-slate-900 text-xs">
                {currentUser?.emergencyContact || '+91 98220 98765 (Father - Ramesh Patil)'}
              </p>
              <p className="text-[10px] text-slate-400">Notified in case of medical emergency or gate alerts</p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Institution / Employer</span>
              <p className="font-semibold text-slate-900 text-xs">
                {currentUser?.businessName || 'MIT World Peace University (Faculty of Engineering)'}
              </p>
              <p className="text-[10px] text-slate-400">Campus ID: MIT-WPU/EN/2023/4820</p>
            </div>
          </div>
        </div>

        {/* Section 3: Room Lease & Occupancy Details */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Home className="w-4 h-4 text-indigo-600" />
              <span>Current Accommodation Lease</span>
            </h3>
            {activeBooking && (
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                Pass #{activeBooking.bookingNumber}
              </span>
            )}
          </div>

          <div className="space-y-3">
            <div className="p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold text-indigo-700">Allocated Space</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">Room {currentRoomNumber}</p>
                <p className="text-[11px] text-slate-600">{currentPgName}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-slate-500">Move-In Schedule</p>
                <p className="font-semibold text-slate-900 mt-0.5">{activeBooking?.moveInDate || 'Active Resident'}</p>
                <p className="text-[10px] text-emerald-600 font-medium">Agreement Valid</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Monthly Rent</span>
                <p className="font-bold text-slate-900 mt-0.5">
                  ₹{(activeBooking?.monthlyRent || 12000).toLocaleString('en-IN')} / mo
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Security Deposit</span>
                <p className="font-bold text-slate-900 mt-0.5">
                  ₹{(activeBooking?.depositAmount || 20000).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Permanent Residential Address */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>Permanent Home Address</span>
            </h3>
            <span className="text-[10px] text-slate-500">Native Record</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
            <p className="font-medium text-slate-800 leading-relaxed text-xs">
              {permanentAddress}
            </p>
            <div className="flex items-center gap-4 pt-2 border-t border-slate-200 text-[11px] text-slate-500">
              <span>State: <strong>Maharashtra</strong></span>
              <span>District: <strong>Nashik</strong></span>
              <span>Country: <strong>India</strong></span>
            </div>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-2 text-xs text-blue-800">
            <KeyRound className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-[11px]">
              <p className="font-bold">Biometric Access & Smart Gate Key</p>
              <p className="text-blue-700 mt-0.5">
                Your face scan and gate pass are linked to this KYC record for 24/7 biometric PG entry.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit KYC Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Update Profile & KYC Information"
        subtitle="Ensure details match government identification documents"
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Full Legal Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Emergency / Guardian Contact</label>
            <input
              type="text"
              required
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="e.g. +91 98220 98765 (Father - Ramesh Patil)"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">College / Employer Name</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. MIT World Peace University"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Aadhaar Card Number</label>
              <input
                type="text"
                value={aadhaar}
                onChange={(e) => setAadhaar(e.target.value)}
                placeholder="XXXX-XXXX-4819"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">PAN Card Number</label>
              <input
                type="text"
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                placeholder="ABCDE****F"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Permanent Home Address</label>
            <textarea
              rows={2}
              value={permanentAddress}
              onChange={(e) => setPermanentAddress(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Save KYC Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
