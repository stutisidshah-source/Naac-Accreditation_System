'use client';

import React, { memo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLayoutState } from '@/components/layout/LayoutContext';
import {
  LayoutDashboard,
  Sparkles,
  BookOpen,
  Users,
  FlaskConical,
  Trophy,
  Calendar,
  FolderOpen,
  FileSpreadsheet,
  Award,
  Sliders,
  LucideIcon,
  X,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthContext';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  count?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    title: 'MAIN WORKSPACE',
    items: [
      { label: 'Dashboard', href: '/', icon: LayoutDashboard },
      { label: 'AI Query Studio', href: '/ai-workspace', icon: Sparkles, badge: 'AI' },
      { label: 'Activity Tracker', href: '/activity-tracker', icon: Award, count: '21' },
    ],
  },
  {
    title: 'EVENTS & ACADEMICS',
    items: [
      { label: 'Events Explorer', href: '/events', icon: Calendar, count: '3' },
      { label: 'Syllabus Tracker', href: '/academics', icon: BookOpen },
    ],
  },
  {
    title: 'FACULTY & RESEARCH',
    items: [
      { label: 'Faculty Directory', href: '/faculty', icon: Users, count: '246' },
      { label: 'Research & Publications', href: '/research', icon: FlaskConical, count: '784' },
    ],
  },
  {
    title: 'STUDENTS & ACHIEVEMENTS',
    items: [{ label: 'Achievements & Placements', href: '/students', icon: Trophy }],
  },
  {
    title: 'DOCUMENTS & REPORTS',
    items: [
      { label: 'Document Repository', href: '/documents', icon: FolderOpen },
      { label: 'Report Center (Power BI)', href: '/reports', icon: FileSpreadsheet },
      { label: 'NAAC Criteria 1–7', href: '/naac', icon: Award, count: 'A++' },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [{ label: 'Departments & Users', href: '/admin', icon: Sliders }],
  },
];

const Sidebar = memo(function Sidebar() {
  const pathname = usePathname();
  const { isSidebarOpen, closeSidebar } = useLayoutState();
  const { logout } = useAuth();

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className={`fixed inset-0 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm z-40 transition-opacity duration-200 ${isSidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`} 
        onClick={closeSidebar} 
      />

      {/* Drawer */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Navigation Menu</span>
            <button onClick={closeSidebar} className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-6">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-1">
                <div className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2.5 py-1">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={true}
                      onClick={closeSidebar}
                      className={`flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span className="bg-blue-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-md uppercase shadow-xs">
                          {item.badge}
                        </span>
                      )}
                      {item.count && !item.badge && (
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* FOOTER PROGRESS CARD & SIGN OUT */}
        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold">NAAC SSR Readiness</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">91.8%</span>
            </div>
            <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="w-[91.8%] h-full bg-slate-900 dark:bg-slate-100 rounded-full" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              closeSidebar();
              logout();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 border border-red-200 dark:border-red-900/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
});

export default Sidebar;
