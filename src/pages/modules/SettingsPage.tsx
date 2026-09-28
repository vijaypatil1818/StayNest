import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Bell, Lock, Shield, CheckCircle2 } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { currentUser, role, updateProfile, resetDemoData } = useAuth();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [emergencyContact, setEmergencyContact] = useState(currentUser?.emergencyContact || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [notifRent, setNotifRent] = useState(true);
  const [notifVisitors, setNotifVisitors] = useState(true);
  const [notifComplaints, setNotifComplaints] = useState(true);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      phone,
      emergencyContact: role === 'tenant' ? emergencyContact : undefined,
    });
    setSuccessMsg('Profile information saved successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setSuccessMsg('Password updated successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Account Settings & Security
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your contact credentials, authentication keys, and alert preferences
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Profile Info Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-xs">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-600" />
          <span>Personal Information</span>
        </h3>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={currentUser?.email || ''}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Assigned Role</label>
              <input
                type="text"
                disabled
                value={role.toUpperCase()}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-500 font-semibold"
              />
            </div>
          </div>

          {role === 'tenant' && (
            <div>
              <label className="block font-medium text-slate-700 mb-1">Emergency / Parent Contact</label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="+91 98220 98765 (Father - Ramesh Patil)"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
              />
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs transition-colors"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      {/* Password Change Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-xs">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <Lock className="w-4 h-4 text-indigo-600" />
          <span>Security & Password</span>
        </h3>

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">New Password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold shadow-xs transition-colors"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-xs">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-600" />
          <span>Notification & SMS Preferences</span>
        </h3>

        <div className="space-y-3">
          <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
            <div>
              <p className="font-semibold text-slate-800">Rent Due & Payment Receipts</p>
              <p className="text-slate-500 text-[11px]">Instant notifications on invoice generation and receipt creation</p>
            </div>
            <input
              type="checkbox"
              checked={notifRent}
              onChange={(e) => setNotifRent(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
            <div>
              <p className="font-semibold text-slate-800">Visitor Arrival Alerts</p>
              <p className="text-slate-500 text-[11px]">Notify immediately when a guest checks in at the security gate</p>
            </div>
            <input
              type="checkbox"
              checked={notifVisitors}
              onChange={(e) => setNotifVisitors(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
            <div>
              <p className="font-semibold text-slate-800">Maintenance Ticket Updates</p>
              <p className="text-slate-500 text-[11px]">Receive updates when a technician is dispatched or status changes</p>
            </div>
            <input
              type="checkbox"
              checked={notifComplaints}
              onChange={(e) => setNotifComplaints(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded"
            />
          </label>
        </div>
      </div>

      {/* Danger Zone: Reset Demo Data */}
      <div className="bg-rose-50/50 p-6 rounded-2xl border border-rose-200/80 space-y-3 text-xs">
        <h3 className="font-bold text-rose-900 text-sm flex items-center gap-2">
          <Shield className="w-4 h-4 text-rose-600" />
          <span>Demo Data Management</span>
        </h3>
        <p className="text-rose-700">
          Restore initial database records (Rahul Patil in Room A-203, Sunrise Residency, sample invoices, complaints, and visitor logs).
        </p>
        <button
          onClick={() => {
            if (window.confirm('Reset all StayNest records to fresh factory demo state?')) {
              resetDemoData();
              alert('StayNest demo database has been reset.');
            }
          }}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold shadow-2xs"
        >
          Reset to Default Demo State
        </button>
      </div>
    </div>
  );
};
