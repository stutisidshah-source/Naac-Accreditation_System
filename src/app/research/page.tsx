'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { PUBLICATIONS_DATA, FACULTY_DATA, DEPARTMENTS_DATA } from '@/lib/mockData';
import { BookOpen, Folder, Search, Plus } from 'lucide-react';
import { useToast } from '@/components/common/Toast';

export default function ResearchPage() {
  const { showToast } = useToast();
  const [browseMode, setBrowseMode] = useState<'Faculty' | 'Department' | 'Year' | 'Type' | 'Journal'>('Department');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPubs = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return PUBLICATIONS_DATA.filter((p) => {
      const matchesDept = selectedDept === 'ALL' || p.dept === selectedDept;
      const matchesYear = selectedYear === 'ALL' || p.year === selectedYear;
      const matchesSearch = !query ||
        p.title.toLowerCase().includes(query) ||
        p.authors.toLowerCase().includes(query);
      return matchesDept && matchesYear && matchesSearch;
    });
  }, [selectedDept, selectedYear, searchQuery]);

  const handleSubmitPaperClick = useCallback(() => {
    showToast('Research Submission Wizard', 'info', 'Paper intake form opened for AY 2025-26');
  }, [showToast]);

  return (
    <div className="space-y-5">
      {/* TOP HEADER */}
      <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Research & Publications Explorer</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Browse Scopus, SCI & Web of Science indexed journal papers, patents, and extramural research grants.
          </p>
        </div>
        <button
          onClick={handleSubmitPaperClick}
          className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Submit Research Paper
        </button>
      </div>

      {/* BROWSE BY TABS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px] pr-2">Browse By:</span>
          {(['Department', 'Faculty', 'Year', 'Type', 'Journal'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setBrowseMode(mode)}
              className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                browseMode === mode
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Browse by {mode}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search title, author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg text-xs w-48 outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* TWO-PANEL EXPLORER */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
        {/* LEFT TREE EXPLORER */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
          <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Folder className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Research Hierarchy ({browseMode})
          </h3>

          <div className="text-xs space-y-1">
            {browseMode === 'Department' && (
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedDept('ALL')}
                  className={`w-full text-left px-2.5 py-1.5 rounded font-bold cursor-pointer ${
                    selectedDept === 'ALL' ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  📁 All Departments (12)
                </button>
                {DEPARTMENTS_DATA.map((d) => (
                  <button
                    key={d.code}
                    onClick={() => setSelectedDept(d.code)}
                    className={`w-full text-left px-4 py-1 rounded text-xs font-semibold cursor-pointer ${
                      selectedDept === d.code ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    • {d.name} ({d.pubs} Papers)
                  </button>
                ))}
              </div>
            )}

            {browseMode === 'Faculty' && (
              <div className="space-y-1">
                {FACULTY_DATA.map((f) => (
                  <div key={f.id} className="p-2 border border-slate-100 dark:border-slate-800 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{f.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{f.dept} • {f.pubsCount} Publications</div>
                  </div>
                ))}
              </div>
            )}

            {browseMode === 'Year' && (
              <div className="space-y-1">
                {['2026', '2025', '2024', '2023', '2022'].map((yr) => (
                  <button
                    key={yr}
                    onClick={() => setSelectedYear(yr)}
                    className={`w-full text-left px-3 py-1.5 rounded font-bold cursor-pointer ${
                      selectedYear === yr ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    📅 Academic Year {yr}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT MAIN PAPERS TABLE */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs overflow-x-auto">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
            <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Publications Ledger ({filteredPubs.length} Papers)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Publication Title</th>
                  <th className="py-2.5 px-3 font-semibold">Authors</th>
                  <th className="py-2.5 px-3 font-semibold">Journal</th>
                  <th className="py-2.5 px-3 font-semibold">Indexing</th>
                  <th className="py-2.5 px-3 font-semibold">Citations</th>
                  <th className="py-2.5 px-3 font-semibold">Year</th>
                  <th className="py-2.5 px-3 font-semibold">Dept</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPubs.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-3 font-extrabold text-slate-900 dark:text-slate-100">{p.title}</td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">{p.authors}</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400">{p.journal}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-bold rounded text-[10px] border border-emerald-200 dark:border-slate-700">
                        {p.index}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">{p.citations}</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{p.year}</td>
                    <td className="py-3 px-3 font-bold text-blue-600 dark:text-blue-400">{p.dept}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
