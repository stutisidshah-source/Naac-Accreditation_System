'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GraduationCap, Search, Bell, UserCog } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const [currentRole, setCurrentRole] = useState('PRINCIPAL');
  const [searchOpen, setSearchOpen] = useState(false);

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
    { label: 'AI Studio', href: '/ai' },
  ];

  return (
    <>
      <header className="h-[60px] bg-white border-b border-slate-200 flex items-center justify-between px-5 sticky top-0 z-40">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
            <div className="w-8 h-8 bg-blue-600 text-white rounded flex items-center justify-center font-bold text-base">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="tracking-tight text-sm font-extrabold block leading-tight">APEX INSTITUTE OF TECH</span>
              <span className="text-[10px] text-blue-600 bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded font-semibold">ERP v4.2</span>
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
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* SEARCH TRIGGER */}
          <button
            onClick={() => setSearchOpen(true)}
            className="w-52 h-8 bg-slate-100 border border-slate-200 rounded px-2.5 flex items-center justify-between text-xs text-slate-500 hover:border-blue-500 hover:bg-white transition-all"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              <span>Search everything...</span>
            </span>
            <kbd className="bg-white border border-slate-200 text-[10px] font-semibold px-1 rounded">Ctrl K</kbd>
          </button>

          {/* ROLE SWITCHER */}
          <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-2 py-1 rounded text-xs font-semibold">
            <UserCog className="w-3.5 h-3.5 text-blue-600" />
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              className="bg-transparent border-none text-blue-700 font-bold outline-none cursor-pointer text-xs"
            >
              <option value="PRINCIPAL">Principal / Director</option>
              <option value="HOD">HOD (CSE)</option>
              <option value="FACULTY">Faculty Member</option>
              <option value="IQAC">IQAC Coordinator</option>
              <option value="ADMIN">System Admin</option>
            </select>
          </div>

          {/* NOTIFICATION BELL */}
          <button className="w-8 h-8 rounded border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-600 rounded-full" />
          </button>

          {/* PROFILE USER */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 cursor-pointer">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
              alt="Avatar"
              className="w-7 h-7 rounded-full object-cover"
            />
            <div className="text-left hidden md:block">
              <div className="text-xs font-semibold text-slate-900 leading-tight">
                {roleProfiles[currentRole]?.name}
              </div>
              <div className="text-[10px] text-slate-500">{roleProfiles[currentRole]?.role}</div>
            </div>
          </div>
        </div>
      </header>

      {/* SEARCH MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-start justify-center pt-20">
          <div className="bg-white w-[560px] max-w-[90vw] rounded-xl shadow-2xl overflow-hidden border border-slate-200">
            <div className="p-3 border-b border-slate-200 flex items-center gap-3">
              <Search className="w-4 h-4 text-blue-600" />
              <input
                type="text"
                autoFocus
                placeholder="Search faculty, research papers, events, criteria, student files..."
                className="flex-1 outline-none text-sm font-medium placeholder:text-slate-400"
              />
              <button onClick={() => setSearchOpen(false)} className="text-xs text-slate-400 hover:text-slate-600">
                ESC
              </button>
            </div>
            <div className="p-3 text-xs text-slate-500 font-semibold uppercase tracking-wider bg-slate-50">
              Quick Suggestions
            </div>
            <div className="p-2 divide-y divide-slate-100">
              <Link
                href="/faculty"
                onClick={() => setSearchOpen(false)}
                className="p-2.5 hover:bg-slate-50 rounded block cursor-pointer"
              >
                <div className="font-semibold text-slate-900">Dr. Rajesh Sharma</div>
                <div className="text-[11px] text-slate-500">Associate Professor • Dept of Computer Science</div>
              </Link>
              <Link
                href="/research"
                onClick={() => setSearchOpen(false)}
                className="p-2.5 hover:bg-slate-50 rounded block cursor-pointer"
              >
                <div className="font-semibold text-slate-900">Quantum Federated Learning Paper</div>
                <div className="text-[11px] text-slate-500">IEEE Transactions on Medical Imaging (2025)</div>
              </Link>
              <Link
                href="/naac"
                onClick={() => setSearchOpen(false)}
                className="p-2.5 hover:bg-slate-50 rounded block cursor-pointer"
              >
                <div className="font-semibold text-slate-900">NAAC Criterion 3: Research & Extension</div>
                <div className="text-[11px] text-slate-500">140 Uploaded Evidence Documents • 92% Ready</div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
