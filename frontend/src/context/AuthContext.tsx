import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, role?: 'citizen' | 'operator' | 'admin') => void;
  logout: () => void;
  switchDemoRole: (role: 'citizen' | 'operator' | 'admin') => void;
  isAuthenticated: boolean;
}

const DEMO_USERS: Record<'citizen' | 'operator' | 'admin', User> = {
  admin: {
    id: 1,
    email: 'admin@bhuraksha.gov.in',
    full_name: 'Dr. Rajeshwar Sharma',
    role: 'admin',
    department: 'NHAI / MoRTH Road Safety Cell',
    phone: '+91-9876543210',
    language_preference: 'en',
  },
  operator: {
    id: 2,
    email: 'operator@bhuraksha.gov.in',
    full_name: 'Sunita Deshmukh',
    role: 'operator',
    department: 'GHMC Smart City Control Room',
    phone: '+91-9876543211',
    language_preference: 'hi',
  },
  citizen: {
    id: 3,
    email: 'citizen@bhuraksha.gov.in',
    full_name: 'Karthik Reddy',
    role: 'citizen',
    department: undefined,
    phone: '+91-9876543212',
    language_preference: 'te',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bhuraksha_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEMO_USERS.admin;
      }
    }
    return DEMO_USERS.admin;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('bhuraksha_token') || 'demo-jwt-token-active-2026';
  });

  const login = (email: string, role: 'citizen' | 'operator' | 'admin' = 'citizen') => {
    const matchedUser = DEMO_USERS[role] || {
      id: 99,
      email,
      full_name: email.split('@')[0],
      role,
      language_preference: 'en',
    };
    setUser(matchedUser);
    setToken('demo-jwt-token-active-2026');
    localStorage.setItem('bhuraksha_user', JSON.stringify(matchedUser));
    localStorage.setItem('bhuraksha_token', 'demo-jwt-token-active-2026');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('bhuraksha_user');
    localStorage.removeItem('bhuraksha_token');
  };

  const switchDemoRole = (role: 'citizen' | 'operator' | 'admin') => {
    const newUser = DEMO_USERS[role];
    setUser(newUser);
    localStorage.setItem('bhuraksha_user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, switchDemoRole, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
