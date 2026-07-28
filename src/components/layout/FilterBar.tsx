'use client';

import React, { memo } from 'react';
import { Calendar, Building2, Layers, CheckCircle2, X, RefreshCw, Filter } from 'lucide-react';
import { DEPARTMENTS_DATA } from '@/lib/mockData';
import { useLayoutState } from '@/components/layout/LayoutContext';

const FilterBar = memo(function FilterBar() {
  const { isFilterOpen, toggleFilter } = useLayoutState();

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className={`fixed inset-0 bg-slate-900/40 dark:bg-slate-950/70 backdrop-blur-sm z-50 transition-opacity duration-200 ${isFilterOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`} 
        onClick={toggleFilter} 
      />

      {/* Right Drawer */}
      <aside className={`fixed inset-y-0 right-0 z-50 w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${isFilterOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
            <Filter className="w-4 h-4" /> Global Filters
          </div>
          <button onClick={toggleFilter} className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" /> Academic Year
            </label>
            <select className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 outline-none cursor-pointer hover:border-blue-500 transition-colors focus:ring-2 focus:ring-blue-500/20">
              <option value="2025-26">AY 2025-26 (Active)</option>
              <option value="2024-25">AY 2024-25</option>
              <option value="2023-24">AY 2023-24</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-slate-400" /> Department
            </label>
            <select className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 outline-none cursor-pointer hover:border-blue-500 transition-colors focus:ring-2 focus:ring-blue-500/20">
              <option value="ALL">All Departments ({DEPARTMENTS_DATA.length})</option>
              {DEPARTMENTS_DATA.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-slate-400" /> Semester
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <input type="radio" name="sem" defaultChecked className="text-blue-600" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">All</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <input type="radio" name="sem" className="text-blue-600" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Odd</span>
              </label>
              <label className="flex items-center gap-2 p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <input type="radio" name="sem" className="text-blue-600" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Even</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-4 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center justify-between gap-2">
            <button onClick={toggleFilter} className="flex-1 py-2 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
              Reset
            </button>
            <button onClick={toggleFilter} className="flex-1 py-2 px-4 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-700 transition-colors shadow-xs">
              Apply
            </button>
          </div>
          
          <div className="flex items-center justify-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium text-[10px]">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Database Synchronized • Live ERP Feed
          </div>
        </div>

      </aside>
    </>
  );
});

export default FilterBar;
