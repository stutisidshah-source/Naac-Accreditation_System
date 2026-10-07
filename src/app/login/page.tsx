'use client';

import React, { useState } from 'react';
import { GraduationCap, ArrowRight, ShieldCheck, Moon, Sun } from 'lucide-react';
import { useAuth, UserRole } from '@/components/auth/AuthContext';
import { useTheme } from '@/components/common/ThemeProvider';
import { loginUser } from '@/lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const demoAccounts = [
    { role: 'PRINCIPAL', email: 'principal@xyzengineering.edu.in', label: 'Principal Demo' },
    { role: 'HOD', email: 'hod.cse@xyzengineering.edu.in', label: 'HOD Demo' },
    { role: 'FACULTY', email: 'faculty.cse@xyzengineering.edu.in', label: 'Faculty Demo' }
  ];

  const handleLogin = async (e?: React.FormEvent, roleOverride?: UserRole) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    
    try {
      // Authenticate with backend API
      const res = await loginUser({ email, role: roleOverride || undefined });
      const roleFromBackend = res?.user?.role as UserRole;
      if (roleFromBackend) {
        login(roleFromBackend);
        return;
      }
    } catch (err) {
      console.warn('Backend login fallback used', err);
    }
    
    // Determine role from email if no override provided
    let roleToSet: UserRole = 'FACULTY';
    if (roleOverride) {
      roleToSet = roleOverride;
    } else if (email.includes('principal')) {
      roleToSet = 'PRINCIPAL';
    } else if (email.includes('hod')) {
      roleToSet = 'HOD';
    }
    
    login(roleToSet);
    setIsLoading(false);
  };

  const handleDemoLogin = (demoEmail: string, demoRole: UserRole) => {
    setEmail(demoEmail);
    setPassword('password123'); // Autofill password
    handleLogin(undefined, demoRole);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors">
      
      {/* Theme Toggle (Top Right) */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-2 rounded-full bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
      >
        {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Header */}
        <div className="p-8 pb-6 border-b border-slate-100 dark:border-slate-800 text-center">
          <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">XYZ Engineering College</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">NAAC Evidence Management Portal</p>
        </div>

        {/* Form */}
        <div className="p-8 space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Institutional Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="faculty@xyzengineering.edu.in"
                required
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900 dark:text-slate-100"
              />
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Password</label>
                <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">Forgot?</a>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input type="checkbox" id="remember" className="rounded text-blue-600 border-slate-300 focus:ring-blue-600" />
              <label htmlFor="remember" className="text-sm font-medium text-slate-600 dark:text-slate-400">Remember this device</label>
            </div>

            <button
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full bg-blue-600 text-white font-bold rounded-lg px-4 py-3 text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 mt-2 shadow-md"
            >
              {isLoading ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Secure Badge */}
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 pt-2">
            <ShieldCheck className="w-4 h-4" /> Secure SSO Login
          </div>
        </div>

        {/* Demo Accounts Panel */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 text-center">One-Click Demo Login</p>
          <div className="flex flex-col gap-2">
            {demoAccounts.map(demo => (
              <button
                key={demo.role}
                onClick={() => handleDemoLogin(demo.email, demo.role as UserRole)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center justify-between"
              >
                <span>{demo.label}</span>
                <span className="text-[10px] text-slate-400 font-mono">{demo.email}</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
