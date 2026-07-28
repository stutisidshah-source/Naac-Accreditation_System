'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Database,
  Send,
  Table,
  FileText,
  BarChart2,
  Clock,
  Copy,
  Check,
  FileSpreadsheet,
  Presentation,
  CheckCircle2,
} from 'lucide-react';
import { PUBLICATIONS_DATA } from '@/lib/mockData';
import { useToast } from '@/components/common/Toast';

export default function AIWorkspacePage() {
  const { showToast } = useToast();
  const [selectedSource, setSelectedSource] = useState('Research');
  const [queryInput, setQueryInput] = useState('Show all CSE department publications in Scopus indexed journals for 2025');
  const [outputType, setOutputType] = useState<'Table' | 'Summary' | 'Chart' | 'Timeline' | 'Report'>('Table');
  const [copied, setCopied] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  const promptChips = [
    'Show CSE events in 2025 with >100 participants',
    'Generate HOD monthly research performance report',
    'Draft NAAC SSR Criterion 3 research summary',
    'List faculty members with Scopus h-index > 12',
    'Summarize student hackathon placement achievements',
  ];

  const handleExecute = () => {
    setIsExecuting(true);
    setTimeout(() => {
      setIsExecuting(false);
      showToast('AI Query Completed', 'success', 'Retrieved records across institutional ERP tables.');
    }, 600);
  };

  const handleCopy = () => {
    setCopied(true);
    showToast('Copied to Clipboard', 'info', 'Formatted table/summary ready to paste.');
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      {/* PAGE HEADER */}
      <div className="pb-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" /> AI Query Studio & Report Generator
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Query across institutional ERP data and format outputs dynamically for NAAC, AQAR & BoS reports.
          </p>
        </div>
      </div>

      {/* 3-PANEL QUERY STUDIO LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start min-h-[calc(100vh-210px)]">
        {/* LEFT SIDEBAR - DATA SOURCES (3 COLUMNS) */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
          <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Database className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Data Sources
          </h3>

          <div className="space-y-1 text-xs font-semibold">
            {['Events & Workshops', 'Research & Publications', 'Students & Placements', 'Faculty Directory', 'Document Repository', 'NAAC Criteria 1–7'].map((source) => {
              const sourceKey = source.split(' ')[0];
              const isSelected = selectedSource === sourceKey;
              return (
                <button
                  key={source}
                  onClick={() => setSelectedSource(sourceKey)}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white font-bold shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{source}</span>
                  {isSelected && <CheckCircle2 className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* CENTER PANEL - NATURAL LANGUAGE QUERY & RESULTS (6 COLUMNS) */}
        <div className="lg:col-span-6 space-y-4">
          {/* QUERY INPUT CARD */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
            <label className="font-extrabold text-xs text-slate-900 dark:text-slate-100 block">Natural Language ERP Query Prompt:</label>

            <div className="relative">
              <textarea
                rows={3}
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Ask anything (e.g. Show top cited faculty papers in CSE for AY 2025-26)..."
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-xl p-3 text-xs outline-none focus:border-blue-600 font-medium"
              />
              <button
                onClick={handleExecute}
                disabled={isExecuting}
                className="absolute right-3 bottom-3 px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> {isExecuting ? 'Processing...' : 'Run Query'}
              </button>
            </div>

            {/* SUGGESTED PROMPT CHIPS */}
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block mb-1.5">SUGGESTED PROMPTS:</span>
              <div className="flex flex-wrap gap-1.5">
                {promptChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQueryInput(chip)}
                    className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-medium rounded-full border border-slate-200 dark:border-slate-700 transition-all text-left"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* DYNAMIC RESULT ADAPTER VIEW */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Formatted Result ({outputType} Mode)
              </h3>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">Source: {selectedSource} • Executed in 0.24s</span>
            </div>

            {/* INTERACTIVE TABLE MODE */}
            {outputType === 'Table' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2 px-3 font-semibold">Title</th>
                      <th className="py-2 px-3 font-semibold">Authors</th>
                      <th className="py-2 px-3 font-semibold">Journal</th>
                      <th className="py-2 px-3 font-semibold">Citations</th>
                      <th className="py-2 px-3 font-semibold">Dept</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {PUBLICATIONS_DATA.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">{p.title}</td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{p.authors}</td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{p.journal}</td>
                        <td className="py-2.5 px-3 font-bold text-blue-600 dark:text-blue-400">{p.citations}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100">{p.dept}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* SUMMARY MODE */}
            {outputType === 'Summary' && (
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs leading-relaxed space-y-2 text-slate-800 dark:text-slate-200">
                <h4 className="font-bold text-slate-900 dark:text-slate-100">Executive Summary — Computer Science & Engg (AY 2025-26)</h4>
                <p>
                  During the academic year 2025-26, the Department of Computer Science & Engineering recorded a total of <strong>142 Scopus indexed publications</strong>, with 42 papers in Q1 high-impact IEEE and ACM journals.
                </p>
                <p>
                  Key research contributors include Dr. Rajesh Sharma and Dr. Arvind Kumar, with total extramural research funding exceeding <strong>₹70.5 Lakhs</strong>.
                </p>
              </div>
            )}

            {/* CHART MODE */}
            {outputType === 'Chart' && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800 text-center space-y-2 text-xs">
                <div className="font-bold text-slate-900 dark:text-slate-100">Publication Output Chart (2022–2026)</div>
                <div className="h-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg flex items-end justify-around p-4">
                  <div className="w-12 bg-blue-500 rounded-t h-[40%]" />
                  <div className="w-12 bg-blue-500 rounded-t h-[60%]" />
                  <div className="w-12 bg-blue-500 rounded-t h-[75%]" />
                  <div className="w-12 bg-blue-600 rounded-t h-[90%]" />
                  <div className="w-12 bg-emerald-600 rounded-t h-[100%]" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR - OUTPUT OPTIONS & EXPORT (3 COLUMNS) */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-4">
          <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
            Output Type Selector
          </h3>

          <div className="space-y-1.5 text-xs font-semibold">
            {[
              { label: 'Interactive Table', type: 'Table', icon: Table },
              { label: 'Summary Text', type: 'Summary', icon: FileText },
              { label: 'Charts & Analytics', type: 'Chart', icon: BarChart2 },
              { label: 'Timeline View', type: 'Timeline', icon: Clock },
            ].map((opt) => {
              const Icon = opt.icon;
              const isSelected = outputType === opt.type;
              return (
                <button
                  key={opt.type}
                  onClick={() => setOutputType(opt.type as any)}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2.5 transition-all ${
                    isSelected
                      ? 'bg-emerald-600 text-white font-bold shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h3 className="font-extrabold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider">Export & Share</h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button onClick={() => showToast('Export PDF', 'success', 'PDF file generated.')} className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <FileText className="w-3.5 h-3.5 text-red-600 dark:text-red-400" /> PDF
              </button>
              <button onClick={() => showToast('Export Excel', 'success', 'XLSX workbook downloaded.')} className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Excel
              </button>
              <button onClick={() => showToast('Export PPTX', 'success', 'Slide deck ready for presentation.')} className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <Presentation className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> PPTX
              </button>
              <button onClick={handleCopy} className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />} Copy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
