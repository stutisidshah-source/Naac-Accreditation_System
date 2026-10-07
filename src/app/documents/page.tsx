'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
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

const ACADEMIC_YEARS = ['2025-26', '2024-25', '2023-24', '2022-23'];
const DEPARTMENTS = [
  { code: 'CSE', name: 'Computer Science & Engg' },
  { code: 'AIDS', name: 'AI & Data Science' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'ECE', name: 'Electronics & Comm.' },
  { code: 'EEE', name: 'Electrical & Electronics' },
  { code: 'ME', name: 'Mechanical Engg' },
  { code: 'CE', name: 'Civil Engg' },
  { code: 'BT', name: 'Biotechnology' },
  { code: 'ALL', name: 'Institutional / All' }
];

const DEFAULT_CRITERIA: CriterionMeta[] = [
  {
    id: 'Criterion 1',
    name: 'Curricular Aspects',
    description: 'Curriculum design, academic flexibility, syllabus enrichment, feedback',
    subCriteria: [
      '1.1.1 Curriculum Design & Development',
      '1.2.1 Academic Flexibility & Electives',
      '1.3.1 Value-Added Enrichment Courses',
      '1.4.1 Stakeholder Feedback & Analysis'
    ]
  },
  {
    id: 'Criterion 2',
    name: 'Teaching-Learning & Evaluation',
    description: 'Student enrollment, diversity, faculty quality, evaluation, outcomes',
    subCriteria: [
      '2.1.1 Student Enrollment & Sanctioned Intake',
      '2.2.1 Student Diversity & Reservation Metrics',
      '2.4.1 Full-time Faculty Retention & Experience',
      '2.6.1 Course Outcomes (CO) & Program Attainment'
    ]
  },
  {
    id: 'Criterion 3',
    name: 'Research, Innovations & Extension',
    description: 'Extramural grants, publications, patents, incubation, MoUs, outreach',
    subCriteria: [
      '3.1.1 Extramural Research Grants & Sponsoring Agencies',
      '3.2.1 Innovation Ecosystem & Incubation Center',
      '3.2.2 Workshops/Seminars on Research Methodology, IPR & Entrepreneurship',
      '3.3.1 Scopus & SCI Journal Publications',
      '3.4.1 Intellectual Property (Patents Published & Granted)',
      '3.5.1 Industry Collaborations & Active MoUs'
    ]
  },
  {
    id: 'Criterion 4',
    name: 'Infrastructure & Learning Resources',
    description: 'Physical campus, smart classrooms, library automation, computing setup',
    subCriteria: [
      '4.1.1 Campus Infrastructure & ICT Enabled Classrooms',
      '4.2.1 Central Library Automation (ILMS) & Subscriptions',
      '4.3.1 Bandwidth & High-Performance Computing Setup',
      '4.4.1 Physical & Academic Maintenance Budget Audit'
    ]
  },
  {
    id: 'Criterion 5',
    name: 'Student Support & Progression',
    description: 'Scholarships, placements, higher education, sports/cultural awards, alumni',
    subCriteria: [
      '5.1.1 Government & Institutional Scholarships',
      '5.1.3 Capacity Building, Skill Enhancement & Technology Bootcamps',
      '5.2.1 Campus Placements & Higher Education Progression',
      '5.3.1 Sports, Cultural Awards & Hackathon Recognitions (SIH)',
      '5.3.2 Sports & Cultural Events / Competitions Organized by Institution',
      '5.4.1 Registered Alumni Association Contributions'
    ]
  },
  {
    id: 'Criterion 6',
    name: 'Governance, Leadership & Management',
    description: 'Institutional vision, e-governance, faculty welfare, financial audits, IQAC',
    subCriteria: [
      '6.1.1 Decentralized Governance & Vision',
      '6.2.1 Implementation of Institutional E-Governance',
      '6.3.1 Faculty Welfare & Professional Development Support',
      '6.4.1 Financial Resource Mobilization & Audit Reports',
      '6.5.1 Internal Quality Assurance Cell (IQAC) Quality Initiatives'
    ]
  },
  {
    id: 'Criterion 7',
    name: 'Institutional Values & Best Practices',
    description: 'Gender equity, environmental sustainability, green audit, best practices',
    subCriteria: [
      '7.1.1 Gender Equity & Campus Safety Initiatives',
      '7.1.2 Environmental Sustainability & Green Audit Report',
      '7.2.1 Two Institutional Best Practices Dossier',
      '7.3.1 Institutional Distinctiveness in Engineering'
    ]
  }
];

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
  const [previewDoc, setPreviewDoc] = useState<BucketDocument | null>(null);

  // Upload Form State with Auto-Bucketing
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadYear, setUploadYear] = useState('2025-26');
  const [uploadDept, setUploadDept] = useState('CSE');
  const [uploadCriterion, setUploadCriterion] = useState('Criterion 6');
  const [uploadSubCriterion, setUploadSubCriterion] = useState('6.3.1 Faculty Welfare & Professional Development Support');
  const [isUploading, setIsUploading] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationData, setClassificationData] = useState<ClassificationResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Sync sub-criteria options when criterion changes in upload modal
  const currentCriterionMeta = useMemo(() => {
    return criteriaMeta.find(c => c.id === uploadCriterion) || criteriaMeta[0];
  }, [criteriaMeta, uploadCriterion]);

  useEffect(() => {
    if (currentCriterionMeta?.subCriteria?.length) {
      const metricPrefix = (uploadSubCriterion || '').split(' ')[0]; // e.g. "5.3.1"
      const matchingSub = currentCriterionMeta.subCriteria.find(
        s => s === uploadSubCriterion || (metricPrefix && s.startsWith(metricPrefix))
      );
      if (matchingSub) {
        if (uploadSubCriterion !== matchingSub) {
          setUploadSubCriterion(matchingSub);
        }
      } else {
        setUploadSubCriterion(currentCriterionMeta.subCriteria[0]);
      }
    }
  }, [currentCriterionMeta, uploadSubCriterion]);

  // Handle Real File Selection with AI Auto-Classification & PDF Stream Extraction
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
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

      // Department inference from name
      if (lower.includes('cse') || lower.includes('computer')) setUploadDept('CSE');
      else if (lower.includes('aids') || lower.includes('ai') || lower.includes('data')) setUploadDept('AIDS');
      else if (lower.includes('ece') || lower.includes('electronics')) setUploadDept('ECE');
      else if (lower.includes('it') || lower.includes('information')) setUploadDept('IT');
      else if (lower.includes('me') || lower.includes('mechanical')) setUploadDept('ME');

      // Trigger AI Classification via FormData (extracts native PDF streams on server)
      setIsClassifying(true);
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('fileName', file.name);

        const classified = await classifyDocumentApi(formData);
        if (classified) {
          setClassificationData(classified);
          setUploadDept(classified.department);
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
        setIsClassifying(false);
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

    setUploadFile(null);
    setUploadFileName(sampleName);
    setUploadTitle(sampleName.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
    setIsClassifying(true);
    try {
      const classified = await classifyDocumentApi({ fileName: sampleName, contentSnippet: sampleSnippet });
      if (classified) {
        setClassificationData(classified);
        setUploadDept(classified.department);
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
      setIsClassifying(false);
    }
  };

  // Compute Live Target Bucket Storage Path
  const computedBucketPath = useMemo(() => {
    const rawName = (uploadFileName || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    const critSlug = uploadCriterion.replace(/\s+/g, '-');
    const subSlug = uploadSubCriterion.split(' ')[0].replace(/[^a-zA-Z0-9.-]/g, '');
    return `bucket://${uploadYear}/${uploadDept}/${critSlug}/${subSlug}/${rawName}`;
  }, [uploadYear, uploadDept, uploadCriterion, uploadSubCriterion, uploadFileName]);

  // Submit Upload to Backend
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName.trim()) {
      showToast('Missing File', 'error', 'Please choose or drag a file to upload.');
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
          uploadedBy: 'Dr. Arvind Kumar (HOD CSE)'
        });
      }

      showToast(
        'Document Bucket Assigned',
        'success',
        `File stored directly into ${uploadYear} / ${uploadDept} / ${uploadCriterion}`
      );

      // Auto-navigate to match the newly uploaded file's bucket
      setSelectedYear(uploadYear);
      setSelectedDept(uploadDept);
      setSelectedCriterion(uploadCriterion);
      setSelectedSubCriterion('ALL');

      setUploadModalOpen(false);
      setUploadFile(null);
      setUploadFileName('');
      setUploadTitle('');

      // Refresh list immediately with the new upload coordinates
      await loadDocuments({
        year: uploadYear,
        dept: uploadDept,
        criterion: uploadCriterion,
        subCriterion: 'ALL'
      });
    } catch (err) {
      showToast('Upload Failed', 'error', 'Failed to store document in bucket.');
    } finally {
      setIsUploading(false);
    }
  };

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
            onClick={() => setUploadModalOpen(true)}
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
              if (selectedYear !== 'ALL') setUploadYear(selectedYear);
              if (selectedDept !== 'ALL') setUploadDept(selectedDept);
              if (selectedCriterion !== 'ALL') setUploadCriterion(selectedCriterion);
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
      {/* 6. UPLOAD MODAL WITH LIVE AUTO-BUCKETING ENGINE                          */}
      {/* ========================================================================= */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 my-8">
            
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
                onClick={() => setUploadModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Local Engine Status Strip */}
            <div className="mx-6 mt-3 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-950/40 border border-blue-200/70 dark:border-indigo-800/60 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 text-indigo-800 dark:text-indigo-300 font-semibold">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>AI Pipeline: <strong>Ollama (llama3.1)</strong> + <strong>Tesseract.js OCR</strong></span>
              </div>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                100% On-Device & Private
              </span>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4 text-xs">
              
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

              {/* Quick Test Samples */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/60 space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  Try Sample Certificate / Document (Auto-Classifies):
                </span>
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
              </div>

              {/* Scanning State Indicator */}
              {isClassifying && (
                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-3 rounded-xl flex items-center gap-2.5 text-blue-700 dark:text-blue-300 animate-pulse">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
                  <span className="font-semibold text-xs">
                    Scanning certificate with Universal NAAC 7-Criteria Classifier & extracting metadata...
                  </span>
                </div>
              )}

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

                  {classificationData.extractedMetadata?.candidateName && (
                    <div className="text-[11px] text-blue-800 dark:text-blue-300 font-semibold flex items-center gap-1.5">
                      <span>👤 Recipient / Author:</span>
                      <strong className="underline decoration-blue-400">{classificationData.extractedMetadata.candidateName}</strong>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 rounded text-[10px] font-bold border border-blue-200 dark:border-slate-700">
                      Dept: {classificationData.department}
                    </span>
                    <span className="px-2 py-0.5 bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 rounded text-[10px] font-bold border border-purple-200 dark:border-slate-700">
                      {classificationData.criterion}
                    </span>
                    <span className="px-2 py-0.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-bold border border-slate-200 dark:border-slate-700">
                      AY {classificationData.academicYear}
                    </span>
                    {classificationData.detectedKeywords.map((kw, i) => (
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

              {/* Title Input */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Document Title / Display Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scopus Q1 Journal Paper on Quantum Machine Learning"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Multi-Dimensional Bucket Selection */}
              <div className="grid grid-cols-2 gap-3">
                {/* Year Bucket */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block">
                      1. Academic Year Bucket *
                    </label>
                    {classificationData && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                        ✓ Auto-detected
                      </span>
                    )}
                  </div>
                  <select
                    value={uploadYear}
                    onChange={(e) => setUploadYear(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 font-semibold"
                  >
                    {ACADEMIC_YEARS.map(yr => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>

                {/* Department Bucket */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block">
                      2. Department Bucket *
                    </label>
                    {classificationData && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                        ✓ Auto-detected
                      </span>
                    )}
                  </div>
                  <select
                    value={uploadDept}
                    onChange={(e) => setUploadDept(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 font-semibold"
                  >
                    {DEPARTMENTS.filter(d => d.code !== 'ALL').map(d => (
                      <option key={d.code} value={d.code}>{d.code} — {d.name}</option>
                    ))}
                    <option value="ALL">ALL — Institutional General</option>
                  </select>
                </div>
              </div>

              {/* Criterion Bucket */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 dark:text-slate-300 block">
                    3. NAAC Criterion Bucket (1–7) *
                  </label>
                  {classificationData && (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                      ✓ Auto-detected
                    </span>
                  )}
                </div>
                <select
                  value={uploadCriterion}
                  onChange={(e) => setUploadCriterion(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 font-bold text-blue-600 dark:text-blue-400"
                >
                  {criteriaMeta.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.id}: {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sub-Criterion Tag */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  4. Sub-Criterion / Metric Code *
                </label>
                <select
                  value={uploadSubCriterion}
                  onChange={(e) => setUploadSubCriterion(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                >
                  {currentCriterionMeta.subCriteria.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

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

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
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
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DOCUMENT INSPECTION / PREVIEW MODAL                                   */}
      {/* ========================================================================= */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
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
        </div>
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
