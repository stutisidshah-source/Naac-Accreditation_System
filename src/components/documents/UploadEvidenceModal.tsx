'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
import { uploadDocument, classifyDocumentApi, getDocuments, CriterionMeta, ClassificationResult } from '@/lib/api';
import type { Audience } from '@/lib/documentClassifier';
import { ACADEMIC_YEARS, DEPARTMENTS, DEFAULT_CRITERIA } from '@/lib/documentOptions';

export interface UploadStoredInfo {
  year: string;
  dept: string;
  criterion: string;
  subCriterion: string;
}

export interface UploadEvidenceModalProps {
  open: boolean;
  onClose: () => void;
  /** called after the file is stored, with the bucket it landed in */
  onStored?: (info: UploadStoredInfo) => void;
  /** optional pre-selected bucket (e.g. when opened from a specific bucket) */
  initial?: { year?: string; dept?: string; criterion?: string };
  /** metric lists; fetched from the API when not given */
  criteriaMeta?: CriterionMeta[];
  /** 'dialog' = centred two-column dialog (repository); 'drawer' = right-hand sidebar (dashboard) */
  variant?: 'dialog' | 'drawer';
}

/**
 * Upload dialog with AI auto-bucketing: OCR / PDF text -> keyword formula + embeddings -> criterion & metric,
 * with the uploader confirming details, audience, department and the mapping before storing.
 * Shared by the document repository and the dashboard quick action.
 */
export default function UploadEvidenceModal({ open, onClose, onStored, initial, criteriaMeta: criteriaMetaProp, variant = 'dialog' }: UploadEvidenceModalProps) {
  const { showToast } = useToast();
  const [storedInfo, setStoredInfo] = useState<UploadStoredInfo | null>(null);
  const [criteriaMeta, setCriteriaMeta] = useState<CriterionMeta[]>(criteriaMetaProp && criteriaMetaProp.length ? criteriaMetaProp : DEFAULT_CRITERIA);

  // Upload Form State with Auto-Bucketing
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadYear, setUploadYear] = useState('2025-26');
  const [uploadDept, setUploadDept] = useState(''); // always chosen manually - never auto-detected
  const [uploadAuthor, setUploadAuthor] = useState('');
  const [uploadAudience, setUploadAudience] = useState<Audience | ''>('');
  const [audienceConfirmed, setAudienceConfirmed] = useState(false);
  const [detailsConfirmed, setDetailsConfirmed] = useState(false);
  const [mappingConfirmed, setMappingConfirmed] = useState(false);
  const [uploadCriterion, setUploadCriterion] = useState('Criterion 6');
  const [uploadSubCriterion, setUploadSubCriterion] = useState('6.3.1 Faculty Welfare & Professional Development Support');
  const [isUploading, setIsUploading] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationData, setClassificationData] = useState<ClassificationResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // metric lists: use what the host page loaded, otherwise fetch them once when the dialog opens
  useEffect(() => {
    if (criteriaMetaProp && criteriaMetaProp.length) setCriteriaMeta(criteriaMetaProp);
  }, [criteriaMetaProp]);
  useEffect(() => {
    if (!open || (criteriaMetaProp && criteriaMetaProp.length)) return;
    getDocuments({ year: 'ALL' })
      .then(res => { if (res?.criteriaMeta?.length) setCriteriaMeta(res.criteriaMeta); })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // pre-select the bucket the dialog was opened from (department is still confirmed by the user)
  useEffect(() => {
    if (!open) return;
    if (initial?.year) setUploadYear(initial.year);
    if (initial?.dept) setUploadDept(initial.dept);
    if (initial?.criterion) setUploadCriterion(initial.criterion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Sync sub-criteria options when criterion changes in upload modal
  const currentCriterionMeta = useMemo(() => {
    return criteriaMeta.find(c => c.id === uploadCriterion) || criteriaMeta[0];
  }, [criteriaMeta, uploadCriterion]);

  useEffect(() => {
    if (currentCriterionMeta?.subCriteria?.length) {
      const metricPrefix = (uploadSubCriterion || '').split(' ')[0]; // e.g. "5.3.1"
      const matchingSub = currentCriterionMeta.subCriteria.find(
        s => s === uploadSubCriterion || (metricPrefix && s.split(' ')[0] === metricPrefix)
      );
      if (matchingSub) {
        if (uploadSubCriterion !== matchingSub) {
          setUploadSubCriterion(matchingSub);
        }
      } else if (!uploadSubCriterion) {
        setUploadSubCriterion(currentCriterionMeta.subCriteria[0]);
      }
    }
  }, [currentCriterionMeta, uploadSubCriterion]);

  // Options for the metric dropdown: the criterion's metrics, plus the current value if it is not listed
  const subCriteriaOptions = useMemo(() => {
    const list = currentCriterionMeta?.subCriteria || [];
    const code = (uploadSubCriterion || '').split(' ')[0];
    return !uploadSubCriterion || list.some(s => s === uploadSubCriterion || s.split(' ')[0] === code)
      ? list
      : [uploadSubCriterion, ...list];
  }, [currentCriterionMeta, uploadSubCriterion]);

  // Keep the page behind a modal still, and release it again however the modal closes
  useEffect(() => {
    if (!open) return;
    const main = document.querySelector('main') as HTMLElement | null;
    const prevMain = main?.style.overflow ?? '';
    const prevBody = document.body.style.overflow;
    if (main) main.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      if (main) main.style.overflow = prevMain;
      document.body.style.overflow = prevBody;
    };
  }, [open]);

  // Incremented on every classify request / modal reset so late responses from a previous file are ignored
  const classifyRunRef = useRef(0);
  const classifyAbortRef = useRef<AbortController | null>(null);

  const resetUploadForm = useCallback(() => {
    classifyRunRef.current++;
    classifyAbortRef.current?.abort();
    classifyAbortRef.current = null;
    setUploadFile(null);
    setUploadFileName('');
    setUploadTitle('');
    setUploadAuthor('');
    setUploadAudience('');
    setAudienceConfirmed(false);
    setUploadDept('');
    setDetailsConfirmed(false);
    setMappingConfirmed(false);
    setClassificationData(null);
    setIsClassifying(false);
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const closeUploadModal = useCallback(() => {
    resetUploadForm();
    setStoredInfo(null);
    onClose();
  }, [resetUploadForm, onClose]);

  // Handle Real File Selection with AI Auto-Classification & PDF Stream Extraction
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const runId = ++classifyRunRef.current;
      classifyAbortRef.current?.abort();
      const controller = new AbortController();
      classifyAbortRef.current = controller;
      setClassificationData(null);
      if (uploadFileName) setUploadDept(''); // a different document: department is chosen again
      setUploadAuthor('');
      setUploadAudience('');
      setAudienceConfirmed(false);
      setDetailsConfirmed(false);
      setMappingConfirmed(false);
      setUploadFile(file);
      setUploadFileName(file.name);
      const cleanTitle = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[_-]/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
      setUploadTitle(cleanTitle);

      // Instant optimistic pre-mapping (0ms client latency)
      const lower = file.name.toLowerCase();
      if (lower.includes('hackathon') || lower.includes('winner') || lower.includes('prize') || lower.includes('sih') || lower.includes('trophy') || lower.includes('place')) {
        setUploadCriterion('Criterion 5');
        setUploadSubCriterion('5.3.1 Sports, Cultural Awards & Hackathon Recognitions (SIH)');
      } else if (lower.includes('nptel') || lower.includes('swayam') || lower.includes('fdp')) {
        setUploadCriterion('Criterion 6');
        setUploadSubCriterion('6.3.1 Faculty Welfare & Professional Development Support');
      } else if (lower.includes('scopus') || lower.includes('ieee') || lower.includes('journal') || lower.includes('sci')) {
        setUploadCriterion('Criterion 3');
        setUploadSubCriterion('3.3.1 Scopus & SCI Indexed Journal Publications');
      } else if (lower.includes('patent') || lower.includes('ipr')) {
        setUploadCriterion('Criterion 3');
        setUploadSubCriterion('3.4.1 Intellectual Property (Patents Published & Granted)');
      } else if (lower.includes('grant') || lower.includes('serb') || lower.includes('dst')) {
        setUploadCriterion('Criterion 3');
        setUploadSubCriterion('3.1.1 Extramural Research Grants (Government & Industry)');
      } else if (lower.includes('bos') || lower.includes('syllabus') || lower.includes('curriculum')) {
        setUploadCriterion('Criterion 1');
        setUploadSubCriterion('1.1.1 Curriculum Design & Academic Flexibility');
      } else if (lower.includes('cie') || lower.includes('exam') || lower.includes('evaluation')) {
        setUploadCriterion('Criterion 2');
        setUploadSubCriterion('2.5.1 Continuous Internal Evaluation (CIE) System');
      } else if (lower.includes('green') || lower.includes('solar') || lower.includes('energy') || lower.includes('environment')) {
        setUploadCriterion('Criterion 7');
        setUploadSubCriterion('7.1.2 Environmental Sustainability & Green Audit Report');
      }

      // Trigger AI Classification via FormData (extracts native PDF streams on server)
      setIsClassifying(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('fileName', file.name);

        const classified = await classifyDocumentApi(formData, controller.signal);
        if (runId !== classifyRunRef.current) return; // modal was closed or another file chosen
        if (classified) {
          setClassificationData(classified);
          setUploadAuthor(classified.extractedMetadata?.candidateName || '');
          setUploadAudience(classified.audience || '');
          setUploadYear(classified.academicYear);
          setUploadCriterion(classified.criterion);
          setUploadSubCriterion(classified.subCriterion);
          if (classified.extractedMetadata?.courseOrTitle) {
            setUploadTitle(`${classified.docCategory}: ${classified.extractedMetadata.courseOrTitle}`);
          }
          showToast(
            'AI Auto-Classification Complete',
            'success',
            `Mapped to Dept: ${classified.department} • ${classified.criterion} (${classified.confidence}% confidence)`
          );
        }
      } catch (err) {
        console.error('Classification error', err);
      } finally {
        if (runId === classifyRunRef.current) setIsClassifying(false);
      }
    }
  };

  // Quick Simulation Helper for testing all 7 Criteria
  const handleSimulate = async (type: 'NPTEL' | 'RESEARCH' | 'GRANT' | 'SIH' | 'GREEN' | 'BOS' | 'CIE' | 'DELNET') => {
    let sampleName = '';
    let sampleSnippet = '';
    if (type === 'NPTEL') {
      sampleName = 'NPTEL_Certificate_Dr_Rajesh_Cloud_Computing_CSE.pdf';
      sampleSnippet = 'NPTEL Online Certification Swayam course Cloud Computing Roll No NPTEL25CS88S1234567 Elite Gold Certificate awarded to Dr. Rajesh Sharma Department of Computer Science';
    } else if (type === 'RESEARCH') {
      sampleName = 'IEEE_Trans_Quantum_FL_Medical_Imaging.pdf';
      sampleSnippet = 'IEEE Transactions on Medical Imaging Scopus Q1 SCI Quantum Federated Learning Dr. Arvind Kumar Dr. Priya Nair';
    } else if (type === 'GRANT') {
      sampleName = 'DST_SERB_Research_Grant_Sanction_2025.pdf';
      sampleSnippet = 'DST SERB Science and Engineering Research Board Government of India Extramural Research Grant Sanction Order Rs 48.5 Lakhs Dept of CSE';
    } else if (type === 'SIH') {
      sampleName = 'Smart_India_Hackathon_2025_First_Prize.pdf';
      sampleSnippet = 'Smart India Hackathon 2025 National Level Winner Trophy First Prize Student Aman Gupta Mentor Dr Rajesh Sharma';
    } else if (type === 'GREEN') {
      sampleName = 'Campus_Green_Audit_Environmental_Report_2025.pdf';
      sampleSnippet = 'Institutional Green Audit and Environmental Sustainability Carbon Footprint Assessment Solar Rooftop Net-Metering Criterion 7';
    } else if (type === 'BOS') {
      sampleName = 'BoS_Computer_Science_Curriculum_Revision_2025.pdf';
      sampleSnippet = 'Board of Studies (BoS) Meeting Minutes 2025 Computer Science and Engineering Curriculum Revision Choice Based Credit System CBCS NEP 2020';
    } else if (type === 'CIE') {
      sampleName = 'Continuous_Internal_Evaluation_CIE_Examination_Circular.pdf';
      sampleSnippet = 'Controller of Examinations Continuous Internal Evaluation CIE Circular Mid-Term Internal Assessment Schedule Examination Reforms';
    } else if (type === 'DELNET') {
      sampleName = 'DELNET_IEEE_EJournals_Annual_Subscription_Invoice.pdf';
      sampleSnippet = 'Central Library DELNET Subscription Invoice IEEE Xplore Digital Library E-Journals N-LIST Library Footfall Register Airtel 1 Gbps Leased Line';
    }

    const runId = ++classifyRunRef.current;
    if (uploadFileName) setUploadDept('');
    setUploadAuthor('');
    setUploadAudience('');
    setAudienceConfirmed(false);
    setDetailsConfirmed(false);
    setMappingConfirmed(false);
    setUploadFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setUploadFileName(sampleName);
    setUploadTitle(sampleName.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
    setIsClassifying(true);
    try {
      const classified = await classifyDocumentApi({ fileName: sampleName, contentSnippet: sampleSnippet });
      if (runId !== classifyRunRef.current) return;
      if (classified) {
        setClassificationData(classified);
        setUploadAuthor(classified.extractedMetadata?.candidateName || '');
          setUploadAudience(classified.audience || '');
        setUploadYear(classified.academicYear);
        setUploadCriterion(classified.criterion);
        setUploadSubCriterion(classified.subCriterion);
        if (classified.extractedMetadata?.courseOrTitle) {
          setUploadTitle(`${classified.docCategory}: ${classified.extractedMetadata.courseOrTitle}`);
        }
        showToast(
          'AI Auto-Classification Complete',
          'success',
          `Mapped to Dept: ${classified.department} • ${classified.criterion} (${classified.confidence}% confidence)`
        );
      }
    } finally {
      if (runId === classifyRunRef.current) setIsClassifying(false);
    }
  };

  // A mapping is "verified" only when the keyword formula and the embeddings agree and the score is solid
  const mappingStrong =
    !!classificationData &&
    !classificationData.needsReview &&
    (classificationData.lexicalScore ?? 0) >= 10 &&
    classificationData.confidence >= 85;
  // Did the user pick something other than the AI suggestion? (that counts as a deliberate choice)
  const manuallyChanged =
    !!classificationData &&
    (uploadCriterion !== classificationData.criterion ||
      (uploadSubCriterion || '').split(' ')[0] !== classificationData.subCriterion.split(' ')[0]);
  // Weak = the AI is not sure (or could not analyse the file) and the user has not changed it
  const mappingWeak = !!uploadFileName && !isClassifying && !mappingStrong && !manuallyChanged;
  const mappingOk = mappingStrong || manuallyChanged || mappingConfirmed;
  const weakReason = !classificationData
    ? 'the AI could not analyse this file.'
    : (classificationData.reviewReason
        ? classificationData.reviewReason + '.'
        : (classificationData.lexicalScore ?? 0) < 10
          ? 'very few NAAC keywords were found in the text.'
          : 'the confidence is below the 85% bar.');
  const detectedAuthor = classificationData?.extractedMetadata?.candidateName || '';

  // What is still missing before the document can be stored
  const pendingSteps: string[] = [];
  if (!uploadFileName) pendingSteps.push('choose a file');
  else {
    if (!detailsConfirmed) pendingSteps.push('confirm the document details');
    if (!audienceConfirmed) pendingSteps.push('say who the document is for');
    if (!uploadDept) pendingSteps.push('select the department');
    if (isClassifying) pendingSteps.push('wait for the analysis');
    else if (!mappingOk) pendingSteps.push('verify the NAAC mapping');
  }

  // Choosing who the document is for re-runs the mapping on the text we already extracted (no re-upload / OCR)
  const chooseAudience = async (a: Audience) => {
    const changed = a !== uploadAudience;
    setUploadAudience(a);
    setAudienceConfirmed(true);
    if (!classificationData || (!changed && classificationData.audience === a)) return;
    const runId = ++classifyRunRef.current;
    try {
      const res = await classifyDocumentApi({
        fileName: uploadFileName,
        contentSnippet: classificationData.analysedText || '',
        audience: a
      });
      if (runId !== classifyRunRef.current || !res) return;
      const keepManualChoice = manuallyChanged;
      setClassificationData(res);
      if (!keepManualChoice) {
        setUploadCriterion(res.criterion);
        setUploadSubCriterion(res.subCriterion);
      }
      setMappingConfirmed(false);
    } catch (err) {
      console.error('Re-classification failed', err);
    }
  };

  // Compute Live Target Bucket Storage Path
  const computedBucketPath = useMemo(() => {
    const rawName = (uploadFileName || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    const critSlug = uploadCriterion.replace(/\s+/g, '-');
    const subSlug = uploadSubCriterion.split(' ')[0].replace(/[^a-zA-Z0-9.-]/g, '');
    return `bucket://${uploadYear}/${uploadDept || 'DEPARTMENT'}/${critSlug}/${subSlug}/${rawName}`;
  }, [uploadYear, uploadDept, uploadCriterion, uploadSubCriterion, uploadFileName]);

  // Submit Upload to Backend
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName.trim()) {
      showToast('Missing File', 'error', 'Please choose or drag a file to upload.');
      return;
    }
    if (pendingSteps.length > 0) {
      showToast('Almost there', 'error', 'Still to do: ' + pendingSteps.join(', ') + '.');
      return;
    }

    setIsUploading(true);
    try {
      const fileSize = uploadFile
        ? `${(uploadFile.size / (1024 * 1024)).toFixed(1)} MB`
        : '2.4 MB';
      const fileType = uploadFileName.split('.').pop()?.toUpperCase() || 'PDF';

      if (uploadFile) {
        const formData = new FormData();
        formData.append('file', uploadFile);
        formData.append('name', uploadFileName);
        formData.append('title', uploadTitle || uploadFileName);
        formData.append('academicYear', uploadYear);
        formData.append('department', uploadDept);
        formData.append('criterion', uploadCriterion);
        formData.append('subCriterion', uploadSubCriterion);
        formData.append('uploadedBy', 'Dr. Arvind Kumar (HOD CSE)');
        formData.append('author', uploadAuthor.trim());
        await uploadDocument(formData);
      } else {
        await uploadDocument({
          name: uploadFileName,
          title: uploadTitle || uploadFileName,
          academicYear: uploadYear,
          department: uploadDept,
          criterion: uploadCriterion,
          subCriterion: uploadSubCriterion,
          size: fileSize,
          fileType,
          author: uploadAuthor.trim(),
          uploadedBy: 'Dr. Arvind Kumar (HOD CSE)'
        });
      }

      showToast(
        'Document Bucket Assigned',
        'success',
        `File stored directly into ${uploadYear} / ${uploadDept} / ${uploadCriterion}`
      );

      const stored = { year: uploadYear, dept: uploadDept, criterion: uploadCriterion, subCriterion: uploadSubCriterion };
      if (variant === 'drawer') {
        // sidebar stays open and shows a success panel (upload another / view in repository)
        resetUploadForm();
        setStoredInfo(stored);
      } else {
        closeUploadModal();
        onStored?.(stored);
      }
    } catch (err) {
      showToast('Upload Failed', 'error', 'Failed to store document in bucket.');
    } finally {
      setIsUploading(false);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  const isDrawer = variant === 'drawer';

  const headerEl = (
<>
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                    Upload & Auto-Bucket Document
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Evidence files are automatically partitioned into their NAAC compliance bucket.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeUploadModal}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Local Engine Status Strip */}
            <div className="mx-6 my-3 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-950/40 border border-blue-200/70 dark:border-indigo-800/60 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 text-indigo-800 dark:text-indigo-300 font-semibold">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Classifier: <strong>NAAC weighted-entity score</strong> + <strong>MiniLM embeddings</strong> + <strong>Tesseract OCR</strong></span>
              </div>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                100% On-Device & Private
              </span>
            </div>
</>
);
  const dropEl = (
<>
              {/* File Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-blue-400/80 dark:border-blue-600/60 bg-blue-50/40 dark:bg-blue-950/20 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl p-5 text-center cursor-pointer transition-all group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xlsx,.xls,.zip,.png,.jpg,.jpeg,.webp,.tiff,.bmp"
                />
                <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                {uploadFile ? (
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                      {uploadFile.name}
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                      ✓ Ready for bucketing ({(uploadFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                      Drag & Drop files here, or <span className="text-blue-600 dark:text-blue-400 underline">browse files</span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                      Supports PDF, Word (.docx), Excel (.xlsx), ZIP, and Image proofs up to 50MB.
                    </p>
                  </div>
                )}
              </div>
</>
);
  const samplesEl = (
<>
              {/* Quick Test Samples */}
              <details className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/60 space-y-1.5 group">
                <summary className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 cursor-pointer list-none select-none">
                  <Wand2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  Try a sample document (auto-classifies)
                  <ChevronRight className="w-3 h-3 ml-auto transition-transform group-open:rotate-90" />
                </summary>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSimulate('NPTEL')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-900/60 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    🎓 Faculty NPTEL Certificate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulate('RESEARCH')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-900/60 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    📄 IEEE Research Paper
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulate('GRANT')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold border border-amber-200 dark:border-amber-900/60 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    💰 DST-SERB Grant Order
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulate('SIH')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold border border-purple-200 dark:border-purple-900/60 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    🏆 SIH Hackathon Award
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulate('BOS')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-950/40 text-orange-700 dark:text-orange-300 font-bold border border-orange-200 dark:border-orange-900/60 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    📚 BoS Curriculum (C1)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulate('CIE')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-900/60 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    📝 CIE Exam Circular (C2)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulate('DELNET')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 font-bold border border-cyan-200 dark:border-cyan-900/60 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    🌐 DELNET / 1Gbps IT (C4)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulate('GREEN')}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-bold border border-teal-200 dark:border-teal-900/60 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    🌱 Green Campus Audit (C7)
                  </button>
                </div>
              </details>
</>
);
  const scanEl = (
<>
              {/* Scanning State Indicator */}
              {isClassifying && (
                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-3 rounded-xl flex items-center gap-2.5 text-blue-700 dark:text-blue-300 animate-pulse">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
                  <span className="font-semibold text-xs">
                    Scanning certificate with Universal NAAC 7-Criteria Classifier & extracting metadata...
                  </span>
                </div>
              )}
</>
);
  const insightEl = (
<>
              {/* AI Classification Insights Card */}
              {classificationData && !isClassifying && (
                <div className="bg-gradient-to-r from-blue-50 via-indigo-50/60 to-purple-50 dark:from-slate-800/90 dark:via-blue-950/40 dark:to-purple-950/40 border border-blue-200 dark:border-blue-800/70 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      <span className="font-extrabold text-xs text-slate-900 dark:text-slate-100">
                        NAAC Criterion & Regulatory Mapping
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] rounded-full border border-emerald-300 dark:border-emerald-700 flex items-center gap-1">
                      <Check className="w-3 h-3" /> {classificationData.confidence}% Confidence
                    </span>
                    {classificationData.needsReview && (
                      <span title={classificationData.reviewReason} className="px-2.5 py-0.5 bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-extrabold text-[10px] rounded-full border border-amber-300 dark:border-amber-700">
                        ⚑ Please verify
                      </span>
                    )}
                  </div>

                  {classificationData.keyIndicator && (
                    <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100/60 dark:bg-indigo-950/50 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{classificationData.keyIndicator}</span>
                    </div>
                  )}

                  <div className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                    {classificationData.explanation}
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 rounded text-[10px] font-bold border border-purple-200 dark:border-slate-700">
                      {classificationData.criterion}
                    </span>
                    <span className="px-2 py-0.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-bold border border-slate-200 dark:border-slate-700">
                      AY {classificationData.academicYear}
                    </span>
                    {classificationData.detectedKeywords.filter(kw => !/ domain$/.test(kw) && kw !== 'Institution-Wide Scope').map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded text-[10px] font-semibold">
                        {kw}
                      </span>
                    ))}
                  </div>

                  {/* NAAC Mandatory Evidence Checklist Audit */}
                  {classificationData.evidenceAudit && classificationData.evidenceAudit.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-800 dark:text-slate-200">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> NAAC Evidence Audit Checklist
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500">
                          {classificationData.evidenceAudit.filter(e => e.present).length}/{classificationData.evidenceAudit.length} Verified
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {classificationData.evidenceAudit.map((audit, i) => (
                          <div
                            key={i}
                            className={`p-1.5 rounded-lg border text-[10px] flex items-start gap-1.5 ${
                              audit.present
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                                : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {audit.present ? '✅' : '⚠️'}
                            </span>
                            <div className="leading-tight">
                              <span className="font-bold">{audit.item}</span>
                              <div className="text-[9px] opacity-80 mt-0.5">{audit.details}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* NAAC Manual Required Evidence Reference */}
                  {classificationData.requiredEvidence && classificationData.requiredEvidence.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                      <details className="text-[10px] text-slate-600 dark:text-slate-400 cursor-pointer">
                        <summary className="font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600">
                          📋 View NAAC Autonomous Manual Required Evidence List ({classificationData.requiredEvidence.length} items)
                        </summary>
                        <ul className="list-disc pl-4 mt-1.5 space-y-1">
                          {classificationData.requiredEvidence.map((ev, i) => (
                            <li key={i}>{ev}</li>
                          ))}
                        </ul>
                      </details>
                    </div>
                  )}

                  {classificationData.alternativeCriteria && classificationData.alternativeCriteria.length > 0 && (
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center gap-1.5">
                      <span className="font-semibold">Alternative Matches:</span>
                      {classificationData.alternativeCriteria.map((alt, i) => (
                        <span key={i} className="bg-slate-200/70 dark:bg-slate-700 px-1.5 py-0.5 rounded text-[9px] font-medium">
                          {alt.criterion} (Score {alt.score})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
</>
);
  const detailsEl = (
<>
              {/* ① DOCUMENT DETAILS - must be verified by the uploader */}
              <section className={`rounded-xl border-2 p-4 space-y-3 transition-colors ${detailsConfirmed ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/30 ring-4 ring-amber-100 dark:ring-amber-900/30'}`}>
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">① Document details <span className="text-rose-600 normal-case">* confirm required</span></h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${detailsConfirmed ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800' : 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800'}`}>
                    {detailsConfirmed ? '✓ Confirmed' : 'Check, then click the button below'}
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">Document title / display name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Scopus Q1 Journal Paper on Quantum Machine Learning"
                    value={uploadTitle}
                    onChange={(e) => { setUploadTitle(e.target.value); setDetailsConfirmed(false); }}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block">Recipient / author name</label>
                    <input
                      type="text"
                      placeholder="Name as printed on the document"
                      value={uploadAuthor}
                      onChange={(e) => { setUploadAuthor(e.target.value); setDetailsConfirmed(false); }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                    {detectedAuthor ? (
                      detectedAuthor !== uploadAuthor ? (
                        <button type="button" onClick={() => { setUploadAuthor(detectedAuthor); setDetailsConfirmed(false); }} className="text-[10px] text-blue-600 dark:text-blue-400 underline cursor-pointer">
                          AI read: &ldquo;{detectedAuthor}&rdquo; &mdash; use this
                        </button>
                      ) : (
                        <p className="text-[10px] text-slate-500">Read by AI &mdash; OCR can drop letters, check the spelling.</p>
                      )
                    ) : (
                      <p className="text-[10px] text-slate-500">{uploadFileName ? 'No name detected - type it in.' : 'Detected automatically from the file.'}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block">Academic year *</label>
                    <select
                      value={uploadYear}
                      onChange={(e) => { setUploadYear(e.target.value); setDetailsConfirmed(false); }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 font-semibold"
                    >
                      {ACADEMIC_YEARS.map(yr => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-500">
                      {classificationData?.extractedMetadata?.documentDate
                        ? <>Date found in document: <strong>{classificationData.extractedMetadata.documentDate}</strong> (year runs Jul&ndash;Jun)</>
                        : uploadFileName ? 'No date found in the document - pick the year.' : 'Derived from the date in the document.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!uploadFileName || !uploadTitle.trim()}
                  onClick={() => setDetailsConfirmed(v => !v)}
                  className={`w-full py-2 rounded-lg font-bold text-xs border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${detailsConfirmed ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700' : 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700 shadow-sm animate-pulse'}`}
                >
                  {detailsConfirmed ? '✓ Title, name and year confirmed (click to edit)' : 'These details are correct — click to confirm'}
                </button>
              </section>
</>
);
  const audienceEl = (
<>
              {/* ② WHO IS THIS DOCUMENT FOR - decides faculty (6.x) vs student (5.x) mapping */}
              <section className={`rounded-xl border-2 p-4 space-y-3 transition-colors ${audienceConfirmed ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/30 ring-4 ring-amber-100 dark:ring-amber-900/30'}`}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
                    ② This document is for <span className="text-rose-600 normal-case">* required</span>
                  </h4>
                  {audienceConfirmed
                    ? <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">✓ Confirmed</span>
                    : <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300">Choose one</span>}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {([
                    ['faculty', 'Faculty', 'teachers, HODs'],
                    ['student', 'Student', 'UG / PG students, teams'],
                    ['institution', 'Institution', 'college-wide records']
                  ] as [Audience, string, string][]).map(([key, label, hint]) => {
                    const selected = uploadAudience === key;
                    const suggestedOnly = selected && !audienceConfirmed;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={!uploadFileName || isClassifying}
                        onClick={() => chooseAudience(key)}
                        className={`rounded-lg border px-2 py-2 text-left transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          selected && audienceConfirmed
                            ? 'bg-emerald-600 border-emerald-700 text-white'
                            : suggestedOnly
                              ? 'bg-white dark:bg-slate-800 border-2 border-dashed border-blue-500 text-blue-700 dark:text-blue-300'
                              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 hover:border-blue-400'
                        }`}
                      >
                        <div className="font-extrabold text-xs">{label}{suggestedOnly ? ' (suggested)' : ''}</div>
                        <div className={`text-[10px] ${selected && audienceConfirmed ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>{hint}</div>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[10px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {classificationData?.audienceGuess?.value
                    ? <>AI suggests <strong>{classificationData.audienceGuess.value}</strong> &mdash; found: {classificationData.audienceGuess.cues.map(c => `“${c}”`).join(', ')}. Click a button to confirm or change.</>
                    : classificationData
                      ? <>AI could not tell &mdash; the text has no role words next to the name. Please choose.</>
                      : <>Add a file first.</>}
                  {' '}Faculty and student documents map to different NAAC criteria (e.g. <strong>6.3.1</strong> vs <strong>5.1.3</strong>), so this decides the mapping below.
                </p>
              </section>
</>
);
  const deptEl = (
<>
              {/* ② DEPARTMENT - always chosen manually */}
              <section className={`rounded-xl border-2 p-4 space-y-2 transition-colors ${uploadDept ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/30 ring-4 ring-amber-100 dark:ring-amber-900/30'}`}>
                <div className="flex items-center justify-between gap-2">
                  <label className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
                    ③ Department <span className="text-rose-600 normal-case">* required</span>
                  </label>
                  {!uploadDept && <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300">Select before storing</span>}
                </div>
                <select
                  value={uploadDept}
                  required
                  onChange={(e) => setUploadDept(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 font-semibold"
                >
                  <option value="">— Select department —</option>
                  {DEPARTMENTS.filter(d => d.code !== 'ALL').map(d => (
                    <option key={d.code} value={d.code}>{d.code} — {d.name}</option>
                  ))}
                  <option value="ALL">ALL — Institutional General</option>
                </select>
                <p className="text-[10px] text-slate-600 dark:text-slate-400">
                  Chosen by you, not the AI: a certificate can belong to a different department than the person&rsquo;s own.
                </p>
              </section>
</>
);
  const mappingEl = (
<>
              {/* ③ NAAC MAPPING - AI suggestion pre-filled; dropdowns are always editable */}
              <section className={`rounded-xl border p-4 space-y-3 ${mappingWeak && !mappingConfirmed ? 'border-amber-300 dark:border-amber-700 bg-amber-50/60 dark:bg-amber-950/20' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'}`}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">④ NAAC criterion &amp; metric</h4>
                  {!uploadFileName ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">Waiting for a file</span>
                  ) : isClassifying ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">Analysing…</span>
                  ) : manuallyChanged ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600">Changed by you</span>
                  ) : mappingStrong ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">✓ Verified match</span>
                  ) : mappingConfirmed ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600">Acknowledged</span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-400 dark:border-amber-700">⚠ Not sure — weak score</span>
                  )}
                </div>

                {/* dropdowns: always available */}
                <div className={`grid grid-cols-1 ${isDrawer ? '' : 'xl:grid-cols-2'} gap-3`}>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block">NAAC criterion (1–7) *</label>
                    <select
                      value={uploadCriterion}
                      onChange={(e) => setUploadCriterion(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 font-bold text-blue-600 dark:text-blue-400"
                    >
                      {criteriaMeta.map(c => (
                        <option key={c.id} value={c.id}>{c.id}: {c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block">Sub-criterion / metric *</label>
                    <select
                      value={uploadSubCriterion}
                      onChange={(e) => setUploadSubCriterion(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    >
                      {subCriteriaOptions.map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {classificationData && (
                  <>
                    {/* score + reasoning */}
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2">
                        <div className={`text-base font-extrabold ${classificationData.confidence >= 85 ? 'text-emerald-600' : 'text-amber-600'}`}>{classificationData.confidence}%</div>
                        <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Confidence</div>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2">
                        <div className={`text-base font-extrabold ${(classificationData.lexicalScore ?? 0) >= 10 ? 'text-emerald-600' : 'text-amber-600'}`}>{classificationData.lexicalScore ?? 0}</div>
                        <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Keyword score (≥10)</div>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2">
                        <div className={`text-base font-extrabold ${(classificationData.semanticSimilarity ?? 0) >= 0.45 ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {classificationData.semanticSimilarity !== undefined ? Math.round(classificationData.semanticSimilarity * 100) + '%' : '—'}
                        </div>
                        <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Meaning match</div>
                      </div>
                    </div>

                    <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                      <strong>{mappingStrong ? 'Why verified: ' : 'Why not sure: '}</strong>
                      {mappingStrong
                        ? `keywords (${classificationData.detectedKeywords.filter(k => !k.startsWith('Semantic') && k !== 'Tesseract.js OCR').slice(0, 3).join(', ') || 'matched'}) and the meaning of the text both point to ${classificationData.subCriterion.split(' ')[0]}.`
                        : weakReason}
                    </p>
                  </>
                )}

                {/* small warning for a low score - one click to say you are aware */}
                {mappingWeak && !mappingConfirmed && (
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 px-3 py-2">
                    <span className="text-[10px] text-amber-900 dark:text-amber-200 font-semibold">
                      ⚠ Weak score — {weakReason} Check the criterion above, or change it.
                    </span>
                    <button
                      type="button"
                      onClick={() => setMappingConfirmed(true)}
                      className="shrink-0 px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] cursor-pointer"
                    >
                      I&rsquo;m aware
                    </button>
                  </div>
                )}
                {mappingWeak && mappingConfirmed && (
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">✓ You acknowledged the weak score for this mapping.</p>
                )}

                {manuallyChanged && classificationData && (
                  <button
                    type="button"
                    onClick={() => { setUploadCriterion(classificationData.criterion); setUploadSubCriterion(classificationData.subCriterion); }}
                    className="text-[10px] text-blue-600 dark:text-blue-400 underline cursor-pointer"
                  >
                    Restore AI suggestion ({classificationData.subCriterion.split(' ')[0]})
                  </button>
                )}
              </section>
</>
);
  const routeEl = (
<>
              {/* LIVE AUTO-BUCKETING COMPUTATION PREVIEW */}
              <div className="bg-slate-900 text-white rounded-xl p-4 space-y-1.5 border border-slate-800 shadow-inner">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <Check className="w-3.5 h-3.5" />
                    Auto-Bucketing Computed Route
                  </span>
                  <span>Direct Commit</span>
                </div>
                <div className="font-mono text-[11px] text-blue-300 break-all">
                  {computedBucketPath}
                </div>
                <div className="text-[10px] text-slate-400">
                  Target Hierarchy: <strong>AY {uploadYear}</strong> ➔ <strong>Dept of {uploadDept}</strong> ➔ <strong>{uploadCriterion}</strong>
                </div>
              </div>
</>
);
  const footerEl = (
<>
              {/* Submit Buttons */}
              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate min-w-0">
                  {pendingSteps.length > 0
                    ? <span className="text-amber-700 dark:text-amber-300 font-semibold">Still to do: {pendingSteps.join(' · ')}</span>
                    : <>Ready to store <strong className="text-slate-700 dark:text-slate-200">{uploadFileName}</strong></>}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={closeUploadModal}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading || pendingSteps.length > 0}
                  title={pendingSteps.length > 0 ? 'Still to do: ' + pendingSteps.join(', ') : 'Store this document in its bucket'}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isUploading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving to Bucket...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Store in Bucket
                    </>
                  )}
                </button>
                </div>
              </div>
</>
);

  // two columns in the repository dialog; one scrolling column in the dashboard sidebar
  const body = isDrawer ? (
    <div className="p-5 space-y-4">
      {dropEl}
      {scanEl}
      {detailsEl}
      {audienceEl}
      {deptEl}
      {mappingEl}
      {routeEl}
      {insightEl}
      {samplesEl}
    </div>
  ) : (
    <div className="grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-5 p-6 pt-3 space-y-4 lg:border-r border-slate-100 dark:border-slate-800 lg:max-h-[calc(100vh-17rem)] lg:overflow-y-auto overscroll-contain">
        {dropEl}
        {samplesEl}
        {scanEl}
        {insightEl}
      </div>
      <div className="lg:col-span-7 p-6 pt-3 space-y-4 lg:max-h-[calc(100vh-17rem)] lg:overflow-y-auto overscroll-contain">
        {detailsEl}
        {audienceEl}
        {deptEl}
        {mappingEl}
        {routeEl}
      </div>
    </div>
  );

  const form = (
    <form onSubmit={handleUploadSubmit} className={isDrawer ? 'text-xs flex flex-col flex-1 min-h-0' : 'text-xs'}>
      {isDrawer ? <div className="flex-1 overflow-y-auto overscroll-contain">{body}</div> : body}
      {footerEl}
    </form>
  );

  // dashboard sidebar: after storing, offer to upload another or jump to the repository
  const successEl = storedInfo && (
    <div className="p-6 space-y-4 text-xs">
      <div className="rounded-xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 text-center space-y-2">
        <div className="text-3xl text-emerald-600">✓</div>
        <div className="font-extrabold text-sm text-slate-900 dark:text-slate-100">Stored in the bucket</div>
        <div className="font-mono text-[11px] text-blue-600 dark:text-blue-300 break-all">
          {storedInfo.year} / {storedInfo.dept} / {storedInfo.criterion} / {storedInfo.subCriterion.split(' ')[0]}
        </div>
        <div className="text-[11px] text-slate-500">{storedInfo.subCriterion}</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setStoredInfo(null)}
          className="py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          Upload another
        </button>
        <button
          type="button"
          onClick={() => { const info = storedInfo; closeUploadModal(); onStored?.(info); }}
          className="py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer"
        >
          View in repository
        </button>
      </div>
    </div>
  );

  return createPortal(
    isDrawer ? (
      <>
        <div className="fixed inset-0 z-[99] bg-slate-900/40 dark:bg-slate-950/70 backdrop-blur-sm" onClick={closeUploadModal} />
        <aside className="fixed inset-y-0 right-0 z-[100] w-full max-w-lg bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          {headerEl}
          {storedInfo ? successEl : form}
        </aside>
      </>
    ) : (
      <div className="fixed inset-0 z-[100] bg-slate-900/60 dark:bg-slate-950/80 flex items-start sm:items-center justify-center p-4 overflow-y-auto overscroll-contain">
        <div className="bg-white dark:bg-slate-900 w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 my-4">
          {headerEl}
          {form}
        </div>
      </div>
    ),
    document.body
  );
}
