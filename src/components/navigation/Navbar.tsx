import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../services/dataService';
import { AppNotification, UserRole } from '../../types';
import {
  Bell,
  Home,
  RotateCcw,
  BookOpen,
  LogOut,
  ChevronDown,
  Building,
  Menu,
} from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
  onOpenUML?: () => void;
  onNavigate?: (path: string) => void;
  currentPath?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  onOpenUML,
  onNavigate,
  currentPath = '/',
}) => {
  const { currentUser, role, isAuthenticated, switchRole, logout, resetDemoData } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const reloadNotifs = () => {
    setNotifications(dataService.getNotifications(currentUser?.id, role));
  };

  useEffect(() => {
    reloadNotifs();
    const handleUpdate = () => reloadNotifs();
    window.addEventListener('staynest_data_updated', handleUpdate);
    return () => window.removeEventListener('staynest_data_updated', handleUpdate);
  }, [currentUser, role]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setIsRoleMenuOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = () => {
    dataService.markAllNotificationsRead();
    reloadNotifs();
  };

  const handleNotificationClick = (notif: AppNotification) => {
    dataService.markNotificationAsRead(notif.id);
    reloadNotifs();
    setIsNotifOpen(false);
    if (notif.link && onNavigate) {
      onNavigate(notif.link);
    }
  };

  const rolesList: { role: UserRole; label: string; desc: string }[] = [
    { role: 'admin', label: 'Administrator', desc: 'Platform oversight & global management' },
    { role: 'owner', label: 'PG Owner (Rajesh Sharma)', desc: 'Sunrise Residency & Urban Nest' },
    { role: 'tenant', label: 'Tenant (Rahul Patil)', desc: 'Sunrise Residency Room A-203' },
    { role: 'security', label: 'Security Guard (Santosh Shinde)', desc: 'Gate Check-in / Out' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Mobile hamburger & Logo */}
          <div className="flex items-center gap-3">
            {onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="p-2 -ml-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg lg:hidden"
                aria-label="Toggle navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={() => onNavigate && onNavigate('/')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
                  StayNest
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/60 hidden sm:inline-block">
                    SaaS
                  </span>
                </span>
                <p className="text-[10px] text-slate-500 hidden sm:block -mt-0.5">
                  Smart PG Management, Made Simple.
                </p>
              </div>
            </button>
          </div>

          {/* Center Links (Public vs Internal) */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
            <button
              onClick={() => onNavigate && onNavigate('/')}
              className={`hover:text-indigo-600 transition-colors ${
                currentPath === '/' ? 'text-indigo-600 font-semibold' : ''
              }`}
            >
              Home
            </button>
            <button
              onClick={() => onNavigate && onNavigate('/pgs')}
              className={`hover:text-indigo-600 transition-colors ${
                currentPath.startsWith('/pgs') || currentPath.startsWith('/pg/')
                  ? 'text-indigo-600 font-semibold'
                  : ''
              }`}
            >
              Explore PGs
            </button>
            {isAuthenticated && (
            <button
              onClick={() => {
                if (role === 'admin') onNavigate && onNavigate('/admin/dashboard');
                else if (role === 'owner') onNavigate && onNavigate('/owner/dashboard');
                else if (role === 'tenant') onNavigate && onNavigate('/tenant/dashboard');
                else onNavigate && onNavigate('/security/dashboard');
              }}
              className={`hover:text-indigo-600 transition-colors ${
                currentPath.includes('/dashboard') ? 'text-indigo-600 font-semibold' : ''
              }`}
            >
              My Dashboard
            </button>
            )}
          </nav>

          {/* Right Action Hub */}
          <div className="flex items-center gap-2 sm:gap-3">
            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/login')}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
              >
                Sign In
              </button>
            ) : (
            <>
            {/* Quick Demo Role Switcher */}
            <div className="relative" ref={roleRef}>
              <button
                type="button"
                onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors"
                title="Switch active role demo"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="capitalize hidden sm:inline">Role:</span>
                <span className="font-semibold text-slate-900 capitalize">{role}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isRoleMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="font-semibold text-slate-800">Quick Role Switcher</p>
                    <p className="text-[11px] text-slate-500">Switch persona for live demonstration</p>
                  </div>
                  {rolesList.map((r) => (
                    <button
                      key={r.role}
                      onClick={() => {
                        switchRole(r.role);
                        setIsRoleMenuOpen(false);
                        if (onNavigate) {
                          if (r.role === 'admin') onNavigate('/admin/dashboard');
                          else if (r.role === 'owner') onNavigate('/owner/dashboard');
                          else if (r.role === 'tenant') onNavigate('/tenant/dashboard');
                          else onNavigate('/security/dashboard');
                        }
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex flex-col ${
                        role === r.role
                          ? 'bg-indigo-50/80 text-indigo-900 font-medium'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{r.label}</span>
                        {role === r.role && <span className="text-[10px] text-indigo-600 font-bold">ACTIVE</span>}
                      </div>
                      <span className="text-[11px] text-slate-500 mt-0.5">{r.desc}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* UML & System Architecture Button */}
            {onOpenUML && (
              <button
                type="button"
                onClick={onOpenUML}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 text-xs font-medium transition-colors"
                title="View UML diagrams & OCL rules"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>SE & UML Docs</span>
              </button>
            )}

            {/* Notifications Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="View notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden text-xs">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900">Notifications</h4>
                      <p className="text-[11px] text-slate-500">{unreadCount} unread</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400">
                        No notifications yet
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif)}
                          className={`p-3.5 hover:bg-slate-50 cursor-pointer transition-colors ${
                            !notif.isRead ? 'bg-indigo-50/30' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h5 className={`font-semibold text-slate-900 ${!notif.isRead ? 'text-indigo-900' : ''}`}>
                              {notif.title}
                            </h5>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-slate-600 mt-1 text-[11px] line-clamp-2">
                            {notif.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Reset Data Button */}
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all StayNest data to fresh demo state?')) {
                  resetDemoData();
                }
              }}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors hidden sm:block"
              title="Reset Demo Data"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* User Profile / Menu */}
            <div className="relative" ref={userRef}>
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-slate-200 transition-all"
              >
                <img
                  src={
                    currentUser?.avatar ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                  }
                  alt={currentUser?.name}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="font-semibold text-slate-900 truncate">{currentUser?.name}</p>
                    <p className="text-slate-500 text-[11px] truncate">{currentUser?.email}</p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-100 text-slate-700">
                      {role}
                    </span>
                  </div>

                  <div className="py-1">
                    {role === 'tenant' ? (
                      <>
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            if (onNavigate) onNavigate('/tenant/profile');
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg text-slate-700 font-medium"
                        >
                          My Profile (KYC)
                        </button>
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            if (onNavigate) onNavigate('/tenant/settings');
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg text-slate-700"
                        >
                          Account Settings
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          if (onNavigate) {
                            if (role === 'admin') onNavigate('/admin/settings');
                            else if (role === 'owner') onNavigate('/owner/settings');
                            else onNavigate('/security/dashboard');
                          }
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg text-slate-700"
                      >
                        Profile & Settings
                      </button>
                    )}
                    {onOpenUML && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenUML();
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg text-slate-700 sm:hidden"
                      >
                        SE & UML Diagrams
                      </button>
                    )}
                  </div>

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        logout();
                        if (onNavigate) onNavigate('/login');
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-rose-50 rounded-lg text-rose-600 flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
