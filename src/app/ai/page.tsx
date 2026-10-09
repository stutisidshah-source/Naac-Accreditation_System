'use client';

import React, { useState } from 'react';
import {
  Sparkles, Send, Table2, PieChart, AlignLeft, Presentation,
  Copy, Download, FileText, Calendar, FlaskConical, Users,
  GraduationCap, BookOpen, Building2, FileSpreadsheet, Layers,
  ChevronRight, Search,
} from 'lucide-react';
import { DEPARTMENTS_DATA } from '@/lib/mockData';
import { executeAiQuery } from '@/lib/api';

type OutputType = 'table' | 'chart' | 'summary' | 'report' | 'letter' | 'social';

const DATA_SOURCES = [
  { key: 'events', label: 'Events', icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
  { key: 'research', label: 'Research', icon: FlaskConical, color: 'text-purple-600', bg: 'bg-purple-50' },
  { key: 'students', label: 'Students', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50' },
  { key: 'faculty', label: 'Faculty', icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { key: 'documents', label: 'Documents', icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50' },
  { key: 'reports', label: 'Reports', icon: FileSpreadsheet, color: 'text-red-600', bg: 'bg-red-50' },
];

const EXAMPLE_QUERIES = [
  'Show all CSE department events in 2025-26',
  'Generate HOD monthly report for Computer Science',
  'List top 10 publications with highest citations',
  'Create NAAC Criterion 3 summary for upcoming review',
  'Draft appreciation letter for Dr. Rajesh Sharma for best publication',
  'Generate social media post for upcoming IEEE conference',
];

const OUTPUT_OPTIONS: { key: OutputType; icon: React.ReactNode; label: string; desc: string }[] = [
  { key: 'table',    icon: <Table2 className="w-4 h-4" />,       label: 'Table',       desc: 'Structured data table' },
  { key: 'chart',    icon: <PieChart className="w-4 h-4" />,     label: 'Chart',       desc: 'Visual graphs & charts' },
  { key: 'summary',  icon: <AlignLeft className="w-4 h-4" />,    label: 'Summary',     desc: 'Text summary & insights' },
  { key: 'report',   icon: <FileText className="w-4 h-4" />,     label: 'Report',      desc: 'Formal PDF report' },
  { key: 'letter',   icon: <FileSpreadsheet className="w-4 h-4" />, label: 'Letter',   desc: 'Official letter draft' },
  { key: 'social',   icon: <Presentation className="w-4 h-4" />, label: 'Social',      desc: 'Social media post' },
];

interface Message { id: string; role: 'user' | 'assistant'; content: string; timestamp: string; }

const MOCK_RESPONSE = `Based on your query, here are the Computer Science & Engineering (CSE) events for Academic Year 2025-26:

**Found: 2 Events**

1. **International Conference on AI & Autonomous Robotics (ICAAR 2026)**
   - Date: August 14, 2026
   - Venue: Main University Auditorium
   - Participants: 520 (Faculty + Students + External)
   - Budget: ₹12.5 Lakhs
   - NAAC Category: Criterion 3 (Research & Extension)
   - Status: Upcoming
   - Coordinators: Dr. Arvind Kumar, Dr. Priya Nair

2. **National Faculty Development Program on DevOps & Cloud Infrastructure**
   - Date: July 20, 2026
   - Venue: CSE Advanced Computing Lab 4
   - Participants: 65 Faculty Members
   - Budget: ₹2.8 Lakhs
   - NAAC Category: Criterion 6 (Faculty Empowerment)
   - Status: Completed
   - Coordinator: Prof. Nikhil Sen

**Total Budget Allocation: ₹15.3 Lakhs**

Would you like me to:
- Export this as a PDF report?
- Generate HOD approval letter?
- Create NAAC evidence summary?`;

export default function QueryStudioPage() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeSources, setActiveSources] = useState<string[]>(['events', 'research']);
  const [outputType, setOutputType] = useState<OutputType>('summary');
  const [exportFormat, setExportFormat] = useState('PDF');

  const toggleSource = (key: string) => {
    setActiveSources(prev =>
      prev.includes(key) ? prev.filter(s => s !== key) : [...prev, key]
    );
  };

  const handleSend = async (text?: string) => {
    const q = text ?? query;
    if (!q.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: q, timestamp: new Date().toLocaleTimeString() };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);
    let content = MOCK_RESPONSE;
    try {
      const res = await executeAiQuery(q);
      if (res?.success && res.summary) {
        const rows: any[] = res.table?.rows ?? [];
        content = res.summary;
        if (rows.length) {
          const lines = rows.slice(0, 10).map((r: any, i: number) => {
            const meta = [r.year !== '—' ? r.year : null, r.venue !== '—' ? r.venue : null].filter(Boolean).join(', ');
            return `${i + 1}. ${r.title}${meta ? ` (${meta})` : ''}`;
          });
          content += `\n\nMatching records (${rows.length} of ${res.totalMatched ?? rows.length}):\n${lines.join('\n')}`;
        }
        if (res.engine) content += `\n\n— ${res.engine}`;
      }
    } catch { /* keep fallback */ }
    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content, timestamp: new Date().toLocaleTimeString() }]);
    setLoading(false);
  };

  return (
    <div className="h-[calc(100vh-160px)] flex flex-col space-y-3">
      {/* HEADER */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-600" /> AI Query Studio
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Natural language queries across all modules — get tables, charts, reports, letters, and social posts</p>
        </div>
      </div>

      {/* THREE-PANEL LAYOUT */}
      <div className="flex gap-4 flex-1 min-h-0">

        {/* LEFT PANEL — Data Sources */}
        <div className="w-52 shrink-0 flex flex-col gap-3">
          <div className="bg-white border border-slate-200 rounded-xl p-3 flex-1">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">Data Sources</div>
            <div className="space-y-1">
              {DATA_SOURCES.map(src => {
                const Icon = src.icon;
                const active = activeSources.includes(src.key);
                return (
                  <button
                    key={src.key}
                    onClick={() => toggleSource(src.key)}
                    className={`flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-semibold transition-all ${active ? `${src.bg} ${src.color} border border-current/20` : 'text-slate-500 hover:bg-slate-50'}`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{src.label}</span>
                    {active && <ChevronRight className="w-3 h-3 ml-auto" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">Filter By Dept</div>
              <select className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs bg-slate-50 text-slate-700">
                <option>All Departments</option>
                {DEPARTMENTS_DATA.map(d => <option key={d.code} value={d.code}>{d.code}</option>)}
              </select>
              <select className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs bg-slate-50 text-slate-700 mt-2">
                <option>2025-26</option><option>2024-25</option><option>2023-24</option>
              </select>
            </div>
          </div>
        </div>

        {/* CENTER PANEL — Chat */}
        <div className="flex-1 flex flex-col min-w-0 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-violet-600" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-base">Ask anything about your institution</div>
                  <div className="text-xs text-slate-500 mt-1">Query events, research, faculty, students, documents, and more</div>
                </div>
                <div className="w-full max-w-md space-y-2">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Try these queries</div>
                  {EXAMPLE_QUERIES.map(q => (
                    <button
                      key={q}
                      onClick={() => handleSend(q)}
                      className="w-full text-left px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 hover:border-violet-400 hover:bg-violet-50/50 hover:text-violet-700 transition-all flex items-center gap-2"
                    >
                      <Search className="w-3 h-3 shrink-0 text-slate-400" />{q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center mr-2.5 mt-0.5 shrink-0">
                    <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-bl-sm'}`}>
                  {msg.content}
                  <div className={`text-[10px] mt-1.5 ${msg.role === 'user' ? 'text-blue-200' : 'text-slate-400'}`}>{msg.timestamp}</div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-violet-600" />
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-2">
                  <span className="flex gap-1">
                    {[0, 1, 2].map(i => <span key={i} className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                  </span>
                  <span className="text-xs text-slate-500">Querying your data...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <div className="border-t border-slate-200 p-3 bg-slate-50/50">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 focus-within:border-violet-400 transition-colors">
              <Sparkles className="w-3.5 h-3.5 text-violet-500 shrink-0" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Ask about events, research, faculty, students... (Press Enter to send)"
                className="flex-1 text-xs outline-none bg-transparent placeholder:text-slate-400"
              />
              <button
                onClick={() => handleSend()}
                disabled={!query.trim() || loading}
                className="w-7 h-7 bg-violet-600 text-white rounded-lg flex items-center justify-center hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                <Send className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-center gap-1.5 mt-1.5 px-1">
              <span className="text-[10px] text-slate-400">Active sources:</span>
              {activeSources.map(s => <span key={s} className="text-[10px] font-semibold text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded capitalize">{s}</span>)}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL — Output Options */}
        <div className="w-52 shrink-0 flex flex-col gap-3">
          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">Output Type</div>
            <div className="space-y-1">
              {OUTPUT_OPTIONS.map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setOutputType(opt.key)}
                  className={`flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-semibold transition-all ${outputType === opt.key ? 'bg-violet-50 text-violet-700 border border-violet-200' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                  <span className={outputType === opt.key ? 'text-violet-600' : 'text-slate-400'}>{opt.icon}</span>
                  <div className="text-left">
                    <div>{opt.label}</div>
                    <div className={`text-[10px] font-normal ${outputType === opt.key ? 'text-violet-500' : 'text-slate-400'}`}>{opt.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-3">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">Export</div>
            <div className="grid grid-cols-2 gap-1.5">
              {['PDF', 'Word', 'Excel', 'PPT'].map(f => (
                <button
                  key={f}
                  onClick={() => setExportFormat(f)}
                  className={`py-1.5 border rounded text-[11px] font-semibold transition-colors ${exportFormat === f ? 'border-violet-400 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="mt-2 space-y-1.5">
              <button className="w-full py-1.5 border border-slate-200 rounded text-[11px] font-semibold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1.5">
                <Download className="w-3 h-3" /> Export as {exportFormat}
              </button>
              <button className="w-full py-1.5 border border-slate-200 rounded text-[11px] font-semibold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1.5">
                <Copy className="w-3 h-3" /> Copy to Clipboard
              </button>
            </div>
          </div>

          {messages.length > 0 && (
            <div className="bg-violet-50 border border-violet-200 rounded-xl p-3 text-[11px] text-violet-700">
              <div className="font-bold mb-1">Session Summary</div>
              <div>{messages.filter(m => m.role === 'user').length} queries sent</div>
              <div>Sources: {activeSources.join(', ')}</div>
              <div>Output: {outputType}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
