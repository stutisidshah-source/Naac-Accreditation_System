import { NextResponse } from 'next/server';
import {
  getDocumentsDb,
  insertDocumentDb,
  deleteDocumentDb,
  getDatabaseStatus,
  BucketDocument
} from '@/lib/dbService';
import { uploadFileToBucket, deleteFileFromBucket } from '@/lib/storageService';
import { getActiveFramework } from '@/lib/naacFrameworkService';

export type { BucketDocument };

export interface CriterionMeta {
  id: string;
  name: string;
  description: string;
  subCriteria: string[];
}

const CRITERIA_METADATA: CriterionMeta[] = [
  {
    id: 'Criterion 1',
    name: 'Curricular Aspects',
    description: 'Curriculum design, academic flexibility, syllabus enrichment, stakeholder feedback',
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
    description: 'Student enrollment, diversity, student-teacher ratio, evaluation process, outcome attainment',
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
    description: 'Extramural grants, publications, patents, incubation, MoUs, extension outreach',
    subCriteria: [
      '3.1.1 Extramural Research Grants & Sponsoring Agencies',
      '3.2.1 Innovation Ecosystem & Incubation Center',
      '3.3.1 Scopus & SCI Journal Publications',
      '3.4.1 Intellectual Property (Patents Published & Granted)',
      '3.5.1 Industry Collaborations & Active MoUs'
    ]
  },
  {
    id: 'Criterion 4',
    name: 'Infrastructure & Learning Resources',
    description: 'Physical classrooms, library automation, ICT infrastructure, campus facilities AMC',
    subCriteria: [
      '4.1.1 Campus Infrastructure & ICT Enabled Classrooms',
      '4.2.1 Library Automation & E-Journal Subscriptions',
      '4.3.1 IT Facilities, Wi-Fi Bandwidth & Networking',
      '4.4.1 Physical & Academic Maintenance Expenditure'
    ]
  },
  {
    id: 'Criterion 5',
    name: 'Student Support & Progression',
    description: 'Scholarships, capability enhancement, student placement, sports/cultural awards, alumni',
    subCriteria: [
      '5.1.1 Government & Institutional Scholarships',
      '5.1.3 Capacity Building, Skill Enhancement & Technology Bootcamps',
      '5.2.1 Campus Placements & Higher Education Progression',
      '5.3.1 Sports, Cultural Awards & Hackathon Recognitions (SIH)',
      '5.4.1 Alumni Association Engagement & Contributions'
    ]
  },
  {
    id: 'Criterion 6',
    name: 'Governance, Leadership & Management',
    description: 'Vision/Mission, e-governance, faculty welfare, financial audits, IQAC initiatives',
    subCriteria: [
      '6.1.1 Institutional Vision, Mission & Strategic Plan',
      '6.2.1 E-Governance Implementation in Operations',
      '6.3.1 Faculty Welfare & Professional Development Support',
      '6.4.1 Financial Audits & Resource Mobilization',
      '6.5.1 IQAC Quality Assurance & AQAR Submissions'
    ]
  },
  {
    id: 'Criterion 7',
    name: 'Institutional Values & Best Practices',
    description: 'Gender equity, environmental sustainability, green audits, code of conduct, best practices',
    subCriteria: [
      '7.1.1 Gender Equity & Campus Safety Initiatives',
      '7.1.2 Environmental Sustainability & Green Audit Report',
      '7.2.1 Two Institutional Best Practices Dossier',
      '7.3.1 Institutional Distinctiveness in Engineering'
    ]
  }
];

const metricCodeOf = (s: string) => (s || '').trim().split(/\s+/)[0];
/** lower-case and treat _ - . as spaces so "Microsoft Campus Placement" finds Microsoft_Campus_Placement_Offer.pdf */
const normalizeForSearch = (s: string) => (s || '').toLowerCase().replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get('year');
  const dept = searchParams.get('dept');
  const criterion = searchParams.get('criterion');
  const subCriterion = searchParams.get('subCriterion');
  const query = searchParams.get('q')?.toLowerCase();

  const allDocuments = await getDocumentsDb();
  let filtered = [...allDocuments];

  // Single source of truth for metrics: the same taxonomy the classifier scores against
  const framework = await getActiveFramework();
  const criteriaMeta = CRITERIA_METADATA.map(c => {
    const tax = framework.taxonomy.find(t => t.id === c.id);
    return tax && tax.rules.length ? { ...c, subCriteria: tax.rules.map(r => r.metric) } : c;
  });
  const titleByCode = new Map<string, string>();
  criteriaMeta.forEach(c => c.subCriteria.forEach(s => titleByCode.set(metricCodeOf(s), s)));

  if (year && year !== 'ALL') {
    filtered = filtered.filter(d => d.academicYear === year);
  }

  if (dept && dept !== 'ALL') {
    filtered = filtered.filter(d => d.department.toLowerCase() === dept.toLowerCase() || d.department === 'ALL');
  }

  if (criterion && criterion !== 'ALL') {
    filtered = filtered.filter(d => d.criterion.toLowerCase() === criterion.toLowerCase());
  }

  if (subCriterion && subCriterion !== 'ALL') {
    // compare by metric code so "3.6.1" matches "3.6.1 Extension Activities ..." and legacy titles
    const wanted = metricCodeOf(subCriterion);
    filtered = filtered.filter(d => metricCodeOf(d.subCriterion) === wanted);
  }

  if (query) {
    const q = normalizeForSearch(query);
    filtered = filtered.filter(d =>
      [d.name, d.title, d.subCriterion, d.bucketPath, d.uploadedBy].some(f => normalizeForSearch(f).includes(q))
    );
  }

  // Calculate bucket stats
  const statsByCriterion: Record<string, number> = {};
  CRITERIA_METADATA.forEach(c => {
    statsByCriterion[c.id] = allDocuments.filter(d => d.criterion === c.id).length;
  });

  return NextResponse.json({
    success: true,
    totalCount: allDocuments.length,
    filteredCount: filtered.length,
    activeFilters: { year: year || 'ALL', dept: dept || 'ALL', criterion: criterion || 'ALL' },
    statsByCriterion,
    criteriaMeta,
    database: getDatabaseStatus(),
    // show every document under the canonical metric title the classifier uses
    data: filtered.map(d => ({ ...d, subCriterion: titleByCode.get(metricCodeOf(d.subCriterion)) || d.subCriterion }))
  });
}

export async function POST(request: Request) {
  try {
    let name = '';
    let title = '';
    let academicYear = '2025-26';
    let department = 'CSE';
    let criterion = 'Criterion 3';
    let subCriterion = '3.3.1 Scopus & SCI Journal Publications';
    let size = '2.4 MB';
    let fileType = 'PDF';
    let uploadedBy = 'Institutional Faculty Member';
    let author = '';
    let fileBuffer: Buffer | null = null;
    let fileMime = 'application/pdf';

    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      name = (formData.get('name') as string) || (file?.name || '');
      title = (formData.get('title') as string) || '';
      academicYear = (formData.get('academicYear') as string) || academicYear;
      department = (formData.get('department') as string) || department;
      criterion = (formData.get('criterion') as string) || criterion;
      subCriterion = (formData.get('subCriterion') as string) || subCriterion;
      uploadedBy = (formData.get('uploadedBy') as string) || uploadedBy;
      author = ((formData.get('author') as string) || '').trim();

      if (file) {
        const arrayBuffer = await file.arrayBuffer();
        fileBuffer = Buffer.from(arrayBuffer);
        fileMime = file.type || 'application/pdf';
        fileType = name.split('.').pop()?.toUpperCase() || 'PDF';
        size = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
      }
    } else {
      const body = await request.json();
      name = body.name || '';
      title = body.title || '';
      academicYear = body.academicYear || academicYear;
      department = body.department || department;
      criterion = body.criterion || criterion;
      subCriterion = body.subCriterion || subCriterion;
      size = body.size || size;
      fileType = body.fileType || name.split('.').pop()?.toUpperCase() || 'PDF';
      uploadedBy = body.uploadedBy || uploadedBy;
      author = (body.author || '').trim();

      if (body.fileBase64) {
        fileBuffer = Buffer.from(body.fileBase64, 'base64');
        fileMime = body.fileMime || 'application/pdf';
      }
    }

    if (!name) {
      return NextResponse.json({ success: false, error: 'File name is required' }, { status: 400 });
    }

    const rawFileName = name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const criterionSlug = criterion.replace(/\s+/g, '-');
    const subCriterionSlug = subCriterion.split(' ')[0].replace(/[^a-zA-Z0-9.-]/g, '');
    const bucketPath = `${academicYear}/${department}/${criterionSlug}/${subCriterionSlug}/${rawFileName}`;

    let fileUrl: string | undefined;
    let storageEngine: string = 'Local Disk Persistent Storage';

    // If file buffer is available, upload directly to Supabase Storage (with disk fallback)
    if (fileBuffer) {
      const uploadRes = await uploadFileToBucket(fileBuffer, bucketPath, fileMime);
      if (uploadRes.success) {
        fileUrl = uploadRes.fileUrl;
        storageEngine = uploadRes.storageEngine;
      }
    }

    const newDoc: BucketDocument = {
      id: `DOC-BKT-${Date.now()}`,
      name,
      title: title || name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '),
      academicYear,
      department,
      criterion,
      subCriterion,
      bucketPath,
      size,
      fileType,
      uploadedAt: new Date().toISOString().split('T')[0],
      uploadedBy,
      status: 'Verified',
      fileUrl,
      ...(author ? { author } : {})
    };

    const savedDoc = await insertDocumentDb(newDoc);

    return NextResponse.json({
      success: true,
      message: `Document stored into bucket: ${bucketPath}`,
      database: getDatabaseStatus(),
      storageEngine,
      fileUrl,
      data: savedDoc
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error handling document upload:', error);
    return NextResponse.json({ success: false, error: error.message || 'Invalid document payload' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ success: false, error: 'Document ID is required' }, { status: 400 });
  }

  const allDocs = await getDocumentsDb();
  const targetDoc = allDocs.find(d => d.id === id);
  if (targetDoc?.bucketPath) {
    await deleteFileFromBucket(targetDoc.bucketPath);
  }

  await deleteDocumentDb(id);

  return NextResponse.json({
    success: true,
    message: `Document ${id} successfully removed from repository bucket.`,
    database: getDatabaseStatus()
  });
}
