'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Sparkles, TrendingUp, AlertCircle, FileText, Users, Award, BookOpen, 
  Clock, Plus, UploadCloud, Search, CheckCircle2, ChevronRight, LogOut, Calendar
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '@/components/auth/AuthContext';
import { useLayoutState } from '@/components/layout/LayoutContext';
import { PUBLICATION_TRENDS } from '@/lib/mockData';

const ENROLLMENT_TRENDS = [
  { year: '2022', students: 3800 },
  { year: '2023', students: 4100 },
  { year: '2024', students: 4150 },
  { year: '2025', students: 4280 },
];

const DEPT_COMPARISON = [
  { name: 'CSE', score: 94 },
  { name: 'ECE', score: 88 },
  { name: 'MECH', score: 82 },
  { name: 'CIVIL', score: 79 },
  { name: 'EE', score: 85 },
];

export default function DashboardPage() {
  const router = useRouter();
  const { userRole, logout } = useAuth();
  const { toggleQuickAction } = useLayoutState();
  const [aiQuery, setAiQuery] = useState('');

  const handleAISearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && aiQuery.trim()) {
      router.push(`/ai-workspace?q=${encodeURIComponent(aiQuery)}`);
    }
  };

  const roleDisplay = userRole === 'PRINCIPAL' ? 'Principal & Director' 
    : userRole === 'HOD' ? 'Head of Department' 
    : 'Faculty Member';

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      
      {/* HEADER & GLOBAL AI SEARCH */}
      <div className="flex flex-col gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
              Welcome back, Dr. Rahul Sharma
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
              <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded text-xs font-bold">{roleDisplay}</span> 
              • NAAC Grade A++ Track
            </p>
          </div>
          <button onClick={logout} className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors flex items-center gap-1">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>

        {/* Global AI Search Bar */}
        <div className="relative group w-full max-w-3xl">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Sparkles className="h-5 w-5 text-blue-500" />
          </div>
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            onKeyDown={handleAISearch}
            className="block w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 shadow-sm transition-all"
            placeholder="Ask AI: e.g. 'Show all Smart India Hackathon winners from 2024...'"
          />
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <kbd className="hidden sm:inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded text-[10px] font-bold text-slate-500 dark:text-slate-400">
              ENTER &crarr;
            </kbd>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS HUB */}
      <div>
        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2 uppercase tracking-wider">
          <Plus className="w-4 h-4 text-blue-600" /> Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Add Event', icon: Calendar },
            { label: 'Upload Doc', icon: UploadCloud },
            { label: 'Add Paper', icon: BookOpen },
            { label: 'Add Achievement', icon: Award },
            { label: 'Placement', icon: Users },
            { label: 'Generate Report', icon: FileText }
          ].map((action, idx) => {
            const Icon = action.icon;
            return (
              <button
                key={idx}
                onClick={toggleQuickAction}
                className="flex flex-col items-center justify-center p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-blue-500 hover:shadow-md transition-all group cursor-pointer"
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

      {/* CORE KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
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

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-slate-400" /> Research Trends
            </h3>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">2022–2026</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PUBLICATION_TRENDS}>
                <defs>
                  <linearGradient id="colorScopus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', color: '#0f172a' }} />
                <Area type="monotone" dataKey="scopus" stroke="#2563eb" fillOpacity={1} fill="url(#colorScopus)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Award className="w-4 h-4 text-slate-400" /> Dept Readiness
            </h3>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">Criteria 1-7 Avg</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEPT_COMPARISON} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', color: '#0f172a' }} />
                <Bar dataKey="score" fill="#0f172a" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* TASKS & EVENTS ROW */}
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
