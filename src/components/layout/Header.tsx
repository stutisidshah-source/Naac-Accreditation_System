'use client';

import React, { useState, useEffect, memo, useCallback, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GraduationCap, Search, Bell, Menu, SlidersHorizontal, Sun, Moon, LogOut, ChevronDown, User, FileText, Activity, Settings, Sliders, HelpCircle, Key, Keyboard } from 'lucide-react';
import { useTheme } from '@/components/common/ThemeProvider';
import { useLayoutState } from '@/components/layout/LayoutContext';
import { useAuth } from '@/components/auth/AuthContext';

const Header = memo(function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { toggleSidebar, toggleFilter } = useLayoutState();
  const { userRole, logout } = useAuth();
  
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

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

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const openSearch = useCallback(() => setSearchOpen(true), []);

  const profileName = userRole === 'PRINCIPAL' ? 'Dr. Rahul Sharma' 
    : userRole === 'HOD' ? 'Dr. Arvind Kumar' 
    : 'Prof. Aditi Verma';
    
  const profileRole = userRole === 'PRINCIPAL' ? 'Principal & Director' 
    : userRole === 'HOD' ? 'Head of Department' 
    : 'Faculty Member';

  const profileEmail = userRole === 'PRINCIPAL' ? 'r.sharma@institution.edu' 
    : userRole === 'HOD' ? 'a.kumar@institution.edu' 
    : 'a.verma@institution.edu';

  const profileDept = userRole === 'PRINCIPAL' ? 'Administration' 
    : userRole === 'HOD' ? 'Computer Science & Engineering' 
    : 'Computer Science & Engineering';

  return (
    <>
      <header className="h-[60px] bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40 transition-colors">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <Link href="/" prefetch={true} className="flex items-center gap-2.5 text-slate-900 dark:text-slate-100 font-bold text-sm">
            <div className="w-8 h-8 bg-blue-600 text-white rounded flex items-center justify-center font-bold text-base shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="tracking-tight text-sm font-extrabold block leading-tight">NAAC ACCREDITATION PORTAL</span>
              <span className="text-[10px] text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 px-1.5 py-0.2 rounded font-semibold">ERP v4.2</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-end">
          {/* GLOBAL SEARCH TRIGGER */}
          <button
            onClick={openSearch}
            className="w-48 sm:w-80 md:w-[450px] lg:w-[500px] xl:w-[600px] h-9 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 hover:border-blue-500 dark:hover:border-blue-500 transition-all cursor-pointer shadow-xs mr-2"
          >
            <span className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <span className="hidden sm:inline">Search across platform...</span>
              <span className="sm:hidden">Search...</span>
            </span>
            <kbd className="hidden sm:inline-block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">Ctrl K</kbd>
          </button>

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

          {/* PROFILE USER MENU */}
          <div className="relative border-l border-slate-200 dark:border-slate-800 pl-2 ml-1" ref={profileRef}>
            <button 
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                alt="Avatar"
                className="w-7 h-7 rounded-full object-cover border border-slate-300 dark:border-slate-700"
              />
              <div className="text-left hidden md:block">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                  {profileName}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">{profileRole}</div>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* DROPDOWN CONTENT */}
            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
                
                {/* Profile Header */}
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <div className="flex items-center gap-3">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                      alt="Avatar"
                      className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">{profileName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{profileEmail}</div>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-y-2 text-xs">
                    <div className="text-slate-500">Department</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 text-right">{profileDept}</div>
                    <div className="text-slate-500">Employee ID</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 text-right">EMP-8472</div>
                    <div className="text-slate-500">System Role</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 text-right">{userRole}</div>
                  </div>
                </div>

                <div className="p-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4 pt-3 pb-1">
                  Quick Actions
                </div>
                <div className="px-2 pb-2 space-y-0.5">
                  <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    <User className="w-4 h-4" /> My Profile
                  </button>
                  <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    <FileText className="w-4 h-4" /> My Documents
                  </button>
                  <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    <Activity className="w-4 h-4" /> My Activity
                  </button>
                  <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    <Settings className="w-4 h-4" /> Account Settings
                  </button>
                  <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    <Sliders className="w-4 h-4" /> Preferences
                  </button>
                  <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    <HelpCircle className="w-4 h-4" /> Help & Support
                  </button>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 p-2 space-y-0.5">
                  <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    <Key className="w-4 h-4" /> Change Password
                  </button>
                  <button onClick={toggleTheme} className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />} 
                    Switch Theme
                  </button>
                  <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                    <Keyboard className="w-4 h-4" /> Keyboard Shortcuts
                  </button>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 p-2">
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setProfileOpen(false);
                      logout();
                    }} 
                    className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>
      </header>

      {/* INSTANT SEARCH MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/70 z-50 flex items-start justify-center pt-24 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl mx-4 rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in slide-in-from-top-4 duration-300">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 bg-white dark:bg-slate-900">
              <Search className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search faculty, papers, events, or NAAC criteria..."
                className="flex-1 outline-none text-base font-medium bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
              <button onClick={closeSearch} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-bold transition-colors cursor-pointer">
                ESC
              </button>
            </div>
            
            <div className="p-2 border-b border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-800/20 text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider pl-4">
              {debouncedQuery ? 'Search Results' : 'Recent Searches'}
            </div>
            
            <div className="p-2 max-h-[60vh] overflow-y-auto">
              {debouncedQuery ? (
                <div className="p-4 text-center text-sm text-slate-500">
                  <div className="inline-block animate-spin w-4 h-4 border-2 border-slate-300 border-t-blue-600 rounded-full mb-2"></div>
                  <p>Searching institutional database for "{debouncedQuery}"...</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <Link
                    href="/faculty"
                    onClick={closeSearch}
                    className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg block cursor-pointer transition-colors"
                  >
                    <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">Dr. Rajesh Sharma</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Associate Professor • Dept of Computer Science</div>
                  </Link>
                  <Link
                    href="/research"
                    onClick={closeSearch}
                    className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg block cursor-pointer transition-colors"
                  >
                    <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">Quantum Federated Learning Paper</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">IEEE Transactions on Medical Imaging (2025)</div>
                  </Link>
                  <Link
                    href="/naac"
                    onClick={closeSearch}
                    className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg block cursor-pointer transition-colors"
                  >
                    <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">NAAC Criterion 3: Research & Extension</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">140 Uploaded Evidence Documents • 92% Ready</div>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});

export default Header;
