'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { PUBLICATIONS_DATA, FACULTY_DATA, DEPARTMENTS_DATA, Publication } from '@/lib/mockData';
import { getResearch, createPublication } from '@/lib/api';
import { BookOpen, Folder, Search, Plus, CheckCircle2, ChevronDown, ChevronRight, User, FileText, Globe } from 'lucide-react';
import { useToast } from '@/components/common/Toast';

export default function ResearchPage() {
  const { showToast } = useToast();
  const [browseMode, setBrowseMode] = useState<'Department' | 'Faculty' | 'Year' | 'Type' | 'Journal'>('Department');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);
  const [pubsList, setPubsList] = useState<Publication[]>(PUBLICATIONS_DATA);

  useEffect(() => {
    getResearch().then((res: any) => {
      const data = res?.data || (Array.isArray(res) ? res : null);
      if (data && data.length > 0) {
        setPubsList(data);
      }
    }).catch(console.error);
  }, []);

  const filteredPubs = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return pubsList.filter((p) => {
      let matchesFilter = true;
      if (selectedFilter !== 'ALL') {
        if (browseMode === 'Department') matchesFilter = p.dept === selectedFilter;
        if (browseMode === 'Year') matchesFilter = p.year === selectedFilter;
        if (browseMode === 'Type') matchesFilter = p.type === selectedFilter;
      }
      const matchesSearch = !query ||
        p.title.toLowerCase().includes(query) ||
        p.authors.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [selectedFilter, browseMode, searchQuery]);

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
          {(['Department', 'Faculty', 'Year', 'Type'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => { setBrowseMode(mode); setSelectedFilter('ALL'); }}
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
            <Folder className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Hierarchy ({browseMode})
          </h3>

          <div className="text-xs space-y-1">
            <button
              onClick={() => setSelectedFilter('ALL')}
              className={`w-full text-left px-2.5 py-1.5 rounded font-bold cursor-pointer ${
                selectedFilter === 'ALL' ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              📁 All Publications
            </button>
            
            {browseMode === 'Department' && DEPARTMENTS_DATA.map((d) => (
              <button
                key={d.code}
                onClick={() => setSelectedFilter(d.code)}
                className={`w-full text-left px-4 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                  selectedFilter === d.code ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                • {d.name}
              </button>
            ))}

            {browseMode === 'Faculty' && FACULTY_DATA.map((f) => (
              <div key={f.id} className="p-2 border border-slate-100 dark:border-slate-800 rounded hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                <div className="font-bold text-slate-900 dark:text-slate-100">{f.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{f.dept} • {f.pubsCount} Publications</div>
              </div>
            ))}

            {browseMode === 'Year' && ['2026', '2025', '2024', '2023', '2022'].map((yr) => (
              <button
                key={yr}
                onClick={() => setSelectedFilter(yr)}
                className={`w-full text-left px-4 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                  selectedFilter === yr ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                📅 Academic Year {yr}
              </button>
            ))}
            
            {browseMode === 'Type' && ['Journal', 'Conference', 'Book Chapter', 'Patent'].map((t) => (
              <button
                key={t}
                onClick={() => setSelectedFilter(t)}
                className={`w-full text-left px-4 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                  selectedFilter === t ? 'bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                • {t}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT MAIN DOSSIER */}
        <div className="lg:col-span-3 space-y-3">
          {filteredPubs.map(pub => {
            const isExpanded = expandedRecord === pub.id;
            return (
              <div key={pub.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden transition-all">
                {/* RECORD HEADER */}
                <div 
                  onClick={() => setExpandedRecord(isExpanded ? null : pub.id)}
                  className="p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-start justify-between"
                >
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-slate-800 flex shrink-0 items-center justify-center">
                      <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 leading-tight">{pub.title}</h4>
                      <p className="text-xs text-slate-500 font-medium mt-1">{pub.authors}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 pl-4">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded border border-emerald-200 dark:border-slate-700">
                      {pub.index}
                    </span>
                    {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                  </div>
                </div>

                {/* RECORD DETAILS (EXPANDED) */}
                {isExpanded && (
                  <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 text-xs">
                      <div>
                        <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">Journal / Conference</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{pub.journal}</span>
                      </div>
                      <div>
                        <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">Year / Dept</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{pub.year} • {pub.dept}</span>
                      </div>
                      <div>
                        <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">Citations</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{pub.citations} Citations</span>
                      </div>
                      <div>
                        <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">Verification</span>
                        <span className="flex items-center gap-1 font-semibold text-emerald-600"><CheckCircle2 className="w-3 h-3" /> NAAC Verified</span>
                      </div>
                    </div>

                    {/* EVIDENCE DOCUMENTS */}
                    <div className="pt-2">
                      <span className="block text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-2">Attached Evidence Documents</span>
                      <div className="flex flex-wrap gap-2">
                        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg hover:border-blue-400 cursor-pointer shadow-sm">
                          <FileText className="w-4 h-4 text-blue-500" />
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full_Published_Paper.pdf</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg hover:border-blue-400 cursor-pointer shadow-sm">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Plagiarism_Report.pdf</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg hover:border-blue-400 cursor-pointer shadow-sm">
                          <Globe className="w-4 h-4 text-indigo-500" />
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">DOI / Scopus Link</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
