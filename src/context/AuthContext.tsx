import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { dataService, INITIAL_USERS } from '../services/dataService';
import { authService, BackendUserResponse } from '../services/authService';
import { apiClient } from '../services/apiClient';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  token: string | null;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string; role?: UserRole }>;
  logout: () => void;
  register: (user: Partial<User> & { password?: string }) => Promise<{ success: boolean; message?: string }>;
  switchRole: (newRole: UserRole) => void;
  updateProfile: (updates: Partial<User>) => void;
  resetDemoData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_KEY = 'staynest_current_user';

// Offline fallback credentials. Must mirror backend DataInitializer seeds.
const DEMO_PASSWORDS: Record<string, string> = {
  'admin@staynest.com': 'Admin@123',
  'owner@staynest.com': 'Owner@123',
  'owner2@staynest.com': 'Owner2@123',
  'tenant@staynest.com': 'Tenant@123',
  'security@staynest.com': 'Security@123',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => apiClient.getToken());

  // Restore user from localStorage or fallback
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(CURRENT_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Verify token on mount with GET /api/v1/auth/me if token exists
  useEffect(() => {
    const existingToken = apiClient.getToken();
    if (existingToken) {
      authService
        .getMe()
        .then((backendUser: BackendUserResponse) => {
          // Sync with local profile details to preserve roomNumber and emergencyContact
          const localMatch = dataService.getUserByEmail(backendUser.email);
          const mappedRole = backendUser.role.toLowerCase() as UserRole;

          const mergedUser: User = {
            id: localMatch ? localMatch.id : `usr-${backendUser.id}`,
            name: backendUser.name,
            email: backendUser.email,
            phone: backendUser.phone,
            role: mappedRole,
            avatar: localMatch?.avatar || (mappedRole === 'owner'
              ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
              : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'),
            emergencyContact: localMatch?.emergencyContact,
            dob: localMatch?.dob,
            gender: localMatch?.gender || 'male',
            aadhaarMasked: localMatch?.aadhaarMasked || 'XXXX-XXXX-4819',
            panMasked: localMatch?.panMasked || 'ABCDE****F',
            pgId: localMatch?.pgId || 'pg-1',
            roomNumber: localMatch?.roomNumber || 'A-203',
            businessName: localMatch?.businessName,
            createdAt: localMatch?.createdAt || new Date().toISOString(),
          };

          setCurrentUser(mergedUser);
          setToken(existingToken);
        })
        .catch(() => {
          // Token expired or invalid
          apiClient.clearToken();
          setToken(null);
        });
    }

    const handleAuthExpired = () => {
      setCurrentUser(null);
      setToken(null);
    };

    window.addEventListener('staynest_auth_expired', handleAuthExpired);
    return () => window.removeEventListener('staynest_auth_expired', handleAuthExpired);
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [currentUser]);

  const login = async (email: string, pass: string): Promise<{ success: boolean; message?: string; role?: UserRole }> => {
    const trimmedEmail = email.trim().toLowerCase();

    try {
      // 1. Submit email/password to real Spring Boot backend
      const authResult = await authService.login({
        email: trimmedEmail,
        password: pass,
      });

      const backendUser = authResult.user;
      const mappedRole = backendUser.role.toLowerCase() as UserRole;

      // Merge with mock details to preserve UI features like room numbers & avatars
      const localMatch = dataService.getUserByEmail(backendUser.email) ||
        INITIAL_USERS.find((u) => u.email.toLowerCase() === trimmedEmail);

      const authenticatedUser: User = {
        id: localMatch ? localMatch.id : `usr-${backendUser.id}`,
        name: backendUser.name,
        email: backendUser.email,
        phone: backendUser.phone,
        role: mappedRole,
        avatar: localMatch?.avatar || (mappedRole === 'owner'
          ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'),
        emergencyContact: localMatch?.emergencyContact,
        dob: localMatch?.dob,
        gender: localMatch?.gender || 'male',
        aadhaarMasked: localMatch?.aadhaarMasked || 'XXXX-XXXX-4819',
        panMasked: localMatch?.panMasked || 'ABCDE****F',
        pgId: localMatch?.pgId || 'pg-1',
        roomNumber: localMatch?.roomNumber || 'A-203',
        businessName: localMatch?.businessName,
        createdAt: localMatch?.createdAt || new Date().toISOString(),
      };

      setToken(authResult.token);
      setCurrentUser(authenticatedUser);
      return { success: true, role: mappedRole };
    } catch (apiErr: any) {
      // If Spring Boot is temporarily offline during development, check if it's an explicit 401 error
      if (apiErr.message && (apiErr.message.includes('Invalid') || apiErr.message.includes('401') || apiErr.message.includes('Bad credentials'))) {
        return { success: false, message: 'Invalid email or password' };
      }

      // Backend unreachable (e.g. not started yet): fall back to the offline demo personas,
      // but still check the password — an unreachable server is not a free pass.
      const demoMatch = INITIAL_USERS.find((u) => u.email.toLowerCase() === trimmedEmail);
      if (demoMatch && DEMO_PASSWORDS[trimmedEmail] === pass) {
        setCurrentUser(demoMatch);
        return { success: true, role: demoMatch.role };
      }
      if (demoMatch) {
        return { success: false, message: 'Invalid email or password' };
      }

      return {
        success: false,
        message: apiErr.message || 'Login failed. Please verify credentials.',
      };
    }
  };

  const logout = () => {
    authService.logout();
    setToken(null);
    setCurrentUser(null);
  };

  const register = async (
    userData: Partial<User> & { password?: string }
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const authRole = ((userData.role || 'tenant').toUpperCase()) as 'ADMIN' | 'OWNER' | 'TENANT' | 'SECURITY';

      // Call real Spring Boot POST /api/v1/auth/register
      const authResult = await authService.register({
        name: userData.name || 'New Resident',
        email: (userData.email || '').trim().toLowerCase(),
        password: userData.password || 'Password@123',
        phone: userData.phone || '9876543210',
        role: authRole,
      });

      const backendUser = authResult.user;
      const mappedRole = backendUser.role.toLowerCase() as UserRole;

      const newUser: User = {
        id: `usr-${backendUser.id}`,
        name: backendUser.name,
        email: backendUser.email,
        phone: backendUser.phone,
        role: mappedRole,
        avatar: userData.gender === 'female'
          ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        dob: userData.dob,
        gender: userData.gender || 'male',
        emergencyContact: userData.emergencyContact,
        businessName: userData.businessName,
        aadhaarMasked: 'XXXX-XXXX-' + Math.floor(1000 + Math.random() * 9000),
        panMasked: 'ABCDE****' + String.fromCharCode(65 + Math.floor(Math.random() * 26)),
        createdAt: new Date().toISOString(),
      };

      dataService.addUser(newUser);
      setToken(authResult.token);
      setCurrentUser(newUser);
      return { success: true };
    } catch (err: any) {
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const switchRole = (newRole: UserRole) => {
    const targetUser = INITIAL_USERS.find((u) => u.role === newRole) || INITIAL_USERS[0];
    setCurrentUser(targetUser);
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = dataService.updateUser(currentUser.id, updates);
    if (updated) {
      setCurrentUser(updated);
    }
  };

  const resetDemoData = () => {
    dataService.resetToDemo();
    setCurrentUser(INITIAL_USERS[2]); // Rahul Patil
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role: currentUser?.role || 'tenant',
        isAuthenticated: !!currentUser,
        token,
        login,
        logout,
        register,
        switchRole,
        updateProfile,
        resetDemoData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
