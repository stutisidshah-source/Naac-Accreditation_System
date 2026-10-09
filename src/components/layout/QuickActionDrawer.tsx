'use client';

import React, { useState } from 'react';
import { X, UploadCloud, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLayoutState } from '@/components/layout/LayoutContext';
import UploadEvidenceModal from '@/components/documents/UploadEvidenceModal';
import { ACADEMIC_YEARS, DEPARTMENTS, DEFAULT_CRITERIA } from '@/lib/documentOptions';

export default function QuickActionDrawer() {
  const { quickActionOpen, activeQuickAction, closeQuickAction } = useLayoutState();
  const router = useRouter();
  const [dept, setDept] = useState('CSE');
  const [year, setYear] = useState('2025-26');
  const [criterion, setCriterion] = useState('Criterion 3');
  const [evidenceOpen, setEvidenceOpen] = useState(false);

  const actions = [
    { id: 'event', label: 'Add Event / Workshop' },
    { id: 'document', label: 'Upload Evidence Document' },
    { id: 'research', label: 'Add Research Paper' },
    { id: 'achievement', label: 'Add Student Achievement' },
    { id: 'placement', label: 'Add Placement Record' },
    { id: 'report', label: 'Generate Ad-hoc Report' }
  ];

  const currentActionLabel = actions.find(a => a.id === activeQuickAction)?.label || 'Upload Details';

  const handleClose = () => {
    closeQuickAction();
  };

  // "Upload Evidence Document" opens the real upload dialog (same AI mapping + cross-checks as the
  // Document Repository) instead of the placeholder form below, then jumps to where the file was stored.
  if (activeQuickAction === 'document') {
    return (
      <UploadEvidenceModal
        variant="drawer"
        open={quickActionOpen}
        onClose={closeQuickAction}
        onStored={({ year, dept, criterion, subCriterion }) => {
          const params = new URLSearchParams({
            year,
            dept,
            criterion,
            subCriterion: subCriterion.split(' ')[0]
          });
          router.push('/documents?' + params.toString());
        }}
      />
    );
  }

  return (
    <>
      <UploadEvidenceModal
        open={evidenceOpen}
        onClose={() => setEvidenceOpen(false)}
        initial={{ year, dept, criterion }}
      />
      <div 
        className={`fixed inset-0 bg-slate-900/40 dark:bg-slate-950/70 backdrop-blur-sm z-50 transition-opacity duration-200 ${quickActionOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`} 
        onClick={handleClose} 
      />

      <aside className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${quickActionOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="font-bold text-slate-900 dark:text-slate-100">
            {currentActionLabel}
          </div>
          <button onClick={handleClose} className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-5">
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Department</label>
                <select value={dept} onChange={e => setDept(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  {DEPARTMENTS.map(d => <option key={d.code} value={d.code}>{d.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Academic Year</label>
                <select value={year} onChange={e => setYear(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  {ACADEMIC_YEARS.map(y => <option key={y}>{y}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Semester</label>
                <select className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  <option>Odd Semester</option>
                  <option>Even Semester</option>
                  <option>Annual</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Month</label>
                <select className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  <option>January</option>
                  <option>February</option>
                  <option>March</option>
                  <option>April</option>
                  <option>May</option>
                  <option>June</option>
                </select>
              </div>

              <div className="space-y-2 col-span-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</label>
                <select className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  <option>Co-curricular Activities</option>
                  <option>Research & Publications</option>
                  <option>Student Progression</option>
                </select>
              </div>

              <div className="space-y-2 col-span-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">NAAC Criterion Link</label>
                <select value={criterion} onChange={e => setCriterion(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  {DEFAULT_CRITERIA.map(c => <option key={c.id} value={c.id}>{c.id} - {c.name}</option>)}
                </select>
              </div>
              
              <div className="space-y-2 col-span-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Visibility</label>
                <select className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  <option>Internal (Department Only)</option>
                  <option>Public (NAAC Portal)</option>
                  <option>Private (Admin Only)</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 block">Upload Evidence</label>
              <button
                type="button"
                onClick={() => setEvidenceOpen(true)}
                className="w-full p-10 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
              >
                <UploadCloud className="w-8 h-8 text-slate-400 dark:text-slate-500 mb-4 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors" />
                <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">Upload evidence file</p>
                <p className="text-xs text-slate-500 mt-1">Opens the repository upload with AI NAAC mapping for {dept} · {year} · {criterion}</p>
              </button>
            </div>

            <button onClick={handleClose} className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-bold text-sm hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-sm mt-4">
              Submit & Auto-Organize
            </button>
            
            <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5 mt-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Metadata will auto-link this file to NAAC
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
