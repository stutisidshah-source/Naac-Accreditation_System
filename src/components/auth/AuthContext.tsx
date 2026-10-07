'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export type UserRole = 'PRINCIPAL' | 'HOD' | 'FACULTY' | null;

interface AuthContextProps {
  userRole: UserRole;
  login: (role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const router = useRouter();
  const pathname = usePathname();

  // On mount, check if there's a stored session
  useEffect(() => {
    const stored = localStorage.getItem('userRole') as UserRole;
    if (stored) {
      setUserRole(stored);
    } else if (pathname !== '/login') {
      router.push('/login');
    }
  }, [pathname, router]);

  const login = (role: UserRole) => {
    setUserRole(role);
    if (role) localStorage.setItem('userRole', role);
    router.push('/');
  };

  const logout = () => {
    setUserRole(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('userRole');
      sessionStorage.clear();
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ userRole, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
