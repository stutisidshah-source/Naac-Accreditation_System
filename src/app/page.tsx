'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Sparkles, TrendingUp, AlertCircle, FileText, Users, Award, BookOpen,
  Clock, Plus, UploadCloud, Search, CheckCircle2, ChevronRight, LogOut, Calendar
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useAuth } from '@/components/auth/AuthContext';
import { useLayoutState } from '@/components/layout/LayoutContext';

const DashboardCharts = dynamic(() => import('@/components/dashboard/DashboardCharts'), {
  ssr: false,
  loading: () => <div className="h-[300px] bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse w-full"></div>
});

const ENROLLMENT_TRENDS = [
  { year: '2022', students: 3800 },
  { year: '2023', students: 4100 },
  { year: '2024', students: 4150 },
  { year: '2025', students: 4280 },
];

export default function DashboardPage() {
  const router = useRouter();
  const { userRole } = useAuth();
  const { openQuickAction } = useLayoutState();
  const [aiQuery, setAiQuery] = useState('');

  const handleAISearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && aiQuery.trim()) {
      router.push(`/ai-workspace?q=${encodeURIComponent(aiQuery)}`);
    }
  };

  const roleDisplay = userRole === 'PRINCIPAL' ? 'Principal & Director' 
    : userRole === 'HOD' ? 'Head of Department' 
    : 'Faculty Member';
    
  const profileName = userRole === 'PRINCIPAL' ? 'Dr. Rahul Sharma' 
    : userRole === 'HOD' ? 'Dr. Arvind Kumar' 
    : 'Prof. Aditi Verma';

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      
      {/* 1. PAGE HEADER */}
      <div className="flex flex-col gap-2 pb-2">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
          Welcome back, {profileName}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded text-xs font-bold">{roleDisplay}</span> 
          • NAAC Grade A++ Track
        </p>
      </div>

      {/* 2. QUICK ACTIONS HUB */}
      <div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { id: 'event', label: 'Add Event', icon: Calendar },
            { id: 'document', label: 'Upload Doc', icon: UploadCloud },
            { id: 'research', label: 'Add Paper', icon: BookOpen },
            { id: 'achievement', label: 'Add Achievement', icon: Award },
            { id: 'placement', label: 'Placement', icon: Users },
            { id: 'report', label: 'Generate Report', icon: FileText }
          ].map((action, idx) => {
            const Icon = action.icon;
            return (
              <button
                key={idx}
                onClick={() => openQuickAction(action.id)}
                className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-lg transition-all group cursor-pointer shadow-md relative z-10"
              >
                <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 transition-colors">
                  <Icon className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 text-center leading-tight group-hover:text-blue-700 dark:group-hover:text-blue-400">
                  {action.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. FULL-WIDTH AI QUERY BAR */}
      <div className="relative group w-full transition-all duration-300 mb-4 z-10">
        {/* Subtle underglow (pastel in light, monochrome in dark) */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-300 via-indigo-300 to-purple-300 dark:from-slate-700/40 dark:via-slate-600/40 dark:to-slate-700/40 rounded-3xl blur-md opacity-40 group-hover:opacity-60 transition-opacity duration-500" />
        
        <div className="relative flex items-center bg-gradient-to-r from-blue-100/90 via-indigo-100/90 to-purple-100/90 dark:from-slate-900/95 dark:via-slate-800/95 dark:to-slate-900/95 backdrop-blur-xl rounded-3xl shadow-md hover:shadow-xl transition-all overflow-hidden p-2 min-h-[64px] border border-indigo-300/70 dark:border-slate-600 focus-within:border-indigo-400 dark:focus-within:border-slate-400 focus-within:ring-4 focus-within:ring-indigo-500/20 dark:focus-within:ring-slate-500/20">
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-slate-300 ml-4 mr-3" />
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            onKeyDown={handleAISearch}
            placeholder="Ask anything about your institution, documents, research, students or NAAC records..."
            className="flex-1 bg-transparent text-slate-900 dark:text-slate-100 py-3 text-base outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400 font-medium"
          />
          <div className="flex items-center gap-3 pr-4">
            <kbd className="hidden sm:inline-flex items-center gap-1 bg-white/70 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 px-2 py-1 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-300 shadow-sm">
              Ctrl K
            </kbd>
            <Search className="w-5 h-5 text-indigo-500 dark:text-slate-400" />
          </div>
        </div>
      </div>

      {/* 4. CORE KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-4">
        <div className="flex flex-col bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <Award className="w-4 h-4 text-emerald-500" /> NAAC Readiness
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">91.8%</div>
          <div className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +2.4% vs last month
          </div>
        </div>

        <div className="flex flex-col bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <Users className="w-4 h-4 text-blue-500" /> Active Faculty
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">246</div>
          <div className="mt-2 text-xs font-medium text-slate-500 flex items-center gap-1">
            100% PhD ratio achieved in CSE
          </div>
        </div>

        <div className="flex flex-col bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <BookOpen className="w-4 h-4 text-amber-500" /> Publications
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">784</div>
          <div className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +18% YoY Scopus Indexed
          </div>
        </div>

        <div className="flex flex-col bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <Users className="w-4 h-4 text-indigo-500" /> Student Enrollment
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">4,280</div>
          <div className="mt-2 text-xs font-medium text-slate-500 flex items-center gap-1">
            Across 12 UG/PG Programs
          </div>
        </div>
      </div>

      {/* 5. CHARTS ROW */}
      <DashboardCharts />

      {/* 6. TASKS & EVENTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Pending Approvals */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col">
          <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" /> Pending Tasks
          </h3>
          <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
            <div className="py-3 flex justify-between items-start">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Review DST Research Grant</p>
                <p className="text-xs text-slate-500 mt-1">Computer Science & Engg • Submitted 2 hrs ago</p>
              </div>
              <button className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-md text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer">
                Action
              </button>
            </div>
            <div className="py-3 flex justify-between items-start">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Approve IEEE Hackathon Proofs</p>
                <p className="text-xs text-slate-500 mt-1">AI & Data Science • Submitted yesterday</p>
              </div>
              <button className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-md text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer">
                Action
              </button>
            </div>
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" /> Recent Activity
            </h3>
            <Link href="/events" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View All</Link>
          </div>
          <div className="relative pl-4 space-y-6 before:absolute before:inset-y-0 before:left-[7px] before:w-px before:bg-slate-200 dark:before:bg-slate-800">
            
            <div className="relative">
              <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group cursor-pointer hover:text-blue-600">Uploaded: NAAC SSR Final Review <span className="opacity-0 group-hover:opacity-100 text-xs ml-2 text-blue-500">Open &rarr;</span></p>
              <p className="text-xs text-slate-500 mt-1">IQAC Coordinator • Just now</p>
            </div>

            <div className="relative">
              <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-900" />
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group cursor-pointer hover:text-blue-600">Generated: AQAR 2024-25 Report <span className="opacity-0 group-hover:opacity-100 text-xs ml-2 text-blue-500">View &rarr;</span></p>
              <p className="text-xs text-slate-500 mt-1">Principal • 3 hours ago</p>
            </div>

            <div className="relative">
              <span className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-white dark:ring-slate-900" />
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group cursor-pointer hover:text-blue-600">Searched: "Top placements in CSE 2024" <span className="opacity-0 group-hover:opacity-100 text-xs ml-2 text-blue-500">Run Again &rarr;</span></p>
              <p className="text-xs text-slate-500 mt-1">Yesterday</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
