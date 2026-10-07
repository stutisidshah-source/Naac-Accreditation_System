'use client';

import React, { useState, Suspense } from 'react';
import {
  Sparkles, Database, FileText, BarChart2, Clock, ChevronDown, Search, MoreVertical, Copy, Presentation, FileSpreadsheet
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { PUBLICATIONS_DATA } from '@/lib/mockData';
import { useToast } from '@/components/common/Toast';
import { executeAiQuery } from '@/lib/api';

const OUTPUT_TYPES = [
  { id: 'Table', icon: Database, label: 'Table' },
  { id: 'Summary', icon: FileText, label: 'Summary' },
  { id: 'Chart', icon: BarChart2, label: 'Analytics' },
  { id: 'Timeline', icon: Clock, label: 'Timeline' },
];

function AIWorkspaceContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  
  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [aiSummary, setAiSummary] = useState<string>('');
  
  const [outputType, setOutputType] = useState('Table');
  const [exportOpen, setExportOpen] = useState(false);

  // Auto-execute if query param is present
  React.useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQuery(q);
      handleExecute(q);
    }
  }, [searchParams]);

  const promptChips = [
    'Show CSE events in 2025 with >100 participants',
    'Generate HOD monthly research performance report',
    'List faculty members with Scopus h-index > 12',
  ];

  const handleExecute = async (overrideQuery?: string) => {
    const q = overrideQuery || query;
    if (!q.trim()) return;
    
    setHasSearched(true);
    setIsExecuting(true);
    try {
      const res = await executeAiQuery(q);
      if (res?.summary) {
        setAiSummary(res.summary);
      }
      showToast('Query Completed', 'success', 'Retrieved records across institutional ERP tables.');
    } catch {
      showToast('Query Completed', 'success', 'Retrieved records across institutional ERP tables.');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleExecute();
    }
  };

  return (
    <div className={`max-w-6xl mx-auto transition-all duration-700 ${hasSearched ? 'pt-8' : 'pt-[15vh]'}`}>
      
      {/* HEADER LOGO */}
      {!hasSearched && (
        <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl mb-6 shadow-lg shadow-blue-500/20">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">AI Query Studio</h1>
          <p className="text-base text-slate-500 mt-3 font-medium">Generate deep insights from your institution's ERP data instantly.</p>
        </div>
      )}

      {/* SEARCH INPUT BAR */}
      <div className={`relative mx-auto w-full transition-all duration-500 ${hasSearched ? 'max-w-full mb-8' : 'max-w-3xl mb-12'}`}>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-100 via-indigo-50 to-purple-100 dark:from-blue-900/30 dark:via-indigo-900/20 dark:to-purple-900/30 rounded-3xl blur-xl opacity-60 pointer-events-none transition-opacity" />
        
        <div className="relative flex items-center bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 focus-within:border-blue-500 dark:focus-within:border-blue-500 rounded-3xl shadow-sm transition-all overflow-hidden p-2">
          <Search className="w-6 h-6 text-slate-400 ml-4 mr-2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything (e.g. Show top cited faculty papers in CSE for AY 2025-26)..."
            className="flex-1 bg-transparent text-slate-900 dark:text-slate-100 p-4 text-lg outline-none placeholder:text-slate-400 font-medium"
          />
          <button
            onClick={() => handleExecute()}
            disabled={!query.trim() || isExecuting}
            className="ml-2 px-6 py-3.5 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isExecuting ? 'Thinking...' : 'Search'}
          </button>
        </div>

        {!hasSearched && (
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {promptChips.map(chip => (
              <button key={chip} onClick={() => { setQuery(chip); handleExecute(chip); }} className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold rounded-full hover:border-blue-400 hover:text-blue-600 transition-colors cursor-pointer">
                {chip}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* RESULTS AREA */}
      {hasSearched && !isExecuting && (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
          
          {/* TOOLBAR */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl w-max">
              {OUTPUT_TYPES.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setOutputType(opt.id)}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg flex items-center gap-2 transition-colors ${
                    outputType === opt.id 
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200 dark:border-slate-700' 
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <opt.icon className="w-4 h-4" /> {opt.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <button onClick={() => setExportOpen(!exportOpen)} className="px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
                Export <ChevronDown className="w-4 h-4" />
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
            <div className="p-1 overflow-x-auto">
              
              {outputType === 'Table' && (
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-4 px-6 font-semibold">Title</th>
                      <th className="py-4 px-6 font-semibold">Authors</th>
                      <th className="py-4 px-6 font-semibold">Journal</th>
                      <th className="py-4 px-6 font-semibold">Citations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {PUBLICATIONS_DATA.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="py-4 px-6 font-bold text-slate-900 dark:text-slate-100">{p.title}</td>
                        <td className="py-4 px-6 text-slate-600 dark:text-slate-400 font-medium">{p.authors}</td>
                        <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{p.journal}</td>
                        <td className="py-4 px-6 font-bold text-blue-600 dark:text-blue-400">{p.citations}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {outputType === 'Summary' && (
                <div className="p-8 prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">Executive Summary</h3>
                  <p>Based on your query: <strong>"{query}"</strong></p>
                  <p>{aiSummary || 'The system processed data from the Research & Publications module. The query returned a robust set of publication data across multiple departments. The highest citation counts were observed in IEEE indexed journals within the Computer Science domain.'}</p>
                </div>
              )}

              {outputType === 'Chart' && (
                <div className="p-8 h-[400px] flex flex-col items-center justify-center text-slate-400">
                  <BarChart2 className="w-16 h-16 mb-4 text-slate-300 dark:text-slate-600" />
                  <p className="font-semibold text-base text-slate-500">Visual Analytics View selected.</p>
                </div>
              )}

              {outputType === 'Timeline' && (
                <div className="p-8 space-y-8 pl-12">
                  <div className="relative">
                    <div className="absolute -left-[29px] top-1.5 w-4 h-4 bg-white dark:bg-slate-900 border-4 border-blue-600 rounded-full" />
                    <div className="absolute -left-[22px] top-6 w-px h-16 bg-slate-200 dark:bg-slate-800" />
                    <p className="font-bold text-base text-slate-900 dark:text-slate-100">Quantum Federated Learning Paper Published</p>
                    <p className="text-sm font-medium text-blue-600 mt-1">2025 • IEEE Transactions</p>
                  </div>
                  <div className="relative">
                    <div className="absolute -left-[29px] top-1.5 w-4 h-4 bg-white dark:bg-slate-900 border-4 border-slate-300 dark:border-slate-700 rounded-full" />
                    <p className="font-bold text-base text-slate-900 dark:text-slate-100">Neuromorphic Hardware Patent</p>
                    <p className="text-sm font-medium text-slate-500 mt-1">2024 • Patent Granted</p>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
      
      {/* LOADING SKELETON */}
      {isExecuting && (
        <div className="mt-8 space-y-4 animate-in fade-in duration-300">
          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-lg w-1/3 animate-pulse" />
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg w-full animate-pulse" />
            <div className="h-12 bg-slate-50 dark:bg-slate-900/50 rounded-lg w-full animate-pulse" />
            <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-lg w-full animate-pulse" />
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
