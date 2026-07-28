'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  FileText,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { PUBLICATION_TRENDS } from '@/lib/mockData';
import RightDrawer from '@/components/layout/RightDrawer';
import { useToast } from '@/components/common/Toast';

export default function DashboardPage() {
  const { showToast } = useToast();
  // Simulating Role State (Principal / HOD / Faculty)
  const [role, setRole] = useState<'PRINCIPAL' | 'HOD' | 'FACULTY'>('PRINCIPAL');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState('');
  const [drawerContent, setDrawerContent] = useState<React.ReactNode>(null);

  const handleRoleChange = useCallback((newRole: 'PRINCIPAL' | 'HOD' | 'FACULTY') => {
    setRole(newRole);
    showToast(
      `Switched to ${newRole === 'PRINCIPAL' ? 'Principal View' : newRole === 'HOD' ? 'HOD View' : 'Faculty View'}`,
      'info',
      'The workspace view and data context have been customized.'
    );
  }, [showToast]);

  const openInspection = useCallback((title: string, content: React.ReactNode) => {
    setDrawerTitle(title);
    setDrawerContent(content);
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  return (
    <div className="space-y-6">
      {/* ROLE SWITCHER WIDGET FOR TESTING WORKFLOWS */}
      <div className="bg-slate-900 dark:bg-slate-900 border border-slate-800 text-white p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs shadow-md">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="font-bold">Workflow Role Simulator:</span>
          <span className="text-slate-400 hidden sm:inline">Select role to experience customized UI</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-lg border border-slate-700">
          <button
            onClick={() => handleRoleChange('PRINCIPAL')}
            className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
              role === 'PRINCIPAL' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            Principal (Institutional)
          </button>
          <button
            onClick={() => handleRoleChange('HOD')}
            className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
              role === 'HOD' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            HOD (Departmental)
          </button>
          <button
            onClick={() => handleRoleChange('FACULTY')}
            className={`px-3 py-1 rounded-md font-bold transition-all cursor-pointer ${
              role === 'FACULTY' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            Faculty (Personal)
          </button>
        </div>
      </div>

      {/* ------------------- 1. FACULTY ROLE VIEW ------------------- */}
      {role === 'FACULTY' && (
        <div className="space-y-6">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">My Workspace — Dr. Rajesh Sharma</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Associate Professor • Dept of Computer Science & Engg</p>
            </div>
            <Link href="/ai-workspace" prefetch={true} className="px-3.5 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Query Assistant
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">My Teaching Courses</span>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">2 Subjects</div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">Advanced AI & Cloud</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">My Scopus Publications</span>
              <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">28 Papers</div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1 block">h-index: 12</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">My Active Events</span>
              <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">3 FDPs / Workshops</div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1 block">Coordinator Role</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">My Uploaded Documents</span>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">42 Categorized Files</div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1 block">NAAC Criterion 3 Tagged</span>
            </div>
          </div>
        </div>
      )}

      {/* ------------------- 2. HOD ROLE VIEW ------------------- */}
      {role === 'HOD' && (
        <div className="space-y-6">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">Department Dashboard — Computer Science & Engg</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Head of Department: Dr. Arvind Kumar • 42 Faculty Members</p>
            </div>
            <Link href="/reports" prefetch={true} className="px-3.5 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Department Audit Report
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Department Faculty</span>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">42 Professors</div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">100% Ph.D. Qualified</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Dept Publications</span>
              <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">142 Scopus Papers</div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">Highest in College</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Extramural Funding</span>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">₹48.5 Lakhs</div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1 block">DST & SERB Grants</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Dept NAAC Readiness</span>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">94.0% Ready</div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1 block">Rank 1 in Institution</span>
            </div>
          </div>
        </div>
      )}

      {/* ------------------- 3. PRINCIPAL ROLE VIEW ------------------- */}
      {role === 'PRINCIPAL' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Institution Executive Overview</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                NAAC Accreditation Portal • Grade A++ (3.75 CGPA)
              </p>
            </div>
            <Link href="/reports" prefetch={true} className="px-3.5 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Institutional SSR Report
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Total Active Faculty</span>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">246</div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">+12 Ph.D. Faculty Added</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Enrolled Students</span>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">4,280</div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">12 Programs</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Scopus Publications</span>
              <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">784</div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">+18% YoY Growth</span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">NAAC Readiness</span>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">91.8%</div>
              <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold mt-1 block">Target Grade: A++</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Research Publications Growth Trend (2022–2026)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={PUBLICATION_TRENDS}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="scopus" name="Scopus Indexed" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="sci" name="SCI / SCI-E" stroke="#059669" strokeWidth={2} strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" /> Executive Action Queue
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  <div className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">DST Research Grant Sanction Proof</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Dept of Computer Science & Engg</div>
                    </div>
                    <button onClick={() => openInspection('Review Submission', <div className="text-xs text-slate-700 dark:text-slate-300">DST Grant Proof verification details for AY 2025-26...</div>)} className="px-2 py-1 bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-semibold rounded text-[11px] hover:bg-blue-100 cursor-pointer">Inspect</button>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">IEEE Smart City Hackathon Certs</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Dept of AI & Data Science</div>
                    </div>
                    <button onClick={() => openInspection('Review Submission', <div className="text-xs text-slate-700 dark:text-slate-300">Hackathon certificate verification details for AY 2025-26...</div>)} className="px-2 py-1 bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-semibold rounded text-[11px] hover:bg-blue-100 cursor-pointer">Inspect</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <RightDrawer isOpen={drawerOpen} onClose={closeDrawer} title={drawerTitle}>
        {drawerContent}
      </RightDrawer>
    </div>
  );
}
