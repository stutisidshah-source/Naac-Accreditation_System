import React from 'react';
import { SYLLABUS_COURSES } from '@/lib/mockData';
import { BookOpen, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function SyllabusPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Academics & Syllabus Progress Tracker</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time course progression, unit coverage, and class completion monitoring across all departments.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Course Code & Title</th>
                <th className="py-2.5 px-3 font-semibold">Department</th>
                <th className="py-2.5 px-3 font-semibold">Assigned Faculty</th>
                <th className="py-2.5 px-3 font-semibold">Completed Hours</th>
                <th className="py-2.5 px-3 font-semibold">Units Covered</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SYLLABUS_COURSES.map((c) => (
                <tr key={c.code} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-900">
                    <span className="text-blue-600 font-extrabold mr-1">{c.code}</span> {c.title}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-semibold rounded text-[11px]">
                      {c.dept}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{c.faculty}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    {c.hoursCompleted} / {c.totalHours} Hrs
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    {c.unitsCompleted} / {c.totalUnits} Units
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 font-semibold rounded text-[11px] ${
                        c.status.includes('Delayed')
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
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
