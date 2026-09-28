import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { dataService, INITIAL_USERS } from '../services/dataService';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  register: (user: Partial<User>) => Promise<{ success: boolean; message?: string }>;
  switchRole: (newRole: UserRole) => void;
  updateProfile: (updates: Partial<User>) => void;
  resetDemoData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CURRENT_USER_KEY = 'staynest_current_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default to tenant for immediate exploration, or restore from localStorage
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(CURRENT_USER_KEY);
      if (saved) return JSON.parse(saved);
      // Start with Owner or Tenant by default for easy demoing
      return INITIAL_USERS[2]; // Rahul Patil (Tenant)
    } catch {
      return INITIAL_USERS[2];
    }
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [currentUser]);

  const login = async (email: string): Promise<{ success: boolean; message?: string }> => {
    const trimmed = email.trim().toLowerCase();
    const allUsers = dataService.getUsers();
    const user = allUsers.find((u) => u.email.toLowerCase() === trimmed);

    if (user) {
      setCurrentUser(user);
      return { success: true };
    }

    // Check demo fallbacks
    const demoMatch = INITIAL_USERS.find((u) => u.email.toLowerCase() === trimmed);
    if (demoMatch) {
      setCurrentUser(demoMatch);
      return { success: true };
    }

    return { success: false, message: 'Invalid email or password. Use demo credentials.' };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const register = async (userData: Partial<User>): Promise<{ success: boolean; message?: string }> => {
    const allUsers = dataService.getUsers();
    if (allUsers.some((u) => u.email.toLowerCase() === (userData.email || '').toLowerCase())) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: userData.name || 'New User',
      email: userData.email || '',
      phone: userData.phone || '+91 98000 00000',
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

    dataService.addUser(newUser);
    setCurrentUser(newUser);
    return { success: true };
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
