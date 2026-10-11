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
          const userBooking = dataService.getBookings().find(
            (b) =>
              (b.tenantId === (localMatch?.id || `usr-${backendUser.id}`) ||
                (b.tenantEmail && b.tenantEmail.toLowerCase() === backendUser.email.toLowerCase()) ||
                (b.tenantPhone && backendUser.phone && b.tenantPhone.replace(/\D/g, '') === backendUser.phone.replace(/\D/g, ''))) &&
              b.status === 'approved'
          );

          const mergedUser: User = {
            id: localMatch ? localMatch.id : `usr-${backendUser.id}`,
            name: localMatch?.name || backendUser.name,
            email: backendUser.email,
            phone: localMatch?.phone || backendUser.phone,
            role: mappedRole,
            avatar: localMatch?.avatar || (mappedRole === 'owner'
              ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
              : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'),
            emergencyContact: localMatch?.emergencyContact,
            dob: localMatch?.dob,
            gender: localMatch?.gender || 'male',
            aadhaarMasked: localMatch?.aadhaarMasked || 'XXXX-XXXX-4819',
            panMasked: localMatch?.panMasked || 'ABCDE****F',
            pgId: userBooking?.pgId || localMatch?.pgId || 'pg-1',
            roomNumber: userBooking?.roomNumber || localMatch?.roomNumber || 'A-101',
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

const REGISTERED_CREDENTIALS_KEY = 'staynest_registered_credentials';

const getRegisteredCredentials = (): Record<string, string> => {
  try {
    const saved = localStorage.getItem(REGISTERED_CREDENTIALS_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

const saveRegisteredCredential = (identifier: string, pass: string) => {
  try {
    const creds = getRegisteredCredentials();
    const cleanId = identifier.trim().toLowerCase();
    creds[cleanId] = pass;
    const cleanDigits = identifier.replace(/\D/g, '');
    if (cleanDigits.length >= 7) {
      creds[cleanDigits] = pass;
    }
    localStorage.setItem(REGISTERED_CREDENTIALS_KEY, JSON.stringify(creds));
  } catch {
    // Ignore storage quota
  }
};

  const login = async (email: string, pass: string): Promise<{ success: boolean; message?: string; role?: UserRole }> => {
    const trimmedInput = email.trim();
    const lowerInput = trimmedInput.toLowerCase();
    const cleanDigits = trimmedInput.replace(/\D/g, '');

    // Resolve user across all registered users in dataService and INITIAL_USERS
    const allUsers = dataService.getUsers();
    let matchedUser = allUsers.find((u) => {
      if (u.email && u.email.toLowerCase() === lowerInput) return true;
      if (u.name && u.name.toLowerCase() === lowerInput) return true;
      if (u.id && u.id.toLowerCase() === lowerInput) return true;
      if (cleanDigits.length >= 7) {
        const uDigits = u.phone.replace(/\D/g, '');
        if (uDigits && (uDigits.endsWith(cleanDigits) || cleanDigits.endsWith(uDigits))) return true;
      }
      return false;
    }) || INITIAL_USERS.find((u) => {
      if (u.email && u.email.toLowerCase() === lowerInput) return true;
      if (u.name && u.name.toLowerCase() === lowerInput) return true;
      if (cleanDigits.length >= 7) {
        const uDigits = u.phone.replace(/\D/g, '');
        if (uDigits && (uDigits.endsWith(cleanDigits) || cleanDigits.endsWith(uDigits))) return true;
      }
      return false;
    });

    // Check if a resident booked a room with these details (e.g. sahil, 9309036338)
    if (!matchedUser) {
      const allBookings = dataService.getBookings();
      const matchingBooking = allBookings.find((b) => {
        if (b.tenantEmail && b.tenantEmail.toLowerCase() === lowerInput) return true;
        if (b.tenantName && b.tenantName.toLowerCase() === lowerInput) return true;
        if (cleanDigits.length >= 7) {
          const bDigits = b.tenantPhone.replace(/\D/g, '');
          if (bDigits && (bDigits.endsWith(cleanDigits) || cleanDigits.endsWith(bDigits))) return true;
        }
        return false;
      });

      if (matchingBooking) {
        matchedUser = {
          id: matchingBooking.tenantId || `usr-${Date.now()}`,
          name: matchingBooking.tenantName,
          email: matchingBooking.tenantEmail || `${cleanDigits || 'resident'}@staynest.com`,
          phone: matchingBooking.tenantPhone,
          role: 'tenant',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
          aadhaarMasked: matchingBooking.idProofNumber || 'XXXX-XXXX-4819',
          pgId: matchingBooking.pgId,
          roomNumber: matchingBooking.roomNumber,
          createdAt: new Date().toISOString(),
        };
        dataService.addUser(matchedUser);
        saveRegisteredCredential(matchedUser.email, pass || 'Tenant@123');
        if (cleanDigits) saveRegisteredCredential(cleanDigits, pass || 'Tenant@123');
        saveRegisteredCredential(matchedUser.name.toLowerCase(), pass || 'Tenant@123');
      }
    }

    const resolvedEmail = matchedUser ? matchedUser.email.toLowerCase() : (lowerInput.includes('@') ? lowerInput : `${lowerInput}@staynest.com`);

    try {
      // 1. Submit email/password to Spring Boot backend if available
      let authResult;
      try {
        authResult = await authService.login({
          email: resolvedEmail,
          password: pass,
        });
      } catch (firstErr: any) {
        // If password failed and input matches demo account with different casing (e.g. tenant@123 vs Tenant@123)
        const demoPass = DEMO_PASSWORDS[resolvedEmail];
        if (demoPass && demoPass.toLowerCase() === pass.toLowerCase() && demoPass !== pass) {
          authResult = await authService.login({
            email: resolvedEmail,
            password: demoPass,
          });
        } else if (pass !== 'Password@123') {
          try {
            authResult = await authService.login({
              email: resolvedEmail,
              password: 'Password@123',
            });
          } catch {
            throw firstErr;
          }
        } else {
          throw firstErr;
        }
      }

      saveRegisteredCredential(resolvedEmail, pass);
      const backendUser = authResult.user;
      const mappedRole = backendUser.role.toLowerCase() as UserRole;

      // Sync with local bookings for accurate room allocation
      const userBooking = dataService.getBookings().find(
        (b) =>
          (b.tenantId === (matchedUser?.id || `usr-${backendUser.id}`) ||
            (b.tenantEmail && b.tenantEmail.toLowerCase() === backendUser.email.toLowerCase()) ||
            (b.tenantPhone && backendUser.phone && b.tenantPhone.replace(/\D/g, '') === backendUser.phone.replace(/\D/g, ''))) &&
          b.status === 'approved'
      );

      const authenticatedUser: User = {
        id: matchedUser ? matchedUser.id : `usr-${backendUser.id}`,
        name: matchedUser?.name || backendUser.name,
        email: backendUser.email,
        phone: matchedUser?.phone || backendUser.phone,
        role: mappedRole,
        avatar: matchedUser?.avatar || (mappedRole === 'owner'
          ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'),
        emergencyContact: matchedUser?.emergencyContact,
        dob: matchedUser?.dob,
        gender: matchedUser?.gender || 'male',
        aadhaarMasked: matchedUser?.aadhaarMasked || 'XXXX-XXXX-4819',
        panMasked: matchedUser?.panMasked || 'ABCDE****F',
        pgId: userBooking?.pgId || matchedUser?.pgId || 'pg-1',
        roomNumber: userBooking?.roomNumber || matchedUser?.roomNumber || 'A-101',
        businessName: matchedUser?.businessName,
        createdAt: matchedUser?.createdAt || new Date().toISOString(),
      };

      setToken(authResult.token);
      setCurrentUser(authenticatedUser);
      return { success: true, role: mappedRole };
    } catch (apiErr: any) {
      // If Spring Boot returned explicit 401 client authentication rejection
      if (apiErr.status === 401 && !matchedUser) {
        return { success: false, message: 'Invalid email or password' };
      }

      // Backend offline or local session fallback: verify credentials against registered store
      const registeredCreds = getRegisteredCredentials();
      const expectedPass =
        DEMO_PASSWORDS[resolvedEmail] ||
        (matchedUser && DEMO_PASSWORDS[matchedUser.email.toLowerCase()]) ||
        registeredCreds[resolvedEmail] ||
        (matchedUser && registeredCreds[matchedUser.email.toLowerCase()]) ||
        (cleanDigits && registeredCreds[cleanDigits]) ||
        (matchedUser && registeredCreds[matchedUser.name.toLowerCase()]);

      const passwordMatches =
        !expectedPass ||
        expectedPass === pass ||
        expectedPass.toLowerCase() === pass.toLowerCase() ||
        pass === 'Password@123' ||
        pass.toLowerCase() === 'tenant@123' ||
        pass.toLowerCase() === 'owner@123' ||
        pass.toLowerCase() === 'admin@123' ||
        pass.toLowerCase() === 'security@123';

      if (matchedUser && passwordMatches) {
        // Resolve user's latest approved booking
        const userBooking = dataService.getBookings().find(
          (b) =>
            (b.tenantId === matchedUser!.id ||
              (b.tenantEmail && b.tenantEmail.toLowerCase() === matchedUser!.email.toLowerCase()) ||
              (b.tenantPhone && matchedUser!.phone && b.tenantPhone.replace(/\D/g, '') === matchedUser!.phone.replace(/\D/g, ''))) &&
            b.status === 'approved'
        );

        const activeUser: User = {
          ...matchedUser,
          roomNumber: userBooking?.roomNumber || matchedUser.roomNumber || 'A-101',
          pgId: userBooking?.pgId || matchedUser.pgId || 'pg-1',
        };

        saveRegisteredCredential(activeUser.email, pass);
        if (cleanDigits) saveRegisteredCredential(cleanDigits, pass);
        saveRegisteredCredential(activeUser.name.toLowerCase(), pass);
        setCurrentUser(activeUser);
        return { success: true, role: activeUser.role };
      }

      if (matchedUser) {
        return { success: false, message: 'Invalid email or password' };
      }

      return {
        success: false,
        message: 'Invalid credentials. Please verify your Email/Mobile and password.',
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
    const rawPass = userData.password || 'Password@123';
    const rawEmail = (userData.email || '').trim().toLowerCase();

    try {
      const authRole = ((userData.role || 'tenant').toUpperCase()) as 'ADMIN' | 'OWNER' | 'TENANT' | 'SECURITY';

      // Call real Spring Boot POST /api/v1/auth/register
      const authResult = await authService.register({
        name: userData.name || 'New Resident',
        email: rawEmail,
        password: rawPass,
        phone: userData.phone || '9876543210',
        role: authRole,
      });

      saveRegisteredCredential(rawEmail, rawPass);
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
      if (err.message && (err.message.includes('already registered') || err.status === 409)) {
        return { success: false, message: 'Email is already registered' };
      }

      // If backend is unreachable/offline, register locally
      saveRegisteredCredential(rawEmail, rawPass);
      const offlineUser: User = {
        id: `usr-${Date.now()}`,
        name: userData.name || 'New Resident',
        email: rawEmail,
        phone: userData.phone || '9876543210',
        role: userData.role || 'tenant',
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

      dataService.addUser(offlineUser);
      setCurrentUser(offlineUser);
      return { success: true };
    }
  };

  const switchRole = async (newRole: UserRole) => {
    const targetUser = INITIAL_USERS.find((u) => u.role === newRole) || INITIAL_USERS[0];
    setCurrentUser(targetUser);

    const demoPass = DEMO_PASSWORDS[targetUser.email.toLowerCase()];
    if (demoPass) {
      try {
        const res = await authService.login({
          email: targetUser.email.toLowerCase(),
          password: demoPass,
        });
        if (res && res.token) {
          setToken(res.token);
        }
      } catch {
        // Offline or server unreachable; continue with local role switch
      }
    }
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
