'use client';

import React, { useState, Suspense } from 'react';
import {
  Sparkles,
  Database,
  Table,
  FileText,
  BarChart2,
  Clock,
  CheckCircle2,
  ChevronRight,
  Send,
  MoreVertical,
  FileSpreadsheet,
  Presentation,
  Copy,
  ChevronDown
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { PUBLICATIONS_DATA } from '@/lib/mockData';
import { useToast } from '@/components/common/Toast';

const DATA_SOURCES = [
  'Events & Workshops', 'Research & Publications', 'Students & Placements',
  'Faculty Directory', 'Document Repository', 'NAAC Criteria 1–7'
];

const OUTPUT_TYPES = [
  { id: 'Table', icon: Table, label: 'Interactive Table' },
  { id: 'Summary', icon: FileText, label: 'Executive Summary' },
  { id: 'Chart', icon: BarChart2, label: 'Visual Analytics' },
  { id: 'Timeline', icon: Clock, label: 'Timeline View' },
];

function AIWorkspaceContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  
  const [step, setStep] = useState(1);
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('Research & Publications');
  const [outputType, setOutputType] = useState('Table');
  
  const [isExecuting, setIsExecuting] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);

  // Auto-execute if query param is present
  React.useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQuery(q);
      setStep(4);
      // Simulate quick auto execution
      setIsExecuting(true);
      setTimeout(() => {
        setIsExecuting(false);
        showToast('Auto-Query Completed', 'success', 'Retrieved records based on dashboard search.');
      }, 600);
    }
  }, [searchParams, showToast]);

  const promptChips = [
    'Show CSE events in 2025 with >100 participants',
    'Generate HOD monthly research performance report',
    'List faculty members with Scopus h-index > 12',
  ];

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const handleExecute = () => {
    setIsExecuting(true);
    setTimeout(() => {
      setIsExecuting(false);
      setStep(4);
      showToast('Query Completed', 'success', 'Retrieved records across institutional ERP tables.');
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      
      {/* HEADER */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-full mb-4">
          <Sparkles className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">AI Query Studio</h1>
        <p className="text-sm text-slate-500 mt-2">Generate deep insights from your institution's ERP data instantly.</p>
      </div>

      {/* PROGRESS STEPPER */}
      <div className="flex items-center justify-center gap-2 mb-12 text-sm font-semibold">
        {[1, 2, 3, 4].map((s) => (
          <React.Fragment key={s}>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors ${
              step === s ? 'border-blue-600 bg-blue-600 text-white' : 
              step > s ? 'border-blue-600 bg-white dark:bg-slate-900 text-blue-600' : 
              'border-slate-200 dark:border-slate-800 text-slate-400 bg-transparent'
            }`}>
              {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
            </div>
            {s < 4 && (
              <div className={`w-12 h-0.5 ${step > s ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-800'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* STEP 1: QUERY */}
      {step === 1 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6">What would you like to know?</h2>
            <textarea
              rows={4}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything (e.g. Show top cited faculty papers in CSE for AY 2025-26)..."
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-xl p-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none mb-6 transition-all"
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <button 
                  onClick={() => setExamplesOpen(!examplesOpen)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  Example Queries <ChevronDown className={`w-3.5 h-3.5 transition-transform ${examplesOpen ? 'rotate-180' : ''}`} />
                </button>
                {examplesOpen && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {promptChips.map(chip => (
                      <button key={chip} onClick={() => setQuery(chip)} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={handleNext}
                disabled={!query.trim()}
                className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors disabled:opacity-50 flex items-center gap-2 shrink-0"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: SOURCE */}
      {step === 2 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
              <Database className="w-5 h-5 text-slate-400" /> Select Primary Data Source
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {DATA_SOURCES.map(src => (
                <button
                  key={src}
                  onClick={() => setSource(src)}
                  className={`p-4 rounded-xl border text-left font-medium text-sm transition-all ${
                    source === src 
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 ring-1 ring-blue-600' 
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {src}
                </button>
              ))}
            </div>
            <div className="flex justify-between">
              <button onClick={handleBack} className="px-5 py-2.5 font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">Back</button>
              <button onClick={handleNext} className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors flex items-center gap-2">
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: FORMAT */}
      {step === 3 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-400" /> Select Output Format
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {OUTPUT_TYPES.map(opt => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setOutputType(opt.id)}
                    className={`p-5 rounded-xl border flex items-center gap-4 text-left transition-all ${
                      outputType === opt.id 
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 ring-1 ring-blue-600' 
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-6 h-6 opacity-70" />
                    <span className="font-semibold text-sm">{opt.label}</span>
                  </button>
                )
              })}
            </div>
            <div className="flex justify-between">
              <button onClick={handleBack} className="px-5 py-2.5 font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">Back</button>
              <button onClick={handleExecute} disabled={isExecuting} className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-xs">
                {isExecuting ? 'Running...' : 'Run Query'} <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: RESULTS */}
      {step === 4 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
          
          <div className="flex items-center justify-between">
            <button onClick={() => setStep(1)} className="text-sm font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
              &larr; New Query
            </button>
            <div className="relative">
              <button onClick={() => setExportOpen(!exportOpen)} className="p-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
              {exportOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-10 p-1">
                  <button onClick={() => { showToast('Copied', 'info'); setExportOpen(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded flex items-center gap-2"><Copy className="w-3.5 h-3.5"/> Copy to Clipboard</button>
                  <button onClick={() => { showToast('PDF Exported', 'success'); setExportOpen(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded flex items-center gap-2"><FileText className="w-3.5 h-3.5"/> Export as PDF</button>
                  <button onClick={() => { showToast('Excel Exported', 'success'); setExportOpen(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded flex items-center gap-2"><FileSpreadsheet className="w-3.5 h-3.5"/> Download Excel</button>
                  <button onClick={() => { showToast('PPTX Exported', 'success'); setExportOpen(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded flex items-center gap-2"><Presentation className="w-3.5 h-3.5"/> Send to Slides</button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            
            {/* TABS */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 overflow-x-auto">
              {OUTPUT_TYPES.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setOutputType(opt.id)}
                  className={`px-6 py-4 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                    outputType === opt.id 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="p-6 overflow-x-auto">
              {outputType === 'Table' && (
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="pb-3 font-semibold px-2">Title</th>
                      <th className="pb-3 font-semibold px-2">Authors</th>
                      <th className="pb-3 font-semibold px-2">Journal</th>
                      <th className="pb-3 font-semibold px-2">Citations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {PUBLICATIONS_DATA.map((p) => (
                      <tr key={p.id}>
                        <td className="py-4 px-2 font-medium text-slate-900 dark:text-slate-100">{p.title}</td>
                        <td className="py-4 px-2 text-slate-600 dark:text-slate-400">{p.authors}</td>
                        <td className="py-4 px-2 text-slate-600 dark:text-slate-400">{p.journal}</td>
                        <td className="py-4 px-2 font-semibold text-slate-900 dark:text-slate-100">{p.citations}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {outputType === 'Summary' && (
                <div className="prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Executive Summary</h3>
                  <p>Based on the query regarding "{query}", the system processed data from the <strong>{source}</strong> module.</p>
                  <p>The query returned a robust set of publication data across multiple departments. The highest citation counts were observed in IEEE indexed journals within the Computer Science domain.</p>
                </div>
              )}

              {outputType === 'Chart' && (
                <div className="h-64 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl m-4 bg-slate-50 dark:bg-slate-900/50">
                  <BarChart2 className="w-12 h-12 mb-3 text-slate-300 dark:text-slate-600" />
                  <p className="font-medium text-sm text-slate-500">Visual Analytics View selected.</p>
                </div>
              )}

              {outputType === 'Timeline' && (
                <div className="space-y-6 px-4 py-2">
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-blue-600" />
                      <div className="w-px h-full bg-slate-200 dark:bg-slate-800 my-2" />
                    </div>
                    <div className="pb-4">
                      <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">Quantum Federated Learning Paper Published</p>
                      <p className="text-xs text-slate-500 mt-1">2025 • IEEE Transactions</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">Neuromorphic Hardware Patent</p>
                      <p className="text-xs text-slate-500 mt-1">2024 • Patent Granted</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
}

export default function AIWorkspacePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading AI Workspace...</div>}>
      <AIWorkspaceContent />
    </Suspense>
  );
}
