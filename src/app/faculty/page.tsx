'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FACULTY_DATA, Faculty } from '@/lib/mockData';
import { getFaculty } from '@/lib/api';
import { UserPlus, Download, ExternalLink, Search } from 'lucide-react';
import RightDrawer from '@/components/layout/RightDrawer';

export default function FacultyPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);
  const [facultyList, setFacultyList] = useState<Faculty[]>(FACULTY_DATA);

  useEffect(() => {
    getFaculty().then((data) => {
      if (data && data.length > 0) setFacultyList(data);
    }).catch(console.error);
  }, []);

  const inspectFaculty = (fac: Faculty) => {
    setSelectedFaculty(fac);
    setDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Faculty Directory & Workload Matrix</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete directory of 246 faculty members across 12 academic departments.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button className="px-3.5 py-1.5 border border-slate-200 bg-white text-xs font-semibold rounded hover:bg-slate-50 flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5 text-slate-600" /> Export List
          </button>
          <button onClick={() => alert('Add faculty form modal...')} className="px-3.5 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded hover:bg-blue-700 flex items-center gap-1.5">
            <UserPlus className="w-3.5 h-3.5" /> Add Faculty Member
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Faculty Name</th>
                <th className="py-2.5 px-3 font-semibold">Department</th>
                <th className="py-2.5 px-3 font-semibold">Designation</th>
                <th className="py-2.5 px-3 font-semibold">Cabin & Contact</th>
                <th className="py-2.5 px-3 font-semibold">Qualifications</th>
                <th className="py-2.5 px-3 font-semibold">Publications</th>
                <th className="py-2.5 px-3 font-semibold">H-Index</th>
                <th className="py-2.5 px-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {facultyList.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <img src={f.avatar} alt={f.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                      <div>
                        <Link href={`/faculty/${f.id}`} className="font-bold text-slate-900 hover:text-blue-600">
                          {f.name}
                        </Link>
                        <div className="text-[11px] text-slate-500">{f.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-semibold rounded border border-blue-200 text-[11px]">
                      {f.dept}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{f.designation}</td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-900">{f.cabin}</div>
                    <div className="text-[11px] text-slate-500">{f.phone}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{f.qualification}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{f.pubsCount} Papers</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold rounded text-[11px]">
                      h-index: {f.hIndex}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      onClick={() => inspectFaculty(f)}
                      className="px-2 py-1 border border-slate-200 rounded text-slate-700 hover:bg-slate-100 font-medium"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <RightDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title={`Faculty Profile — ${selectedFaculty?.name}`}>
        {selectedFaculty && (
          <div className="space-y-4 text-xs">
            <div className="text-center pb-4 border-b border-slate-200">
              <img src={selectedFaculty.avatar} className="w-20 h-20 rounded-full mx-auto mb-2 object-cover border-2 border-blue-600" />
              <h2 className="text-base font-bold text-slate-900">{selectedFaculty.name}</h2>
              <p className="text-slate-500">{selectedFaculty.designation} • Dept of {selectedFaculty.dept}</p>
            </div>
            <div className="space-y-2 pt-2">
              <div><strong>Email:</strong> {selectedFaculty.email}</div>
              <div><strong>Phone:</strong> {selectedFaculty.phone}</div>
              <div><strong>Cabin Office:</strong> {selectedFaculty.cabin}</div>
              <div><strong>Teaching Subjects:</strong> {selectedFaculty.subjects}</div>
              <div><strong>Extramural Grants:</strong> {selectedFaculty.grants}</div>
            </div>
          </div>
        )}
      </RightDrawer>
    </div>
  );
}
