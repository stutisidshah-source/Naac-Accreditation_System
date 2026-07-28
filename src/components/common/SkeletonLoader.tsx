'use client';

import React from 'react';

export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs animate-pulse space-y-3">
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
      <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="w-full space-y-2 animate-pulse">
      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-10 bg-slate-100 dark:bg-slate-900 rounded" />
      ))}
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="h-64 bg-slate-100 dark:bg-slate-800/60 rounded-xl animate-pulse flex items-center justify-center text-xs text-slate-400 font-bold">
      Loading Analytics Data...
    </div>
  );
}
