'use client';

import React from 'react';
import { NAAC_CRITERIA } from '@/lib/mockData';
import { CheckCircle2 } from 'lucide-react';

export default function NaacPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">NAAC Accreditation Criteria 1–7</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Institutional quality metrics, key indicators, and evidence verification status.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Criterion ID</th>
                <th className="py-2.5 px-3 font-semibold">Criterion Title</th>
                <th className="py-2.5 px-3 font-semibold">Weightage</th>
                <th className="py-2.5 px-3 font-semibold">Uploaded Files</th>
                <th className="py-2.5 px-3 font-semibold">Readiness Score</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {NAAC_CRITERIA.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-blue-600 dark:text-blue-400">{c.id}</td>
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">{c.title}</td>
                  <td className="py-3 px-3 text-slate-700 dark:text-slate-300">{c.weightage} Marks</td>
                  <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100">{c.proofFiles} Documents</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full" style={{ width: `${c.score}%` }} />
                      </div>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">{c.score}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 font-semibold rounded text-[11px] inline-flex items-center gap-1 border border-emerald-200 dark:border-slate-700">
                      <CheckCircle2 className="w-3 h-3" /> {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
