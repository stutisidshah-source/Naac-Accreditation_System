'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Presentation,
  Calendar,
  ShieldCheck,
  Award,
  Trophy,
  Filter,
  RotateCcw,
  FileText,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  CheckCircle2,
  Building2,
  CalendarDays,
  Search
} from 'lucide-react';
import {
  ACTIVITY_RECORDS,
  CATEGORY_DEFINITIONS,
  MONTHS_LIST,
  YEARS_LIST,
  DEPARTMENTS_LIST,
  ActivityCategory,
  ActivityRecord
} from '@/lib/activityTrackerData';

const CATEGORY_ICONS: Record<ActivityCategory, React.ElementType> = {
  journals_books: BookOpen,
  conferences: Presentation,
  organized_events: Calendar,
  ipr: ShieldCheck,
  faculty_achievements: Award,
  student_achievements: Trophy,
};

const CATEGORY_COLORS: Record<ActivityCategory, {
  bg: string;
  border: string;
  badge: string;
  iconBg: string;
  iconColor: string;
}> = {
  journals_books: {
    bg: 'bg-blue-50/50 dark:bg-blue-950/20',
    border: 'border-blue-200 dark:border-blue-900/50',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200',
    iconBg: 'bg-blue-100 dark:bg-blue-900/50',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  conferences: {
    bg: 'bg-indigo-50/50 dark:bg-indigo-950/20',
    border: 'border-indigo-200 dark:border-indigo-900/50',
    badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200',
    iconBg: 'bg-indigo-100 dark:bg-indigo-900/50',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  organized_events: {
    bg: 'bg-amber-50/50 dark:bg-amber-950/20',
    border: 'border-amber-200 dark:border-amber-900/50',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200',
    iconBg: 'bg-amber-100 dark:bg-amber-900/50',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  ipr: {
    bg: 'bg-purple-50/50 dark:bg-purple-950/20',
    border: 'border-purple-200 dark:border-purple-900/50',
    badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-200',
    iconBg: 'bg-purple-100 dark:bg-purple-900/50',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
  faculty_achievements: {
    bg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
    border: 'border-emerald-200 dark:border-emerald-900/50',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/50',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  student_achievements: {
    bg: 'bg-rose-50/50 dark:bg-rose-950/20',
    border: 'border-rose-200 dark:border-rose-900/50',
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200',
    iconBg: 'bg-rose-100 dark:bg-rose-900/50',
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
};

export default function ActivityTrackerDashboard() {
  // Filter States
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [textSearch, setTextSearch] = useState<string>('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('ALL');

  // Filter Logic
  const filteredRecords = useMemo(() => {
    return ACTIVITY_RECORDS.filter(rec => {
      if (selectedYear !== 'ALL' && rec.academicYear !== selectedYear) return false;
      if (selectedDept !== 'ALL' && rec.department !== selectedDept && rec.department !== 'ALL') return false;
      if (selectedMonth !== 'ALL' && rec.month !== selectedMonth) return false;
      if (activeCategoryFilter !== 'ALL' && rec.category !== activeCategoryFilter) return false;
      if (textSearch.trim()) {
        const q = textSearch.toLowerCase();
        const matchTitle = rec.title.toLowerCase().includes(q);
        const matchPerson = rec.personOrEntity.toLowerCase().includes(q);
        const matchMeta = rec.metaDetails.toLowerCase().includes(q);
        const matchProof = rec.proofDoc.name.toLowerCase().includes(q);
        if (!matchTitle && !matchPerson && !matchMeta && !matchProof) return false;
      }
      return true;
    });
  }, [selectedYear, selectedDept, selectedMonth, activeCategoryFilter, textSearch]);

  // Group records by category
  const groupedByCategory = useMemo(() => {
    const map: Record<ActivityCategory, ActivityRecord[]> = {
      journals_books: [],
      conferences: [],
      organized_events: [],
      ipr: [],
      faculty_achievements: [],
      student_achievements: [],
    };
    filteredRecords.forEach(rec => {
      if (map[rec.category]) {
        map[rec.category].push(rec);
      }
    });
    return map;
  }, [filteredRecords]);

  const hasActiveFilters = selectedYear !== 'ALL' || selectedDept !== 'ALL' || selectedMonth !== 'ALL' || activeCategoryFilter !== 'ALL' || textSearch.trim() !== '';

  const handleResetFilters = () => {
    setSelectedYear('ALL');
    setSelectedDept('ALL');
    setSelectedMonth('ALL');
    setTextSearch('');
    setActiveCategoryFilter('ALL');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full text-xs font-extrabold tracking-wider uppercase shadow-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Activity Tracker
            </span>
            <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700">
              NAAC QIF Aligned
            </span>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">• Direct Repository Evidence Linkage</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Institutional Activity Tracker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
            Month-wise, year-wise, and department-wise compliance dashboard tracking research publications, IPR, department FDPs, and faculty/student achievements with 1-click proof redirection.
          </p>
        </div>

        {/* SUMMARY COUNTER */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs text-right">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Matching Activities</div>
            <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
              {filteredRecords.length}
              <span className="text-xs font-semibold text-slate-500 ml-1.5">/ {ACTIVITY_RECORDS.length} Total</span>
            </div>
          </div>
        </div>
      </div>

      {/* FILTER BAR CONTAINER */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200">
            <Filter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Multi-Dimensional Filters</span>
          </div>
          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* 1. ACADEMIC YEAR FILTER */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
              Academic Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 transition-colors"
            >
              <option value="ALL">All Academic Years</option>
              {YEARS_LIST.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* 2. DEPARTMENT FILTER */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              Department
            </label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 transition-colors"
            >
              {DEPARTMENTS_LIST.map(d => (
                <option key={d.code} value={d.code}>{d.name} ({d.code})</option>
              ))}
            </select>
          </div>

          {/* 3. MONTH FILTER */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Month
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 transition-colors"
            >
              <option value="ALL">All Months (Jan - Dec)</option>
              {MONTHS_LIST.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* 4. KEYWORD SEARCH */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              Search Keywords
            </label>
            <div className="relative">
              <input
                type="text"
                value={textSearch}
                onChange={(e) => setTextSearch(e.target.value)}
                placeholder="Title, author, or proof name..."
                className="w-full pl-3 pr-8 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 transition-colors placeholder:text-slate-400"
              />
              {textSearch && (
                <button
                  onClick={() => setTextSearch('')}
                  className="absolute right-2.5 top-2.5 text-xs text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

        </div>

        {/* QUICK CATEGORY PILL FILTER */}
        <div className="pt-2 flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveCategoryFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeCategoryFilter === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All 6 Categories ({filteredRecords.length})
          </button>
          {CATEGORY_DEFINITIONS.map(cat => {
            const count = groupedByCategory[cat.key].length;
            const isSelected = activeCategoryFilter === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategoryFilter(isSelected ? 'ALL' : cat.key)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <span>{cat.shortTitle}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${isSelected ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

      </div>

      {/* 6 CATEGORY SECTIONS */}
      <div className="space-y-8">
        {CATEGORY_DEFINITIONS.filter(c => activeCategoryFilter === 'ALL' || activeCategoryFilter === c.key).map((cat) => {
          const records = groupedByCategory[cat.key];
          const Icon = CATEGORY_ICONS[cat.key];
          const style = CATEGORY_COLORS[cat.key];

          return (
            <div
              key={cat.key}
              className={`rounded-2xl border ${style.border} ${style.bg} p-6 shadow-xs transition-all`}
            >
              
              {/* CATEGORY TITLE BAR */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200/60 dark:border-slate-800">
                <div className="flex items-start sm:items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${style.iconBg} ${style.iconColor} shadow-xs`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                        {cat.title}
                      </h3>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${style.badge}`}>
                        NAAC {cat.naacMetric}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300">
                    {records.length} {records.length === 1 ? 'Record' : 'Records'}
                  </span>
                </div>
              </div>

              {/* RECORD ITEMS LIST */}
              {records.length > 0 ? (
                <div className="space-y-3">
                  {records.map((item) => {
                    // Link to the exact proof file (by name) in the repository bucket for this year / dept / metric
                    const proofQuery = (item.proofDoc.name || item.proofDoc.searchQuery).replace(/\.[^/.]+$/, '');
                    const proofMetric = (item.proofDoc.subCriterion || '').split(' ')[0];
                    const proofUrl = `/documents?dept=${encodeURIComponent(item.department)}&year=${encodeURIComponent(item.academicYear)}&criterion=${encodeURIComponent(item.proofDoc.criterion)}${proofMetric ? `&subCriterion=${encodeURIComponent(proofMetric)}` : ''}&query=${encodeURIComponent(proofQuery)}`;

                    return (
                      <div
                        key={item.id}
                        className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 hover:border-blue-400 dark:hover:border-blue-500 transition-all shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        {/* LEFT: TEXT CONTENT */}
                        <div className="space-y-1.5 flex-1 min-w-0">
                          
                          {/* Badges Line */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded font-extrabold text-[11px]">
                              {item.department}
                            </span>
                            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded font-semibold text-[11px]">
                              {item.academicYear}
                            </span>
                            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-[11px]">
                              {item.month} {item.date ? `(${item.date.split('-')[0]})` : ''}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">• {item.personOrEntity}</span>
                          </div>

                          {/* Record Title */}
                          <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-snug">
                            {item.title}
                          </h4>

                          {/* Meta Details */}
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                            {item.metaDetails}
                          </p>
                        </div>

                        {/* RIGHT: PROOF TAG REDIRECTION BUTTON */}
                        <div className="shrink-0 flex items-center">
                          <Link
                            href={proofUrl}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs hover:shadow-blue-500/20 transition-all hover:scale-[1.02] cursor-pointer group"
                            title={`Navigate to Document Repository & view proof for "${item.proofDoc.name}"`}
                          >
                            <FileText className="w-3.5 h-3.5 text-blue-200 group-hover:text-white" />
                            <span className="truncate max-w-[200px] sm:max-w-[220px]">
                              Proof: {item.proofDoc.name}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-blue-200 group-hover:text-white" />
                          </Link>
                        </div>

                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white/60 dark:bg-slate-900/40 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-6 text-center text-slate-400 text-xs font-medium">
                  No records match the current filter selection for this category.
                  <button
                    onClick={handleResetFilters}
                    className="ml-2 text-blue-600 hover:underline font-bold"
                  >
                    Clear Filters
                  </button>
                </div>
              )}

            </div>
          );
        })}
      </div>

    </div>
  );
}
