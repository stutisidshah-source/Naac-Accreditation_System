'use client';

import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Cloud,
  RefreshCw,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronRight,
  Edit3,
  Plus,
  X,
  FileText,
  Sliders,
  Database,
  ExternalLink,
  ShieldCheck,
  BookOpen
} from 'lucide-react';
import { useToast } from '@/components/common/Toast';
import {
  getNaacCloudFramework,
  revalidateNaacCloudFramework,
  updateNaacMetricRule,
  NaacFrameworkApiResponse
} from '@/lib/api';

interface CriterionRow {
  id: string;
  title: string;
  weightage: number;
  proofFiles: number;
  score: number;
  status: string;
}

const AUTONOMOUS_CRITERIA_ROWS: CriterionRow[] = [
  { id: 'Criterion 1', title: 'Curricular Aspects', weightage: 150, proofFiles: 142, score: 94, status: 'Verified' },
  { id: 'Criterion 2', title: 'Teaching-Learning & Evaluation', weightage: 300, proofFiles: 420, score: 91, status: 'Verified' },
  { id: 'Criterion 3', title: 'Research, Innovations & Extension', weightage: 150, proofFiles: 280, score: 88, status: 'Verified' },
  { id: 'Criterion 4', title: 'Infrastructure & Learning Resources', weightage: 100, proofFiles: 110, score: 96, status: 'Verified' },
  { id: 'Criterion 5', title: 'Student Support & Progression', weightage: 100, proofFiles: 195, score: 92, status: 'Verified' },
  { id: 'Criterion 6', title: 'Governance, Leadership & Management', weightage: 100, proofFiles: 145, score: 89, status: 'Verified' },
  { id: 'Criterion 7', title: 'Institutional Values & Best Practices', weightage: 100, proofFiles: 85, score: 95, status: 'Verified' }
];

export default function NaacPage() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'matrix' | 'rules'>('matrix');
  const [frameworkData, setFrameworkData] = useState<NaacFrameworkApiResponse['framework'] | null>(null);
  const [cloudConnected, setCloudConnected] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Expandable Criterion in Rules Explorer
  const [expandedCritId, setExpandedCritId] = useState<string>('Criterion 3');

  // Edit Modal State
  const [editingRule, setEditingRule] = useState<{
    criterionId: string;
    metricCode: string;
    metricTitle: string;
    category: string;
    weight: number;
    keywords: string[];
    explanation: string;
  } | null>(null);

  const [newKeywordInput, setNewKeywordInput] = useState('');
  const [isSavingRule, setIsSavingRule] = useState(false);

  // Fetch Cloud Framework
  const loadFramework = async (refresh = false) => {
    setIsLoading(true);
    try {
      const res = await getNaacCloudFramework(refresh);
      if (res?.success && res.framework) {
        setFrameworkData(res.framework);
        setCloudConnected(Boolean(res.cloudConnected));
      }
    } catch (err) {
      console.error('Failed to load NAAC cloud framework:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFramework();
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      const res = await revalidateNaacCloudFramework();
      if (res?.success) {
        setFrameworkData(res.framework);
        setCloudConnected(Boolean(res.cloudConnected));
        showToast('Cloud Synchronized', 'success', res.message || 'Latest NAAC framework active.');
      } else {
        showToast('Sync Warning', 'info', 'Using local fallback taxonomy.');
      }
    } catch {
      showToast('Sync Failed', 'error', 'Could not refresh cloud cache.');
    } finally {
      setIsSyncing(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (critId: string, rule: any) => {
    setEditingRule({
      criterionId: critId,
      metricCode: rule.metric.split(' ')[0],
      metricTitle: rule.metric,
      category: rule.category,
      weight: rule.weight,
      keywords: [...rule.keywords],
      explanation: rule.explanation || ''
    });
    setNewKeywordInput('');
  };

  // Add Keyword to Draft
  const handleAddKeyword = () => {
    if (!newKeywordInput.trim() || !editingRule) return;
    const clean = newKeywordInput.trim().toLowerCase();
    if (!editingRule.keywords.includes(clean)) {
      setEditingRule({
        ...editingRule,
        keywords: [...editingRule.keywords, clean]
      });
    }
    setNewKeywordInput('');
  };

  // Remove Keyword from Draft
  const handleRemoveKeyword = (kwToRemove: string) => {
    if (!editingRule) return;
    setEditingRule({
      ...editingRule,
      keywords: editingRule.keywords.filter(k => k !== kwToRemove)
    });
  };

  // Save Rule to Cloud
  const handleSaveRule = async () => {
    if (!editingRule) return;
    setIsSavingRule(true);
    try {
      const res = await updateNaacMetricRule(
        editingRule.criterionId,
        editingRule.metricCode,
        {
          keywords: editingRule.keywords,
          weight: editingRule.weight,
          category: editingRule.category,
          explanation: editingRule.explanation
        }
      );
      if (res?.success && res.framework) {
        setFrameworkData(res.framework);
        showToast('Rule Saved to Cloud', 'success', `Metric ${editingRule.metricCode} rules and weights updated.`);
        setEditingRule(null);
      } else {
        showToast('Save Failed', 'error', res?.message || 'Could not update rule.');
      }
    } catch (err: any) {
      showToast('Save Failed', 'error', err?.message || 'Cloud update failed.');
    } finally {
      setIsSavingRule(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* 1. CLOUD SYNCHRONIZATION STATUS BANNER */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-blue-800/50">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-0.5 bg-blue-500/20 text-blue-200 border border-blue-400/30 rounded-full font-extrabold text-[11px] tracking-wider uppercase flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-blue-300" />
                Adaptive Regulatory Engine
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 ${
                cloudConnected 
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' 
                  : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
              }`}>
                <span className={`w-2 h-2 rounded-full ${cloudConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                {cloudConnected ? 'Supabase Cloud Connected (Live Sync)' : 'Local Resilient Fallback (Zero Downtime)'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {frameworkData?.frameworkName || 'NAAC Manual for Autonomous Colleges (NEP-2020 Aligned)'}
            </h1>

            <p className="text-xs sm:text-sm text-blue-200/80 font-medium max-w-3xl">
              Official QIF framework for Autonomous Institutions (Total: 1000 Marks). The portal automatically adapts to regulatory amendments, metric changes, and weight adjustments directly from the cloud.
            </p>
          </div>

          {/* SYNC ACTION BUTTONS */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleManualSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs shadow-sm hover:scale-[1.02] transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Synchronizing...' : 'Sync Cloud Framework'}
            </button>
          </div>

        </div>

        {/* STATS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10 text-xs">
          <div>
            <div className="text-blue-300/70 font-semibold">Active Manual Version</div>
            <div className="text-white font-bold text-sm mt-0.5">{frameworkData?.version || '2022.12'}</div>
          </div>
          <div>
            <div className="text-blue-300/70 font-semibold">Total Criteria & Marks</div>
            <div className="text-white font-bold text-sm mt-0.5">7 Criteria • 1,000 Marks</div>
          </div>
          <div>
            <div className="text-blue-300/70 font-semibold">Total Metrics in Manual</div>
            <div className="text-white font-bold text-sm mt-0.5">85 Metrics (50 QnM + 35 QlM)</div>
          </div>
          <div>
            <div className="text-blue-300/70 font-semibold">Last Cloud Verification</div>
            <div className="text-white font-bold text-sm mt-0.5">
              {frameworkData?.lastSyncedAt ? new Date(frameworkData.lastSyncedAt).toLocaleTimeString() : 'Active'}
            </div>
          </div>
        </div>

      </div>

      {/* 2. TAB CONTROLS */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          1000-Mark Criteria Performance Matrix
        </button>
        <button
          onClick={() => setActiveTab('rules')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'rules'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Adaptive Rule & Keyword Explorer ({frameworkData?.taxonomy?.length || 7} Criteria)
        </button>
      </div>

      {/* 3. TAB 1: 1000-MARK CRITERIA PERFORMANCE MATRIX */}
      {activeTab === 'matrix' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Autonomous College Official Weightage Matrix
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Distribution of 1,000 marks as per the NAAC Autonomous Colleges Manual (Table 2, Pages 24–25).
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 rounded-xl font-extrabold text-xs">
              Institutional Grade: A++ (CGPA: 3.68)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Criterion ID</th>
                  <th className="py-3 px-4 font-semibold">Criterion Focus</th>
                  <th className="py-3 px-4 font-semibold text-right">Autonomous Weightage</th>
                  <th className="py-3 px-4 font-semibold text-center">Verified Documents</th>
                  <th className="py-3 px-4 font-semibold">Readiness Metric</th>
                  <th className="py-3 px-4 font-semibold text-center">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {AUTONOMOUS_CRITERIA_ROWS.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-blue-600 dark:text-blue-400">{c.id}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                      {c.title}
                      {(c.id === 'Criterion 3' || c.id === 'Criterion 5' || c.id === 'Criterion 6') && (
                        <span className="ml-2 px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded text-[10px] font-extrabold uppercase">
                          Priority Scope
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100 text-right">
                      {c.weightage} Marks
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-slate-700 dark:text-slate-300">
                      {c.proofFiles} Evidence Files
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full" style={{ width: `${c.score}%` }} />
                        </div>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">{c.score}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold rounded-lg text-[11px] inline-flex items-center gap-1 border border-emerald-200 dark:border-emerald-800/60">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 dark:bg-slate-800/80 font-bold text-slate-900 dark:text-slate-100 border-t-2 border-slate-200 dark:border-slate-700">
                <tr>
                  <td colSpan={2} className="py-3.5 px-4 text-sm font-extrabold">Total Across All 7 Criteria</td>
                  <td className="py-3.5 px-4 text-right text-sm font-extrabold text-blue-600 dark:text-blue-400">1,000 Marks</td>
                  <td className="py-3.5 px-4 text-center">1,377 Documents</td>
                  <td className="py-3.5 px-4 text-emerald-600 font-extrabold">91.8% Readiness</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600">A++ Benchmark</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* 4. TAB 2: ADAPTIVE REGULATORY RULE & KEYWORD EXPLORER */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          
          <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 rounded-2xl p-5 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Live Regulatory Adaptation Engine:</span>
              <p className="mt-0.5">
                Below are the active taxonomy scoring rules, classification weights, and keyword indicators fetched from the cloud. When NAAC introduces new guidelines or metric codes, click <strong>"Edit Keywords & Weight"</strong> to adapt the engine instantly without modifying codebase files.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {(frameworkData?.taxonomy || []).map((crit) => {
              const isExpanded = expandedCritId === crit.id;
              const ruleCount = crit.rules?.length || 0;

              return (
                <div
                  key={crit.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs"
                >
                  
                  {/* CRITERION ACCORDION HEADER */}
                  <button
                    onClick={() => setExpandedCritId(isExpanded ? '' : crit.id)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 rounded-xl font-extrabold text-xs">
                        {crit.id}
                      </div>
                      <div>
                        <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                          {crit.name}
                        </h4>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">
                          {ruleCount} Active Adaptive Metric Rules
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300">
                        {isExpanded ? 'Collapse' : 'Expand Rules'}
                      </span>
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                    </div>
                  </button>

                  {/* CRITERION RULES EXPANDED BODY */}
                  {isExpanded && (
                    <div className="p-4 sm:p-5 pt-0 space-y-4 border-t border-slate-100 dark:border-slate-800">
                      <div className="grid grid-cols-1 gap-3 pt-4">
                        {crit.rules.map((rule) => (
                          <div
                            key={rule.metric}
                            className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 rounded-xl p-4 space-y-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 bg-blue-600 text-white rounded text-[11px] font-bold">
                                    {rule.metric.split(' ')[0]}
                                  </span>
                                  <h5 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                    {rule.metric}
                                  </h5>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                                  Category: <span className="text-slate-700 dark:text-slate-300">{rule.category}</span>
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300">
                                  Weight: {rule.weight}x
                                </span>
                                <button
                                  onClick={() => openEditModal(crit.id, rule)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-blue-200 dark:border-blue-800/60"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  Edit Rule
                                </button>
                              </div>
                            </div>

                            {/* KEYWORDS DISPLAY */}
                            <div>
                              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                                Active Trigger Keywords ({rule.keywords.length})
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {rule.keywords.map((kw) => (
                                  <span
                                    key={kw}
                                    className="px-2 py-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded text-xs font-mono"
                                  >
                                    "{kw}"
                                  </span>
                                ))}
                              </div>
                            </div>

                            {rule.explanation && (
                              <p className="text-xs text-slate-500 italic pt-1 border-t border-slate-200/50 dark:border-slate-700/50">
                                Audit Note: {rule.explanation}
                              </p>
                            )}

                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* 5. EDIT RULE / KEYWORDS MODAL */}
      {editingRule && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 rounded-xl">
                  <Sliders className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Edit Adaptive Metric Rule ({editingRule.metricCode})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Modifications are saved to Supabase Cloud and take effect across all classifications immediately.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingRule(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              
              {/* METRIC TITLE & CATEGORY */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Metric Title
                  </label>
                  <input
                    type="text"
                    value={editingRule.metricTitle}
                    onChange={(e) => setEditingRule({ ...editingRule, metricTitle: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Weight Multiplier (Score Factor)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={editingRule.weight}
                    onChange={(e) => setEditingRule({ ...editingRule, weight: Number(e.target.value) || 10 })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* CATEGORY NAME */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Canonical Category Name
                </label>
                <input
                  type="text"
                  value={editingRule.category}
                  onChange={(e) => setEditingRule({ ...editingRule, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold outline-none focus:border-blue-500"
                />
              </div>

              {/* KEYWORDS MANAGER */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Trigger Keywords ({editingRule.keywords.length})
                </label>
                
                {/* ADD KEYWORD INPUT */}
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={newKeywordInput}
                    onChange={(e) => setNewKeywordInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddKeyword(); } }}
                    placeholder="Type new keyword and press Enter (e.g. NEP 2020, IEEE Xplore)..."
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={handleAddKeyword}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                {/* CURRENT KEYWORD CHIPS */}
                <div className="max-h-40 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-wrap gap-1.5">
                  {editingRule.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono flex items-center gap-1.5 shadow-2xs"
                    >
                      {kw}
                      <button
                        onClick={() => handleRemoveKeyword(kw)}
                        className="text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* MODAL FOOTER */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setEditingRule(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRule}
                disabled={isSavingRule}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm hover:scale-[1.02] transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {isSavingRule ? 'Saving to Cloud...' : 'Save Changes to Cloud'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
