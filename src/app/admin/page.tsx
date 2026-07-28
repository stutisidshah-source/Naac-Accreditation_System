import React from 'react';
import { DEPARTMENTS_DATA } from '@/lib/mockData';
import { Sliders, Building2, ShieldCheck, UserCheck } from 'lucide-react';

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Administration & Department Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            System configuration, role permissions matrix, user management, and audit logs across all 12 departments.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="font-bold text-sm text-slate-900 mb-3">Master Department Directory</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Code</th>
                <th className="py-2.5 px-3 font-semibold">Department Name</th>
                <th className="py-2.5 px-3 font-semibold">Head of Department</th>
                <th className="py-2.5 px-3 font-semibold">Faculty</th>
                <th className="py-2.5 px-3 font-semibold">Students</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DEPARTMENTS_DATA.map((d) => (
                <tr key={d.code} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-blue-600">{d.code}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{d.name}</td>
                  <td className="py-2.5 px-3 text-slate-700">{d.hod}</td>
                  <td className="py-2.5 px-3">{d.facultyCount}</td>
                  <td className="py-2.5 px-3">{d.studentCount || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
