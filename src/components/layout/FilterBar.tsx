'use client';

import React, { memo } from 'react';
import { Calendar, Building2, Layers, CheckCircle2 } from 'lucide-react';
import { DEPARTMENTS_DATA } from '@/lib/mockData';

const FilterBar = memo(function FilterBar() {
  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-2 flex flex-wrap items-center justify-between gap-3 text-xs sticky top-[60px] z-30 transition-colors">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Academic Year:
          </span>
          <select className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 font-semibold text-slate-800 dark:text-slate-200 outline-none cursor-pointer hover:border-blue-500">
            <option value="2025-26">AY 2025-26 (Active)</option>
            <option value="2024-25">AY 2024-25</option>
            <option value="2023-24">AY 2023-24</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" /> Department:
          </span>
          <select className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 font-semibold text-slate-800 dark:text-slate-200 outline-none cursor-pointer hover:border-blue-500">
            <option value="ALL">All Departments ({DEPARTMENTS_DATA.length})</option>
            {DEPARTMENTS_DATA.map((d) => (
              <option key={d.code} value={d.code}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> Semester:
          </span>
          <select className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 font-semibold text-slate-800 dark:text-slate-200 outline-none cursor-pointer hover:border-blue-500">
            <option value="ALL">All Semesters</option>
            <option value="ODD">Odd Semesters (1, 3, 5, 7)</option>
            <option value="EVEN">Even Semesters (2, 4, 6, 8)</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
        <CheckCircle2 className="w-3.5 h-3.5" /> Database Synchronized • Live ERP Feed
      </div>
    </div>
  );
});

export default FilterBar;
