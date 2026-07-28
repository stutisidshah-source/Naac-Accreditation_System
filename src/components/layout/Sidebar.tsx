'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
} from 'lucide-react';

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

export default function Sidebar() {
  const pathname = usePathname();

  const navGroups: NavGroup[] = [
    {
      title: 'MAIN WORKSPACE',
      items: [
        { label: 'Dashboard', href: '/', icon: LayoutDashboard },
        { label: 'AI Query Studio', href: '/ai-workspace', icon: Sparkles, badge: 'AI' },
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

  return (
    <aside className="w-60 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between p-3.5 shrink-0 min-h-[calc(100vh-60px)] transition-colors hidden md:flex">
      <div className="space-y-4">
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
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="bg-emerald-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-md uppercase">
                      {item.badge}
                    </span>
                  )}
                  {item.count && !item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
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

      {/* FOOTER PROGRESS CARD */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex justify-between items-center mb-1">
          <span className="font-bold">NAAC SSR Progress</span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">91.8%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className="w-[91.8%] h-full bg-emerald-600 dark:bg-emerald-500 rounded-full" />
        </div>
      </div>
    </aside>
  );
}
