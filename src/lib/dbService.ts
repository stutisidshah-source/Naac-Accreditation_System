import * as fs from 'fs';
import * as path from 'path';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import {
  Department, Faculty, Publication, DetailedEvent,
  DEPARTMENTS_DATA, FACULTY_DATA, PUBLICATIONS_DATA, DETAILED_EVENTS
} from './mockData';

export interface BucketDocument {
  id: string;
  name: string;
  title: string;
  academicYear: string;
  department: string;
  criterion: string;
  subCriterion: string;
  bucketPath: string;
  size: string;
  fileType: string;
  uploadedAt: string;
  uploadedBy: string;
  status: 'Verified' | 'Pending Audit' | 'Needs Review';
  fileUrl?: string;
  /** person the certificate / report is about (recipient or author), confirmed by the uploader */
  author?: string;
}

const INITIAL_DOCUMENTS: BucketDocument[] = [
  {
    id: 'DOC-BKT-101',
    name: 'IEEE_Transactions_Quantum_Federated_Learning.pdf',
    title: 'Quantum Federated Learning for Decentralized Medical Imaging',
    academicYear: '2025-26',
    department: 'CSE',
    criterion: 'Criterion 3',
    subCriterion: '3.3.1 Scopus & SCI Journal Publications',
    bucketPath: '2025-26/CSE/Criterion-3/3.3.1/IEEE_Transactions_Quantum_Federated_Learning.pdf',
    size: '3.4 MB',
    fileType: 'PDF',
    uploadedAt: '2026-08-15',
    uploadedBy: 'Dr. Arvind Kumar (HOD CSE)',
    status: 'Verified'
  },
  {
    id: 'DOC-BKT-102',
    name: 'DST_SERB_Research_Grant_Sanction_Order.pdf',
    title: 'DST-SERB Extramural Grant Sanction Order (₹48.5 Lakhs)',
    academicYear: '2025-26',
    department: 'CSE',
    criterion: 'Criterion 3',
    subCriterion: '3.1.1 Extramural Research Grants & Sponsoring Agencies',
    bucketPath: '2025-26/CSE/Criterion-3/3.1.1/DST_SERB_Research_Grant_Sanction_Order.pdf',
    size: '1.8 MB',
    fileType: 'PDF',
    uploadedAt: '2026-07-22',
    uploadedBy: 'Dr. Rajesh Sharma',
    status: 'Verified'
  },
  {
    id: 'DOC-BKT-103',
    name: 'BoS_Computer_Science_Curriculum_Revision_2025.pdf',
    title: 'Board of Studies (BoS) Meeting Minutes & Syllabus Revision',
    academicYear: '2025-26',
    department: 'CSE',
    criterion: 'Criterion 1',
    subCriterion: '1.1.1 Curriculum Design & Development',
    bucketPath: '2025-26/CSE/Criterion-1/1.1.1/BoS_Computer_Science_Curriculum_Revision_2025.pdf',
    size: '2.1 MB',
    fileType: 'PDF',
    uploadedAt: '2026-06-18',
    uploadedBy: 'Prof. Nikhil Sen',
    status: 'Verified'
  },
  {
    id: 'DOC-BKT-104',
    name: 'Microsoft_Campus_Placement_Offer_Letters_Batch.pdf',
    title: 'Microsoft Tier-1 Campus Placement Offers (₹44 LPA)',
    academicYear: '2025-26',
    department: 'AIDS',
    criterion: 'Criterion 5',
    subCriterion: '5.2.1 Campus Placements & Higher Education Progression',
    bucketPath: '2025-26/AIDS/Criterion-5/5.2.1/Microsoft_Campus_Placement_Offer_Letters_Batch.pdf',
    size: '5.2 MB',
    fileType: 'PDF',
    uploadedAt: '2026-08-02',
    uploadedBy: 'Dr. Priya Nair (HOD AIDS)',
    status: 'Verified'
  },
  {
    id: 'DOC-BKT-105',
    name: 'Smart_India_Hackathon_National_Winners_Certificate.pdf',
    title: 'SIH 2024 1st Prize Certificate & Citation Proof',
    academicYear: '2024-25',
    department: 'CSE',
    criterion: 'Criterion 5',
    subCriterion: '5.3.1 Sports & Cultural Inter-University Recognitions',
    bucketPath: '2024-25/CSE/Criterion-5/5.3.1/Smart_India_Hackathon_National_Winners_Certificate.pdf',
    size: '4.8 MB',
    fileType: 'PDF',
    uploadedAt: '2025-01-14',
    uploadedBy: 'Prof. Aditi Verma',
    status: 'Verified'
  },
  {
    id: 'DOC-BKT-106',
    name: 'Campus_Green_Audit_Environmental_Clearance_2025.pdf',
    title: 'Institutional Carbon Footprint & Green Audit Report',
    academicYear: '2025-26',
    department: 'ALL',
    criterion: 'Criterion 7',
    subCriterion: '7.1.2 Environmental Sustainability & Green Audit Report',
    bucketPath: '2025-26/ALL/Criterion-7/7.1.2/Campus_Green_Audit_Environmental_Clearance_2025.pdf',
    size: '6.5 MB',
    fileType: 'PDF',
    uploadedAt: '2026-05-10',
    uploadedBy: 'Dr. V. K. Murthy (IQAC Coordinator)',
    status: 'Verified'
  },
  {
    id: 'DOC-BKT-107',
    name: 'DELNET_IEEE_EJournals_Annual_Subscription_Invoice.pdf',
    title: 'Central Library DELNET & IEEE Xplore Subscription Invoices',
    academicYear: '2025-26',
    department: 'ALL',
    criterion: 'Criterion 4',
    subCriterion: '4.2.2 Library ILMS, E-Journal Subscriptions (DELNET, IEEE)',
    bucketPath: '2025-26/ALL/Criterion-4/4.2.2/DELNET_IEEE_EJournals_Annual_Subscription_Invoice.pdf',
    size: '1.2 MB',
    fileType: 'PDF',
    uploadedAt: '2026-04-12',
    uploadedBy: 'Central Library Chief Librarian',
    status: 'Verified'
  }
];

// Local JSON File Storage Helper
const DATA_DIR = path.resolve(process.cwd(), 'data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filename: string, fallback: T): T {
  try {
    ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2), 'utf-8');
      return fallback;
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content) as T;
  } catch (err) {
    console.warn(`Failed to read ${filename}, using fallback:`, err);
    return fallback;
  }
}

function writeJsonFile<T>(filename: string, data: T): void {
  try {
    ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Failed to write ${filename}:`, err);
  }
}

// -----------------------------------------------------------------------------
// 1. DOCUMENTS PERSISTENCE
// -----------------------------------------------------------------------------
export async function getDocumentsDb(): Promise<BucketDocument[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .order('uploaded_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map((d: any) => ({
          id: d.id,
          name: d.name,
          title: d.title,
          academicYear: d.academic_year,
          department: d.department,
          criterion: d.criterion,
          subCriterion: d.sub_criterion,
          bucketPath: d.bucket_path,
          size: d.size || '2.0 MB',
          fileType: d.file_type || 'PDF',
          uploadedAt: d.uploaded_at ? new Date(d.uploaded_at).toISOString().split('T')[0] : '2026-08-01',
          uploadedBy: d.uploaded_by || 'IQAC Admin',
          status: d.status || 'Verified',
          fileUrl: d.metadata?.fileUrl || d.file_url || `/uploads/${d.bucket_path}`,
          author: d.metadata?.author
        }));
      }
    } catch (err) {
      console.warn('Supabase query failed, using local persistent fallback:', err);
    }
  }

  // Fallback to local persistent JSON file on disk
  return readJsonFile<BucketDocument[]>('documents.json', INITIAL_DOCUMENTS);
}

export async function insertDocumentDb(doc: BucketDocument): Promise<BucketDocument> {
  // Always update local persistent disk copy
  const localDocs = readJsonFile<BucketDocument[]>('documents.json', INITIAL_DOCUMENTS);
  const updated = [doc, ...localDocs.filter(d => d.id !== doc.id)];
  writeJsonFile('documents.json', updated);

  // If Supabase is active, insert into PostgreSQL
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.from('documents').upsert({
        id: doc.id,
        name: doc.name,
        title: doc.title,
        academic_year: doc.academicYear,
        department: doc.department,
        criterion: doc.criterion,
        sub_criterion: doc.subCriterion,
        bucket_path: doc.bucketPath,
        size: doc.size,
        file_type: doc.fileType,
        uploaded_at: new Date().toISOString(),
        uploaded_by: doc.uploadedBy,
        status: doc.status,
        metadata: { fileUrl: doc.fileUrl, author: doc.author }
      });
      if (error) {
        console.warn('Supabase insert warning:', error);
      }
    } catch (err) {
      console.error('Supabase insert error:', err);
    }
  }

  return doc;
}

export async function deleteDocumentDb(id: string): Promise<boolean> {
  // Update local disk copy
  const localDocs = readJsonFile<BucketDocument[]>('documents.json', INITIAL_DOCUMENTS);
  const filtered = localDocs.filter(d => d.id !== id);
  writeJsonFile('documents.json', filtered);

  // If Supabase is active, delete from PostgreSQL
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.from('documents').delete().eq('id', id);
      if (error) console.warn('Supabase delete warning:', error);
    } catch (err) {
      console.error('Supabase delete error:', err);
    }
  }

  return true;
}

// -----------------------------------------------------------------------------
// 2. FACULTY PERSISTENCE
// -----------------------------------------------------------------------------
export async function getFacultyDb(dept?: string, query?: string): Promise<Faculty[]> {
  let list = FACULTY_DATA;

  if (isSupabaseConfigured() && supabase) {
    try {
      let q = supabase.from('faculty').select('*');
      if (dept && dept !== 'ALL') q = q.eq('dept', dept);
      const { data, error } = await q;
      if (!error && data && data.length > 0) {
        list = data.map((f: any) => ({
          id: f.id,
          name: f.name,
          dept: f.dept,
          designation: f.designation,
          email: f.email,
          phone: f.phone,
          cabin: f.cabin,
          exp: f.exp,
          qualification: f.qualification,
          subjects: f.subjects,
          pubsCount: f.pubs_count || 0,
          hIndex: f.h_index || 0,
          grants: f.grants || '₹0',
          status: f.status || 'Active',
          avatar: f.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'
        }));
      }
    } catch (err) {
      console.warn('Supabase faculty fetch error, using local data:', err);
    }
  } else {
    list = readJsonFile<Faculty[]>('faculty.json', FACULTY_DATA);
  }

  if (dept && dept !== 'ALL') {
    list = list.filter(f => f.dept === dept);
  }
  if (query) {
    const qLower = query.toLowerCase();
    list = list.filter(f =>
      f.name.toLowerCase().includes(qLower) ||
      f.designation.toLowerCase().includes(qLower) ||
      f.subjects.toLowerCase().includes(qLower)
    );
  }

  return list;
}

// -----------------------------------------------------------------------------
// 3. RESEARCH PUBLICATIONS PERSISTENCE
// -----------------------------------------------------------------------------
export async function getPublicationsDb(dept?: string, query?: string): Promise<Publication[]> {
  let list = readJsonFile<Publication[]>('publications.json', PUBLICATIONS_DATA);

  if (isSupabaseConfigured() && supabase) {
    try {
      let q = supabase.from('research_publications').select('*');
      if (dept && dept !== 'ALL') q = q.eq('dept', dept);
      const { data, error } = await q;
      if (!error && data && data.length > 0) {
        list = data;
      }
    } catch {
      // fallback
    }
  }

  if (dept && dept !== 'ALL') {
    list = list.filter(p => p.dept === dept);
  }
  if (query) {
    const qLower = query.toLowerCase();
    list = list.filter(p =>
      p.title.toLowerCase().includes(qLower) ||
      p.authors.toLowerCase().includes(qLower) ||
      p.journal.toLowerCase().includes(qLower)
    );
  }

  return list;
}

export async function insertPublicationDb(pub: Publication): Promise<Publication> {
  const current = readJsonFile<Publication[]>('publications.json', PUBLICATIONS_DATA);
  const updated = [pub, ...current.filter(p => p.id !== pub.id)];
  writeJsonFile('publications.json', updated);

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('research_publications').upsert(pub);
    } catch {
      // ignore
    }
  }

  return pub;
}

// -----------------------------------------------------------------------------
// 4. EVENTS PERSISTENCE
// -----------------------------------------------------------------------------
export async function getEventsDb(dept?: string, query?: string): Promise<DetailedEvent[]> {
  let list = readJsonFile<DetailedEvent[]>('events.json', DETAILED_EVENTS);

  if (isSupabaseConfigured() && supabase) {
    try {
      let q = supabase.from('events').select('*');
      if (dept && dept !== 'ALL') q = q.eq('dept', dept);
      const { data, error } = await q;
      if (!error && data && data.length > 0) {
        list = data;
      }
    } catch {
      // fallback
    }
  }

  if (dept && dept !== 'ALL') {
    list = list.filter(e => e.dept === dept);
  }
  if (query) {
    const qLower = query.toLowerCase();
    list = list.filter(e =>
      e.name.toLowerCase().includes(qLower) ||
      e.type.toLowerCase().includes(qLower) ||
      e.venue.toLowerCase().includes(qLower)
    );
  }

  return list;
}

export async function insertEventDb(event: DetailedEvent): Promise<DetailedEvent> {
  const current = readJsonFile<DetailedEvent[]>('events.json', DETAILED_EVENTS);
  const updated = [event, ...current.filter(e => e.id !== event.id)];
  writeJsonFile('events.json', updated);

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('events').upsert(event);
    } catch {
      // ignore
    }
  }

  return event;
}

/**
 * Returns current database connection status
 */
export function getDatabaseStatus() {
  const configured = isSupabaseConfigured();
  return {
    engine: configured ? 'Supabase PostgreSQL' : 'Local Disk Persistent Storage',
    isSupabase: configured,
    dataDir: DATA_DIR
  };
}
