import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Bell,
  Lock,
  Shield,
  CheckCircle2,
  Sliders,
  Smartphone,
  Eye,
  EyeOff,
  UserCheck,
  ArrowRight,
  Download,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface SettingsPageProps {
  onNavigate?: (path: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { currentUser, role, resetDemoData } = useAuth();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'preferences' | 'security' | 'notifications' | 'data'>('preferences');

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Preference states
  const [compactMode, setCompactMode] = useState(false);
  const [currencyFormat, setCurrencyFormat] = useState<'INR' | 'USD'>('INR');
  const [dateFormat, setDateFormat] = useState<'DD/MM/YYYY' | 'YYYY-MM-DD'>('DD/MM/YYYY');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Security states
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [maskIdProof, setMaskIdProof] = useState(true);

  // Notification states
  const [notifRent, setNotifRent] = useState(true);
  const [notifVisitors, setNotifVisitors] = useState(true);
  const [notifComplaints, setNotifComplaints] = useState(true);
  const [notifWhatsApp, setNotifWhatsApp] = useState(true);
  const [notifAnnouncements, setNotifAnnouncements] = useState(false);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match. Please verify.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSuccessMsg('Security credentials and account password updated successfully!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleSavePreferences = () => {
    setSuccessMsg('System display and application preferences saved!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleExportData = () => {
    const backupData = {
      user: currentUser,
      timestamp: new Date().toISOString(),
      role,
      system: 'StayNest PG Accommodation Management',
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `staynest_backup_${currentUser?.name?.replace(/\s+/g, '_') || 'account'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Account & System Settings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure application preferences, security credentials, notification channels, and data controls
          </p>
        </div>

        {role === 'tenant' && onNavigate && (
          <button
            onClick={() => onNavigate('/tenant/profile')}
            className="px-4 py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-indigo-600" />
            <span>Go to My Profile & KYC</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Prominent KYC vs Settings Callout for Tenants */}
      {role === 'tenant' && onNavigate && (
        <div className="bg-gradient-to-r from-indigo-50 via-sky-50 to-white border border-indigo-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                Looking for your Verified Government ID (KYC) or Resident Pass?
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Your UIDAI Aadhaar, Income Tax PAN, Police verification certificates, and allocated room pass are located in the <strong>My Profile (KYC)</strong> section.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('/tenant/profile')}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold whitespace-nowrap shadow-2xs flex items-center gap-1 cursor-pointer"
          >
            <span>Open KYC Identity</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('preferences')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'preferences'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200/70 hover:bg-slate-50'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>App Preferences</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'security'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200/70 hover:bg-slate-50'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Security & Password</span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'notifications'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200/70 hover:bg-slate-50'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>Notification Channels</span>
        </button>

        <button
          onClick={() => setActiveTab('data')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'data'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200/70 hover:bg-slate-50'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Backup & System Data</span>
        </button>
      </div>

      {/* Tab 1: App Preferences */}
      {activeTab === 'preferences' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6 text-xs">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-600" />
              <span>Application Display & Localization Preferences</span>
            </h3>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Customize how currency, tables, dates, and live data are rendered across your StayNest dashboard
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
              <label className="font-semibold text-slate-800 block">Currency Display</label>
              <select
                value={currencyFormat}
                onChange={(e) => setCurrencyFormat(e.target.value as any)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700"
              >
                <option value="INR">₹ INR (Indian Rupee - Standard)</option>
                <option value="USD">$ USD (US Dollar)</option>
              </select>
              <p className="text-[10px] text-slate-400">Used across rent statements, GST invoices, and room prices.</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
              <label className="font-semibold text-slate-800 block">Date Format</label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value as any)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 15/03/2026)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (ISO Format)</option>
              </select>
              <p className="text-[10px] text-slate-400">Date representation for lease tenure and invoice timestamps.</p>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">Compact Table Layout</p>
                <p className="text-slate-500 text-[11px]">Display condensed row spacing for visitor rosters and payment records</p>
              </div>
              <input
                type="checkbox"
                checked={compactMode}
                onChange={(e) => setCompactMode(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">Automatic Real-Time Sync</p>
                <p className="text-slate-500 text-[11px]">Automatically refresh gate entry rosters and rent invoices every 30 seconds</p>
              </div>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleSavePreferences}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Save Display Preferences
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Security & Password */}
      {activeTab === 'security' && (
        <div className="space-y-6 text-xs">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-600" />
                <span>Update Password & Credentials</span>
              </h3>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Change your StayNest password for account login
              </p>
            </div>

            {passwordError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-xs"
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
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type new password"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold shadow-xs transition-colors cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span>Privacy & Multi-Factor Security</span>
              </h3>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Strengthen login authentication and protect sensitive government identity numbers
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
                <div>
                  <p className="font-semibold text-slate-800">Mask Government ID on Public Screens</p>
                  <p className="text-slate-500 text-[11px]">Keep Aadhaar and PAN numbers hidden with asterisks (XXXX-XXXX-4819)</p>
                </div>
                <input
                  type="checkbox"
                  checked={maskIdProof}
                  onChange={(e) => setMaskIdProof(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
                <div>
                  <p className="font-semibold text-slate-800">Two-Factor Authentication (2FA)</p>
                  <p className="text-slate-500 text-[11px]">Require SMS One-Time-Password (OTP) verification on new browser sign-in</p>
                </div>
                <input
                  type="checkbox"
                  checked={twoFactorAuth}
                  onChange={(e) => setTwoFactorAuth(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-500 text-[11px]">
              <span className="flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-slate-400" />
                <span>Active Web Session: <strong>Current Browser (Chrome/Vite)</strong></span>
              </span>
              <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Secure SSL Session
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Notification Channels */}
      {activeTab === 'notifications' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6 text-xs">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600" />
              <span>Notification & Alert Dispatch Channels</span>
            </h3>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Choose which operational alerts are delivered to your SMS, WhatsApp, and in-app bell
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">Rent Invoices & Payment Due Reminders</p>
                <p className="text-slate-500 text-[11px]">Receive monthly bill generation notices, due date reminders, and payment receipts</p>
              </div>
              <input
                type="checkbox"
                checked={notifRent}
                onChange={(e) => setNotifRent(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">Security Gate Visitor Arrival Alerts</p>
                <p className="text-slate-500 text-[11px]">Instant notifications when a visitor arrives or checks out at the security gate</p>
              </div>
              <input
                type="checkbox"
                checked={notifVisitors}
                onChange={(e) => setNotifVisitors(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">Maintenance & Complaint Status Updates</p>
                <p className="text-slate-500 text-[11px]">Alerts when an electrician, plumber, or technician is dispatched for your complaint</p>
              </div>
              <input
                type="checkbox"
                checked={notifComplaints}
                onChange={(e) => setNotifComplaints(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">WhatsApp Alert Dispatch</p>
                <p className="text-slate-500 text-[11px]">Mirror important alerts to your registered WhatsApp mobile number</p>
              </div>
              <input
                type="checkbox"
                checked={notifWhatsApp}
                onChange={(e) => setNotifWhatsApp(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">PG Community Announcements & Bulletins</p>
                <p className="text-slate-500 text-[11px]">Notices regarding meal menus, water supply maintenance, and festival celebrations</p>
              </div>
              <input
                type="checkbox"
                checked={notifAnnouncements}
                onChange={(e) => setNotifAnnouncements(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => {
                setSuccessMsg('Notification preferences updated successfully!');
                setTimeout(() => setSuccessMsg(''), 3000);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Save Notification Preferences
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Backup & System Data */}
      {activeTab === 'data' && (
        <div className="space-y-6 text-xs">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Download className="w-4 h-4 text-indigo-600" />
                <span>Data Export & Archival</span>
              </h3>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Download a complete digital copy of your account profile and lease records
              </p>
            </div>

            <p className="text-slate-600">
              Export your StayNest records including allocated room number, registered mobile number, payment transaction references, and complaint logs as a portable JSON file.
            </p>

            <button
              onClick={handleExportData}
              className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl font-semibold shadow-2xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Download My Account Data (.JSON)</span>
            </button>
          </div>

          {/* Danger Zone */}
          <div className="bg-rose-50/60 p-6 rounded-2xl border border-rose-200/80 space-y-3">
            <h3 className="font-bold text-rose-900 text-sm flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-600" />
              <span>Factory Demo Database Reset</span>
            </h3>
            <p className="text-rose-700">
              Restore the original demo database (sample PGs, Sunrise Residency Room A-101 and A-203, initial invoices, and sample complaints).
            </p>
            <button
              onClick={() => {
                if (window.confirm('Reset all StayNest records to fresh factory demo state? This will clear custom bookings and reset test data.')) {
                  resetDemoData();
                  alert('StayNest demo database has been reset to factory state.');
                }
              }}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold shadow-2xs cursor-pointer"
            >
              Reset to Default Demo State
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
