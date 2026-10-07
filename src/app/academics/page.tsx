'use client';

import React, { useState, useEffect } from 'react';
import { SYLLABUS_COURSES } from '@/lib/mockData';
import { getAcademics } from '@/lib/api';

export default function SyllabusPage() {
  const [courses, setCourses] = useState(SYLLABUS_COURSES);

  useEffect(() => {
    getAcademics().then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        setCourses(data);
      }
    }).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Academics & Syllabus Progress Tracker</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time course progression, unit coverage, and class completion monitoring across all departments.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Course Code & Title</th>
                <th className="py-2.5 px-3 font-semibold">Department</th>
                <th className="py-2.5 px-3 font-semibold">Assigned Faculty</th>
                <th className="py-2.5 px-3 font-semibold">Completed Hours</th>
                <th className="py-2.5 px-3 font-semibold">Units Covered</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {courses.map((c) => (
                <tr key={c.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                    <span className="text-blue-600 dark:text-blue-400 font-extrabold mr-1">{c.code}</span> {c.title}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-400 font-semibold rounded text-[11px] border border-blue-200 dark:border-slate-700">
                      {c.dept}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">{c.faculty}</td>
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                    {c.hoursCompleted} / {c.totalHours} Hrs
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                    {c.unitsCompleted} / {c.totalUnits} Units
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 font-semibold rounded text-[11px] ${
                        c.status.includes('Delayed')
                          ? 'bg-amber-50 dark:bg-slate-800 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-slate-700'
                          : 'bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-slate-700'
                      }`}
                    >
                      {c.status}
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
