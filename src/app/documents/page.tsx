'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createPortal } from 'react-dom';
import UploadEvidenceModal from '@/components/documents/UploadEvidenceModal';
import { ACADEMIC_YEARS, DEPARTMENTS, DEFAULT_CRITERIA } from '@/lib/documentOptions';
import {
  Folder,
  FolderOpen,
  FileText,
  Upload,
  HardDrive,
  ChevronRight,
  Search,
  Trash2,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  Grid,
  List,
  Plus,
  X,
  FileSpreadsheet,
  FileBadge,
  Layers,
  Filter,
  Check,
  Sparkles,
  Wand2,
  Database
} from 'lucide-react';
import { useToast } from '@/components/common/Toast';
import {
  getDocuments,
  uploadDocument,
  deleteDocument,
  classifyDocumentApi,
  BucketDocument,
  CriterionMeta,
  ClassificationResult
} from '@/lib/api';

function DocumentsPageContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  
  // Data States
  const [documents, setDocuments] = useState<BucketDocument[]>([]);
  const [criteriaMeta, setCriteriaMeta] = useState<CriterionMeta[]>(DEFAULT_CRITERIA);
  const [statsByCriterion, setStatsByCriterion] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Bucket Navigation States
  const [selectedYear, setSelectedYear] = useState<string>(() => searchParams.get('year') || '2025-26');
  const [selectedDept, setSelectedDept] = useState<string>(() => searchParams.get('dept') || 'ALL');
  const [selectedCriterion, setSelectedCriterion] = useState<string>(() => searchParams.get('criterion') || 'ALL');
  const [selectedSubCriterion, setSelectedSubCriterion] = useState<string>(() => searchParams.get('subCriterion') || 'ALL');
  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams.get('query') || searchParams.get('search') || '');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals States
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadInitial, setUploadInitial] = useState<{ year?: string; dept?: string; criterion?: string }>({});
  const [previewDoc, setPreviewDoc] = useState<BucketDocument | null>(null);


  // Fetch documents from backend API
  const loadDocuments = useCallback(async (overrideFilters?: {
    year?: string;
    dept?: string;
    criterion?: string;
    subCriterion?: string;
    query?: string;
  }) => {
    setIsLoading(true);
    try {
      const year = overrideFilters?.year ?? selectedYear;
      const dept = overrideFilters?.dept ?? selectedDept;
      const criterion = overrideFilters?.criterion ?? selectedCriterion;
      const subCriterion = overrideFilters?.subCriterion ?? selectedSubCriterion;
      const query = overrideFilters?.query ?? searchQuery;

      const res = await getDocuments({
        year,
        dept,
        criterion,
        subCriterion,
        query
      });
      if (res?.data) {
        setDocuments(res.data);
      }
      if (res?.criteriaMeta && res.criteriaMeta.length > 0) {
        setCriteriaMeta(res.criteriaMeta);
      }
      if (res?.statsByCriterion) {
        setStatsByCriterion(res.statsByCriterion);
      }
    } catch (err) {
      console.error('Failed to load documents', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedYear, selectedDept, selectedCriterion, selectedSubCriterion, searchQuery]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Synchronize state if URL query params change (e.g. from Activity Tracker proof tags)
  useEffect(() => {
    const urlDept = searchParams.get('dept');
    const urlYear = searchParams.get('year');
    const urlCriterion = searchParams.get('criterion');
    const urlSubCriterion = searchParams.get('subCriterion');
    const urlQuery = searchParams.get('query') || searchParams.get('search');

    if (urlDept && urlDept !== selectedDept) setSelectedDept(urlDept);
    if (urlYear && urlYear !== selectedYear) setSelectedYear(urlYear);
    if (urlCriterion && urlCriterion !== selectedCriterion) setSelectedCriterion(urlCriterion);
    if (urlSubCriterion && urlSubCriterion !== selectedSubCriterion) setSelectedSubCriterion(urlSubCriterion);
    if (urlQuery && urlQuery !== searchQuery) setSearchQuery(urlQuery);
  }, [searchParams]);

  // Keep the page behind the document preview still, and release it again however it closes
  useEffect(() => {
    if (!previewDoc) return;
    const main = document.querySelector('main') as HTMLElement | null;
    const prevMain = main?.style.overflow ?? '';
    const prevBody = document.body.style.overflow;
    if (main) main.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      if (main) main.style.overflow = prevMain;
      document.body.style.overflow = prevBody;
    };
  }, [previewDoc]);

  // Handle Document Delete from Bucket
  const handleDeleteDoc = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from its repository bucket?`)) {
      try {
        await deleteDocument(id);
        showToast('Document Removed', 'info', `${name} deleted from bucket.`);
        if (previewDoc?.id === id) setPreviewDoc(null);
        loadDocuments();
      } catch {
        showToast('Delete Failed', 'error', 'Could not delete document.');
      }
    }
  };

  // Quick download handler
  const handleDownload = (doc: BucketDocument) => {
    if (doc.fileUrl) {
      window.open(doc.fileUrl, '_blank');
      return;
    }
    showToast('Download Started', 'info', `Downloading ${doc.name}`);
    const element = document.createElement('a');
    const fileContent = `Academix NAAC 360 Verification Evidence File\nDocument ID: ${doc.id}\nTitle: ${doc.title}\nBucket Path: ${doc.bucketPath}\nCriterion: ${doc.criterion}\nDepartment: ${doc.department}\nAcademic Year: ${doc.academicYear}\nVerification Status: ${doc.status}\nTimestamp: ${new Date().toISOString()}`;
    const file = new Blob([fileContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = doc.name.endsWith('.txt') ? doc.name : `${doc.name}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      
      {/* 1. PAGE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded font-extrabold text-[10px] tracking-wider uppercase">
              Automated Bucketing Engine
            </span>
            <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded font-semibold text-[10px] border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
              <Database className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              Supabase PostgreSQL Enabled
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">• NAAC SSR & AQAR Storage</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            Institutional Document Repository
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Partitioned cloud file system partitioned across Academic Years, Academic Departments, and NAAC Criteria 1–7.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg flex items-center gap-1 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
              title="Drive Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
              title="Audit Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Upload Button */}
          <button
            onClick={() => { setUploadInitial({}); setUploadModalOpen(true); }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Upload Evidence to Bucket
          </button>
        </div>
      </div>

      {/* 2. BUCKET CONTROLS & FILTER BAR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-4">
        
        {/* Row 1: Academic Year Buckets */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Year Bucket:
            </span>
            <div className="flex flex-wrap items-center gap-1">
              <button
                onClick={() => setSelectedYear('ALL')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedYear === 'ALL'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All Years
              </button>
              {ACADEMIC_YEARS.map(yr => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedYear === yr
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            {(selectedYear !== 'ALL' || selectedDept !== 'ALL' || selectedCriterion !== 'ALL' || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedYear('ALL');
                  setSelectedDept('ALL');
                  setSelectedCriterion('ALL');
                  setSelectedSubCriterion('ALL');
                  setSearchQuery('');
                  loadDocuments({ year: 'ALL', dept: 'ALL', criterion: 'ALL', subCriterion: 'ALL', query: '' });
                }}
                className="px-2.5 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg border border-blue-200 dark:border-blue-800 transition-colors shrink-0 cursor-pointer"
              >
                View All / Clear Filters
              </button>
            )}

            {/* Search Bar */}
            <div className="relative min-w-[200px] max-w-sm flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by file, title, bucket..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Row 2: Department Bucket Pills */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 overflow-x-auto pb-1">
          <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider shrink-0">
            Department:
          </span>
          {DEPARTMENTS.map(d => (
            <button
              key={d.code}
              onClick={() => setSelectedDept(d.code)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 transition-colors ${
                selectedDept === d.code
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold'
                  : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {d.code === 'ALL' ? 'All Departments' : `${d.code}`}
            </button>
          ))}
        </div>
      </div>

      {/* 3. NAAC CRITERIA 1–7 BUCKET CARDS */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <Folder className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            NAAC Criteria Buckets
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Click a criterion to filter bucket contents</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {criteriaMeta.map((c, index) => {
            const count = statsByCriterion[c.id] || 0;
            const isSelected = selectedCriterion === c.id;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedCriterion(isSelected ? 'ALL' : c.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 dark:border-blue-500 shadow-sm ring-2 ring-blue-500/20'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-black text-blue-600 dark:text-blue-400">
                      C-{index + 1}
                    </span>
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {count} {count === 1 ? 'file' : 'files'}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                    {c.name}
                  </h4>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{c.subCriteria.length} Metrics</span>
                  <span className={isSelected ? 'text-blue-600 dark:text-blue-400 font-bold' : ''}>
                    {isSelected ? 'Active' : 'Select'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. ACTIVE BUCKET BREADCRUMB & STORAGE KEY */}
      <div className="bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap font-bold text-slate-700 dark:text-slate-200">
          <HardDrive className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mr-1" />
          <span className="hover:text-blue-600 cursor-pointer" onClick={() => { setSelectedYear('ALL'); setSelectedDept('ALL'); setSelectedCriterion('ALL'); }}>
            Repository Root
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-blue-600 dark:text-blue-400">
            {selectedYear === 'ALL' ? 'All Years' : `AY ${selectedYear}`}
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-blue-600 dark:text-blue-400">
            {selectedDept === 'ALL' ? 'All Departments' : `Dept of ${selectedDept}`}
          </span>
          {selectedCriterion !== 'ALL' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-blue-600 dark:text-blue-400">
                {selectedCriterion}
              </span>
            </>
          )}
        </div>

        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono bg-white dark:bg-slate-900 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
          Bucket URI: <strong className="text-slate-800 dark:text-slate-200">bucket://{selectedYear}/{selectedDept}/{selectedCriterion !== 'ALL' ? selectedCriterion.replace(/\s+/g, '-') : '*'}</strong>
        </div>
      </div>

      {/* 5. FILES DISPLAY AREA */}
      {isLoading ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Querying repository buckets...</p>
        </div>
      ) : documents.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
          <FolderOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">No documents in this bucket yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No files were found matching bucket path <code>bucket://{selectedYear}/{selectedDept}/{selectedCriterion}</code>.
            Click below to directly upload evidence into this specific bucket.
          </p>
          <button
            onClick={() => {
              setUploadInitial({
                year: selectedYear !== 'ALL' ? selectedYear : undefined,
                dept: selectedDept !== 'ALL' ? selectedDept : undefined,
                criterion: selectedCriterion !== 'ALL' ? selectedCriterion : undefined
              });
              setUploadModalOpen(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs inline-flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload File to this Bucket
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW (Google Drive Style) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Header with Type & Status */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center shrink-0">
                      {doc.fileType === 'XLSX' || doc.fileType === 'CSV' ? (
                        <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : doc.fileType === 'PDF' ? (
                        <FileText className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                      ) : (
                        <FileBadge className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {doc.fileType} • {doc.size}
                      </span>
                      <h3
                        onClick={() => setPreviewDoc(doc)}
                        className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer line-clamp-1"
                        title={doc.title}
                      >
                        {doc.title}
                      </h3>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 border ${
                    doc.status === 'Verified'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60'
                  }`}>
                    {doc.status}
                  </span>
                </div>

                {/* Bucket Path Indicator */}
                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-2.5 text-[11px] mb-3 space-y-1">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span className="font-semibold">{doc.criterion}</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{doc.department} • AY {doc.academicYear}</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 font-medium line-clamp-1">
                    {doc.subCriterion}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 truncate pt-0.5">
                    {doc.bucketPath}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px]">
                <span className="text-slate-400">Uploaded {doc.uploadedAt}</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPreviewDoc(doc)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                    title="Inspect Document"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDownload(doc)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                    title="Download Document"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteDoc(doc.id, doc.name)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-md transition-colors"
                    title="Delete from Bucket"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TABLE VIEW (Audit Checklist Style) */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Document Title / File</th>
                  <th className="py-3 px-4 font-semibold">Target Bucket Storage Key</th>
                  <th className="py-3 px-4 font-semibold">Criterion & Metric</th>
                  <th className="py-3 px-4 font-semibold">Dept & Year</th>
                  <th className="py-3 px-4 font-semibold">Size</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-slate-100 hover:text-blue-600 cursor-pointer" onClick={() => setPreviewDoc(doc)}>
                        {doc.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-xs">
                        {doc.name}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded">
                        {doc.bucketPath}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-blue-600 dark:text-blue-400">{doc.criterion}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">{doc.subCriterion}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      {doc.department} • {doc.academicYear}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-600 dark:text-slate-400">
                      {doc.size}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        doc.status === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800'
                          : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800'
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                          title="Inspect Document"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownload(doc)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDoc(doc.id, doc.name)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-md"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. UPLOAD EVIDENCE (shared dialog - also opened from the dashboard)       */}
      {/* ========================================================================= */}
      <UploadEvidenceModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        initial={uploadInitial}
        criteriaMeta={criteriaMeta}
        onStored={({ year, dept, criterion }) => {
          // jump to the bucket the new file landed in
          setSelectedYear(year);
          setSelectedDept(dept);
          setSelectedCriterion(criterion);
          setSelectedSubCriterion('ALL');
          loadDocuments({ year, dept, criterion, subCriterion: 'ALL' });
        }}
      />

      {/* ========================================================================= */}
      {/* 7. DOCUMENT INSPECTION / PREVIEW MODAL                                   */}
      {/* ========================================================================= */}
      {previewDoc && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[100] bg-slate-900/60 dark:bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 p-6 space-y-5 text-xs">
            
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {previewDoc.title}
                  </h3>
                  <span className="font-mono text-[11px] text-slate-400">{previewDoc.name}</span>
                </div>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Bucket Storage Coordinates */}
            <div className="space-y-3">
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3.5 space-y-2 border border-slate-100 dark:border-slate-800">
                <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Bucket Coordinates
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Academic Year</span>
                    <strong className="text-slate-900 dark:text-slate-100">{previewDoc.academicYear}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Department</span>
                    <strong className="text-slate-900 dark:text-slate-100">{previewDoc.department}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">NAAC Criterion</span>
                    <strong className="text-blue-600 dark:text-blue-400">{previewDoc.criterion}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">File Size & Type</span>
                    <strong className="text-slate-900 dark:text-slate-100">{previewDoc.size} • {previewDoc.fileType}</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-slate-400 block text-[10px]">Sub-Criterion / Metric Code</span>
                  <div className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                    {previewDoc.subCriterion}
                  </div>
                </div>

                {previewDoc.author && (
                  <div>
                    <span className="text-slate-400 block text-[10px]">Recipient / Author</span>
                    <div className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{previewDoc.author}</div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 font-mono text-[10px] text-slate-500 dark:text-slate-400 break-all">
                  Canonical Key: {previewDoc.bucketPath}
                </div>
              </div>

              {/* Status & Uploader */}
              <div className="flex items-center justify-between text-[11px] px-1 text-slate-500">
                <span>Uploaded by: <strong className="text-slate-700 dark:text-slate-300">{previewDoc.uploadedBy}</strong></span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                  {previewDoc.status}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => handleDeleteDoc(previewDoc.id, previewDoc.name)}
                className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Delete from Bucket
              </button>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="px-4 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-bold hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDownload(previewDoc)}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  Download File
                </button>
              </div>
            </div>

          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading Document Repository...</div>}>
      <DocumentsPageContent />
    </Suspense>
  );
}
