'use client';

import React, { useState, useEffect } from 'react';
import { DEPARTMENTS_DATA, Department } from '@/lib/mockData';
import { getDepartments } from '@/lib/api';
import { Sliders, Building2, ShieldCheck, UserCheck } from 'lucide-react';

export default function AdminPage() {
  const [departments, setDepartments] = useState<Department[]>(DEPARTMENTS_DATA);

  useEffect(() => {
    getDepartments().then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        setDepartments(data);
      }
    }).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Administration & Department Management</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            System configuration, role permissions matrix, user management, and audit logs across all 12 departments.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-3">Master Department Directory</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Code</th>
                <th className="py-2.5 px-3 font-semibold">Department Name</th>
                <th className="py-2.5 px-3 font-semibold">Head of Department</th>
                <th className="py-2.5 px-3 font-semibold">Faculty</th>
                <th className="py-2.5 px-3 font-semibold">Students</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {departments.map((d) => (
                <tr key={d.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-blue-600 dark:text-blue-400">{d.code}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">{d.name}</td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{d.hod}</td>
                  <td className="py-2.5 px-3 font-medium">{d.facultyCount}</td>
                  <td className="py-2.5 px-3 font-medium">{d.studentCount || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
