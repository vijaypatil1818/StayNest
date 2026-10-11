import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/navigation/Navbar';
import { Sidebar } from './components/navigation/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { PGDiscoveryPage } from './pages/PGDiscoveryPage';
import { PGDetailsPage } from './pages/PGDetailsPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { OwnerDashboard } from './pages/owner/OwnerDashboard';
import { TenantDashboard } from './pages/tenant/TenantDashboard';
import { SecurityDashboard } from './pages/security/SecurityDashboard';
import { PGManagementPage } from './pages/modules/PGManagementPage';
import { RoomManagementPage } from './pages/modules/RoomManagementPage';
import { BookingManagementPage } from './pages/modules/BookingManagementPage';
import { TenantManagementPage } from './pages/modules/TenantManagementPage';
import { RentManagementPage } from './pages/modules/RentManagementPage';
import { ComplaintManagementPage } from './pages/modules/ComplaintManagementPage';
import { ReportsPage } from './pages/modules/ReportsPage';
import { SettingsPage } from './pages/modules/SettingsPage';
import { ProfileKYCPage } from './pages/tenant/ProfileKYCPage';
import { UMLDocsModal } from './components/modals/UMLDocsModal';

const AppContent: React.FC = () => {
  const { role, isAuthenticated } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>(() => {
    // Read current hash or fallback to landing '/'
    const hash = window.location.hash.replace('#', '');
    return hash || '/';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUMLModalOpen, setIsUMLModalOpen] = useState(false);
  const [selectedPGId, setSelectedPGId] = useState<string>('pg-1');

  // Sync route with window.location.hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      setCurrentPath(hash || '/');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path: string) => {
    window.location.hash = path;
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isPublicRoute =
    currentPath === '/' ||
    currentPath === '/login' ||
    currentPath === '/register' ||
    currentPath === '/forgot-password' ||
    currentPath === '/pgs' ||
    currentPath.startsWith('/pg/');

  // Everything that is not a public route needs a session. Without this the
  // dashboards render for anyone who types the hash directly.
  useEffect(() => {
    if (!isPublicRoute && !isAuthenticated) {
      navigate('/login');
    }
  }, [isPublicRoute, isAuthenticated]);

  const renderRoute = () => {
    if (!isPublicRoute && !isAuthenticated) {
      return <LoginPage onNavigate={navigate} />;
    }

    // Public landing
    if (currentPath === '/') {
      return (
        <LandingPage
          onNavigate={navigate}
          onSelectPG={(id) => {
            setSelectedPGId(id);
            navigate(`/pg/${id}`);
          }}
        />
      );
    }

    // Public PG Exploration
    if (currentPath === '/pgs') {
      return (
        <PGDiscoveryPage
          onNavigate={navigate}
          onSelectPG={(id) => {
            setSelectedPGId(id);
            navigate(`/pg/${id}`);
          }}
        />
      );
    }

    // Public PG Details
    if (currentPath.startsWith('/pg/')) {
      const id = currentPath.split('/')[2] || selectedPGId || 'pg-1';
      return <PGDetailsPage pgId={id} onNavigate={navigate} />;
    }

    // Auth Routes
    if (currentPath === '/login') {
      return <LoginPage onNavigate={navigate} />;
    }
    if (currentPath === '/register') {
      return <RegisterPage onNavigate={navigate} />;
    }
    if (currentPath === '/forgot-password') {
      return <ForgotPasswordPage onNavigate={navigate} />;
    }

    // Admin Routes
    if (currentPath === '/admin/dashboard') {
      return <AdminDashboard onNavigate={navigate} />;
    }
    if (currentPath === '/admin/users' || currentPath === '/admin/tenants' || currentPath === '/admin/owners') {
      return <TenantManagementPage />;
    }
    if (currentPath === '/admin/pgs') {
      return <PGManagementPage onNavigate={navigate} onSelectPG={setSelectedPGId} />;
    }
    if (currentPath === '/admin/rooms') {
      return <RoomManagementPage onNavigate={navigate} />;
    }
    if (currentPath === '/admin/bookings') {
      return <BookingManagementPage onNavigate={navigate} />;
    }
    if (currentPath === '/admin/payments') {
      return <RentManagementPage />;
    }
    if (currentPath === '/admin/complaints') {
      return <ComplaintManagementPage />;
    }
    if (currentPath === '/admin/visitors') {
      return <SecurityDashboard onNavigate={navigate} />;
    }
    if (currentPath === '/admin/reports') {
      return <ReportsPage />;
    }
    if (currentPath === '/admin/settings') {
      return <SettingsPage onNavigate={navigate} />;
    }

    // Owner Routes
    if (currentPath === '/owner/dashboard') {
      return <OwnerDashboard onNavigate={navigate} />;
    }
    if (currentPath === '/owner/pgs') {
      return <PGManagementPage onNavigate={navigate} onSelectPG={setSelectedPGId} />;
    }
    if (currentPath === '/owner/rooms') {
      return <RoomManagementPage onNavigate={navigate} />;
    }
    if (currentPath === '/owner/bookings') {
      return <BookingManagementPage onNavigate={navigate} />;
    }
    if (currentPath === '/owner/tenants') {
      return <TenantManagementPage />;
    }
    if (currentPath === '/owner/rent') {
      return <RentManagementPage />;
    }
    if (currentPath === '/owner/complaints') {
      return <ComplaintManagementPage />;
    }
    if (currentPath === '/owner/visitors') {
      return <SecurityDashboard onNavigate={navigate} />;
    }
    if (currentPath === '/owner/reports') {
      return <ReportsPage />;
    }
    if (currentPath === '/owner/settings') {
      return <SettingsPage onNavigate={navigate} />;
    }

    // Tenant Routes
    if (currentPath === '/tenant/dashboard' || currentPath === '/tenant/room') {
      return <TenantDashboard onNavigate={navigate} />;
    }
    if (currentPath === '/tenant/find-pg') {
      return (
        <PGDiscoveryPage
          onNavigate={navigate}
          onSelectPG={(id) => {
            setSelectedPGId(id);
            navigate(`/pg/${id}`);
          }}
        />
      );
    }
    if (currentPath === '/tenant/bookings') {
      return <BookingManagementPage onNavigate={navigate} />;
    }
    if (currentPath === '/tenant/rent') {
      return <RentManagementPage />;
    }
    if (currentPath === '/tenant/complaints') {
      return <ComplaintManagementPage />;
    }
    if (currentPath === '/tenant/visitors') {
      return <SecurityDashboard onNavigate={navigate} />;
    }
    if (currentPath === '/tenant/profile') {
      return <ProfileKYCPage onNavigate={navigate} />;
    }
    if (currentPath === '/tenant/settings') {
      return <SettingsPage onNavigate={navigate} />;
    }

    // Security Guard Routes
    if (
      currentPath === '/security/dashboard' ||
      currentPath === '/security/visitors' ||
      currentPath === '/security/check-in' ||
      currentPath === '/security/check-out'
    ) {
      return <SecurityDashboard onNavigate={navigate} />;
    }

    // Fallback to Dashboard based on active role
    if (role === 'admin') return <AdminDashboard onNavigate={navigate} />;
    if (role === 'owner') return <OwnerDashboard onNavigate={navigate} />;
    if (role === 'security') return <SecurityDashboard onNavigate={navigate} />;
    return <TenantDashboard onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenUML={() => setIsUMLModalOpen(true)}
      />

      {/* Main Body */}
      <div className="flex-1 flex">
        {/* Sidebar on internal/protected pages */}
        {!isPublicRoute && (
          <Sidebar
            currentPath={currentPath}
            onNavigate={navigate}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Content container */}
        <main
          className={`flex-1 transition-all ${
            !isPublicRoute ? 'lg:pl-64 p-4 sm:p-6 lg:p-8 max-w-7xl' : 'w-full'
          }`}
        >
          {renderRoute()}
        </main>
      </div>

      {/* UML & System Documentation Modal */}
      <UMLDocsModal
        isOpen={isUMLModalOpen}
        onClose={() => setIsUMLModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
