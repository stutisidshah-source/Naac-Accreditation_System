'use client';

import React, { useState, useEffect, memo, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GraduationCap, Search, Bell, UserCog, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/common/ThemeProvider';

const Header = memo(function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [currentRole, setCurrentRole] = useState('PRINCIPAL');
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const openSearch = useCallback(() => setSearchOpen(true), []);

  const roleProfiles: Record<string, { name: string; role: string }> = {
    PRINCIPAL: { name: 'Dr. Rahul Sharma', role: 'Principal & Director' },
    HOD: { name: 'Dr. Arvind Kumar', role: 'Head of Dept (CSE)' },
    FACULTY: { name: 'Dr. Rajesh Sharma', role: 'Associate Professor' },
    IQAC: { name: 'Dr. Meenakshi S.', role: 'IQAC Coordinator' },
    ADMIN: { name: 'System Admin', role: 'Super Administrator' },
  };

  const navLinks = [
    { label: 'Dashboard', href: '/' },
    { label: 'Academics', href: '/academics' },
    { label: 'Faculty', href: '/faculty' },
    { label: 'Research', href: '/research' },
    { label: 'Students', href: '/students' },
    { label: 'Events', href: '/events' },
    { label: 'Documents', href: '/documents' },
    { label: 'Reports', href: '/reports' },
    { label: 'NAAC', href: '/naac' },
    { label: 'Admin', href: '/admin' },
    { label: 'AI Studio', href: '/ai-workspace' },
  ];

  return (
    <>
      <header className="h-[60px] bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-5 sticky top-0 z-40 transition-colors">
        <div className="flex items-center gap-6">
          <Link href="/" prefetch={true} className="flex items-center gap-2.5 text-slate-900 dark:text-slate-100 font-bold text-sm">
            <div className="w-8 h-8 bg-blue-600 text-white rounded flex items-center justify-center font-bold text-base shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="tracking-tight text-sm font-extrabold block leading-tight">NAAC ACCREDITATION PORTAL</span>
              <span className="text-[10px] text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 px-1.5 py-0.2 rounded font-semibold">ERP v4.2</span>
            </div>
          </Link>

          {/* TOP MODULES NAV */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* GLOBAL SEARCH TRIGGER */}
          <button
            onClick={openSearch}
            className="w-48 sm:w-56 h-8 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 hover:border-blue-500 transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              <span>Search everything...</span>
            </span>
            <kbd className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold px-1 rounded">Ctrl K</kbd>
          </button>

          {/* ROLE SWITCHER */}
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded text-xs font-semibold">
            <UserCog className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              className="bg-transparent border-none text-blue-700 dark:text-blue-400 font-bold outline-none cursor-pointer text-xs"
            >
              <option value="PRINCIPAL">Principal / Director</option>
              <option value="HOD">HOD (CSE)</option>
              <option value="FACULTY">Faculty Member</option>
              <option value="IQAC">IQAC Coordinator</option>
              <option value="ADMIN">System Admin</option>
            </select>
          </div>

          {/* LIGHT / DARK MODE TOGGLE BUTTON */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Light/Dark Theme"
            className="w-8 h-8 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* NOTIFICATION BELL */}
          <button className="w-8 h-8 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 relative transition-colors cursor-pointer">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-600 rounded-full" />
          </button>

          {/* PROFILE USER */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 cursor-pointer">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
              alt="Avatar"
              className="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-700"
            />
            <div className="text-left hidden md:block">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                {roleProfiles[currentRole]?.name}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">{roleProfiles[currentRole]?.role}</div>
            </div>
          </div>
        </div>
      </header>

      {/* INSTANT SEARCH MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 z-50 flex items-start justify-center pt-20 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 w-[560px] max-w-[90vw] rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <Search className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <input
                type="text"
                autoFocus
                placeholder="Search faculty, research papers, events, criteria..."
                className="flex-1 outline-none text-sm font-medium bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
              <button onClick={closeSearch} className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold cursor-pointer">
                ESC
              </button>
            </div>
            <div className="p-3 text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider bg-slate-50 dark:bg-slate-800/50">
              Quick Suggestions
            </div>
            <div className="p-2 divide-y divide-slate-100 dark:divide-slate-800">
              <Link
                href="/faculty"
                onClick={closeSearch}
                className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded block cursor-pointer"
              >
                <div className="font-semibold text-slate-900 dark:text-slate-100">Dr. Rajesh Sharma</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Associate Professor • Dept of Computer Science</div>
              </Link>
              <Link
                href="/research"
                onClick={closeSearch}
                className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded block cursor-pointer"
              >
                <div className="font-semibold text-slate-900 dark:text-slate-100">Quantum Federated Learning Paper</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">IEEE Transactions on Medical Imaging (2025)</div>
              </Link>
              <Link
                href="/naac"
                onClick={closeSearch}
                className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded block cursor-pointer"
              >
                <div className="font-semibold text-slate-900 dark:text-slate-100">NAAC Criterion 3: Research & Extension</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">140 Uploaded Evidence Documents • 92% Ready</div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

export default Header;
