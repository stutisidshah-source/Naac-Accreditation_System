import React from 'react';
import { Trophy, Award, GraduationCap, CheckCircle2 } from 'lucide-react';

export default function StudentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Student Achievements & Placement Records</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            National hackathons, competitive exam ranks, sports awards, and campus placements.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 block">Highest Placement Package</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">₹44.5 LPA</div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">Microsoft IDC Hyderabad</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 block">Average Placement Package</span>
          <div className="text-2xl font-extrabold text-blue-600 mt-1">₹9.8 LPA</div>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 block">88.4% Placement Rate</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 block">National Hackathon Winners</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">28 Teams</div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">SIH & IEEE Competitions</span>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 block">GATE / GRE Qualified</span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">142 Students</div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">Higher Education Progression</span>
        </div>
      </div>
    </div>
  );
}
