'use client';

import React, { useState } from 'react';
import { X, UploadCloud, FileText, CheckCircle2 } from 'lucide-react';
import { useLayoutState } from '@/components/layout/LayoutContext';

export default function QuickActionDrawer() {
  const { quickActionOpen, closeQuickAction } = useLayoutState();
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const actions = [
    { id: 'event', label: 'Add Event / Workshop' },
    { id: 'document', label: 'Upload Evidence Document' },
    { id: 'research', label: 'Add Research Paper' },
    { id: 'achievement', label: 'Add Student Achievement' },
    { id: 'placement', label: 'Add Placement Record' },
    { id: 'report', label: 'Generate Ad-hoc Report' }
  ];

  const handleActionSelect = (id: string) => {
    setSelectedAction(id);
    setStep(2);
  };

  const reset = () => {
    setStep(1);
    setSelectedAction(null);
  };

  const handleClose = () => {
    closeQuickAction();
    setTimeout(reset, 300); // reset after animation
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-slate-900/40 dark:bg-slate-950/70 backdrop-blur-sm z-50 transition-opacity duration-200 ${quickActionOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`} 
        onClick={handleClose} 
      />

      <aside className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${quickActionOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="font-bold text-slate-900 dark:text-slate-100">
            {step === 1 ? 'Quick Actions' : 'Upload Details'}
          </div>
          <button onClick={handleClose} className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Select an action to perform directly from your dashboard.</p>
              <div className="grid grid-cols-1 gap-2">
                {actions.map(act => (
                  <button
                    key={act.id}
                    onClick={() => handleActionSelect(act.id)}
                    className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-blue-500 hover:bg-white dark:hover:bg-slate-800 transition-all group"
                  >
                    <span className="font-semibold text-sm text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {act.label}
                    </span>
                    <span className="text-slate-400 group-hover:text-blue-600">&rarr;</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-5">
              <button onClick={() => setStep(1)} className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 mb-2">&larr; Back to Actions</button>
              
              <div className="p-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <UploadCloud className="w-10 h-10 text-blue-500 mb-3" />
                <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">Drag & Drop file here</p>
                <p className="text-xs text-slate-500 mt-1">or click to browse from computer</p>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Related Department</label>
                <select className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  <option>Computer Science & Engineering</option>
                  <option>Electronics & Communication</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Academic Year</label>
                <select className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors text-slate-900 dark:text-slate-100">
                  <option>2025-26</option>
                  <option>2024-25</option>
                </select>
              </div>

              <button onClick={handleClose} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold text-sm hover:bg-blue-700 transition-colors shadow-md mt-4">
                Submit & Auto-Organize
              </button>
              
              <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5 mt-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Files are automatically linked to NAAC Criteria
              </p>
            </div>
          )}

        </div>
      </aside>
    </>
  );
}
