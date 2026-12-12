import React from 'react';
import { FACULTY_DATA } from '@/lib/mockData';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Award, GraduationCap, Building2 } from 'lucide-react';

export default async function FacultyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const fac = FACULTY_DATA.find((x) => x.id === id) || FACULTY_DATA[0];

  return (
    <div className="space-y-6">
      <Link href="/faculty" className="inline-flex items-center gap-1 text-xs text-blue-600 font-semibold hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Faculty Directory
      </Link>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex items-start gap-6">
        <img src={fac.avatar} alt={fac.name} className="w-24 h-24 rounded-full object-cover border-4 border-blue-600 shadow-md" />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{fac.name}</h1>
              <p className="text-xs text-slate-500 font-medium">{fac.designation} • Department of {fac.dept}</p>
            </div>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-semibold rounded-full border border-emerald-200 text-xs">
              {fac.status} Member
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Cabin Office</span>
              <strong className="text-slate-900">{fac.cabin}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Experience</span>
              <strong className="text-slate-900">{fac.exp}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Publications</span>
              <strong className="text-blue-600">{fac.pubsCount} Scopus Papers</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Scopus H-Index</span>
              <strong className="text-emerald-600">h-index: {fac.hIndex}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">Academic Qualifications & Subjects</h3>
          <div><strong>Highest Degree:</strong> {fac.qualification}</div>
          <div><strong>Teaching Courses:</strong> {fac.subjects}</div>
          <div><strong>Extramural Grants:</strong> {fac.grants}</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-2">NAAC & Department Responsibilities</h3>
          <div>• Convenor, Department Research Committee (DRC)</div>
          <div>• In-Charge, NAAC Criterion 3 (Research & Extension)</div>
          <div>• BoS Board Member (Syllabus Revision AY 2025-26)</div>
        </div>
      </div>
    </div>
  );
}
