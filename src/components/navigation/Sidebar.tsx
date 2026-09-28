import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Building,
  BedDouble,
  Users,
  CreditCard,
  AlertCircle,
  ShieldCheck,
  BarChart3,
  Settings,
  Search,
  BookmarkCheck,
  Home,
  UserCheck,
  UserPlus,
  LogOut,
  X,
} from 'lucide-react';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  onNavigate,
  isOpen,
  onClose,
}) => {
  const { role, currentUser, logout } = useAuth();

  const adminNav = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { label: 'Users & Roles', icon: Users, path: '/admin/users' },
    { label: 'PG Properties', icon: Building, path: '/admin/pgs' },
    { label: 'Rooms & Beds', icon: BedDouble, path: '/admin/rooms' },
    { label: 'Bookings', icon: BookmarkCheck, path: '/admin/bookings' },
    { label: 'Rent & Payments', icon: CreditCard, path: '/admin/payments' },
    { label: 'Complaints', icon: AlertCircle, path: '/admin/complaints' },
    { label: 'Visitors Log', icon: ShieldCheck, path: '/admin/visitors' },
    { label: 'Reports & Analytics', icon: BarChart3, path: '/admin/reports' },
    { label: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  const ownerNav = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/owner/dashboard' },
    { label: 'My PGs', icon: Building, path: '/owner/pgs' },
    { label: 'Rooms & Beds', icon: BedDouble, path: '/owner/rooms' },
    { label: 'Bookings', icon: BookmarkCheck, path: '/owner/bookings' },
    { label: 'Tenants Directory', icon: Users, path: '/owner/tenants' },
    { label: 'Rent & Invoices', icon: CreditCard, path: '/owner/rent' },
    { label: 'Complaints', icon: AlertCircle, path: '/owner/complaints' },
    { label: 'Visitors Log', icon: ShieldCheck, path: '/owner/visitors' },
    { label: 'Reports', icon: BarChart3, path: '/owner/reports' },
    { label: 'Settings', icon: Settings, path: '/owner/settings' },
  ];

  const tenantNav = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/tenant/dashboard' },
    { label: 'Find a PG', icon: Search, path: '/tenant/find-pg' },
    { label: 'My Bookings', icon: BookmarkCheck, path: '/tenant/bookings' },
    { label: 'My Room & Bed', icon: Home, path: '/tenant/room' },
    { label: 'Rent & Payments', icon: CreditCard, path: '/tenant/rent' },
    { label: 'Complaints', icon: AlertCircle, path: '/tenant/complaints' },
    { label: 'Visitor Passes', icon: ShieldCheck, path: '/tenant/visitors' },
    { label: 'My Profile (KYC)', icon: Users, path: '/tenant/profile' },
    { label: 'Settings', icon: Settings, path: '/tenant/settings' },
  ];

  const securityNav = [
    { label: 'Gate Dashboard', icon: LayoutDashboard, path: '/security/dashboard' },
    { label: 'Visitor Records', icon: ShieldCheck, path: '/security/visitors' },
    { label: 'Check In Guest', icon: UserPlus, path: '/security/check-in' },
    { label: 'Check Out Guest', icon: UserCheck, path: '/security/check-out' },
  ];

  const navItems =
    role === 'admin'
      ? adminNav
      : role === 'owner'
      ? ownerNav
      : role === 'tenant'
      ? tenantNav
      : securityNav;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200/80 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between`}
      >
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {/* Header on mobile */}
          <div className="flex items-center justify-between px-3 pb-3 mb-2 border-b border-slate-100 lg:hidden">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Navigation</span>
            <button onClick={onClose} className="p-1 rounded-md text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Persona Banner */}
          <div className="px-3 py-2.5 mb-3 bg-slate-50 border border-slate-200/70 rounded-xl">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              {role} Portal
            </p>
            <p className="text-xs font-semibold text-slate-900 truncate mt-0.5">
              {currentUser?.name}
            </p>
            {currentUser?.businessName && (
              <p className="text-[11px] text-slate-500 truncate">{currentUser.businessName}</p>
            )}
            {currentUser?.roomNumber && (
              <p className="text-[11px] text-slate-500">Room {currentUser.roomNumber}</p>
            )}
          </div>

          {/* Links */}
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;

              return (
                <button
                  key={item.path}
                  onClick={() => {
                    onNavigate(item.path);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info / quick links */}
        <div className="p-3 border-t border-slate-200/80 bg-slate-50/50 space-y-2">
          <button
            onClick={() => {
              logout();
              onNavigate('/login');
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
