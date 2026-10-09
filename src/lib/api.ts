import {
  Department, Faculty, Publication, DetailedEvent,
  DEPARTMENTS_DATA, FACULTY_DATA, PUBLICATIONS_DATA, DETAILED_EVENTS,
  NAAC_CRITERIA, SYLLABUS_COURSES
} from '@/lib/mockData';

// API Client Helper
async function apiRequest<T>(url: string, options?: RequestInit, fallback?: T): Promise<T> {
  try {
    const headers: Record<string, string> = {};
    if (!(options?.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    const res = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...(options?.headers as Record<string, string> || {})
      }
    });
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    const data = await res.json();
    return data.data !== undefined ? data.data : data;
  } catch (err) {
    if (fallback !== undefined) {
      console.warn(`API request to ${url} failed, using local fallback.`, err);
      return fallback;
    }
    throw err;
  }
}

// Health Check
export async function getHealthStatus() {
  return apiRequest('/api/health');
}

// Departments
export async function getDepartments(): Promise<Department[]> {
  return apiRequest<Department[]>('/api/departments', undefined, DEPARTMENTS_DATA);
}

// Faculty
export async function getFaculty(dept?: string, query?: string): Promise<Faculty[]> {
  const params = new URLSearchParams();
  if (dept && dept !== 'ALL') params.set('dept', dept);
  if (query) params.set('q', query);
  const url = `/api/faculty${params.toString() ? `?${params.toString()}` : ''}`;
  return apiRequest<Faculty[]>(url, undefined, FACULTY_DATA);
}

export async function getFacultyById(id: string): Promise<Faculty | null> {
  return apiRequest<Faculty | null>(
    `/api/faculty/${id}`,
    undefined,
    FACULTY_DATA.find(f => f.id === id) || null
  );
}

export async function createFaculty(faculty: Partial<Faculty>): Promise<Faculty> {
  return apiRequest<Faculty>('/api/faculty', {
    method: 'POST',
    body: JSON.stringify(faculty)
  });
}

// Events
export async function getEvents(dept?: string, year?: string, query?: string): Promise<DetailedEvent[]> {
  const params = new URLSearchParams();
  if (dept && dept !== 'ALL') params.set('dept', dept);
  if (year && year !== 'ALL') params.set('year', year);
  if (query) params.set('q', query);
  const url = `/api/events${params.toString() ? `?${params.toString()}` : ''}`;
  return apiRequest<DetailedEvent[]>(url, undefined, DETAILED_EVENTS);
}

export async function createEvent(event: Partial<DetailedEvent>): Promise<DetailedEvent> {
  return apiRequest<DetailedEvent>('/api/events', {
    method: 'POST',
    body: JSON.stringify(event)
  });
}

// Research
export async function getResearch(dept?: string, year?: string, type?: string, query?: string) {
  const params = new URLSearchParams();
  if (dept && dept !== 'ALL') params.set('dept', dept);
  if (year && year !== 'ALL') params.set('year', year);
  if (type && type !== 'ALL') params.set('type', type);
  if (query) params.set('q', query);
  const url = `/api/research${params.toString() ? `?${params.toString()}` : ''}`;
  return apiRequest(url, undefined, { data: PUBLICATIONS_DATA, trends: [] });
}

export async function createPublication(pub: Partial<Publication>): Promise<Publication> {
  return apiRequest<Publication>('/api/research', {
    method: 'POST',
    body: JSON.stringify(pub)
  });
}

// Students
export interface StudentAchievement {
  id: string;
  student: string;
  type: string;
  competition: string;
  level: string;
  year: string;
  dept: string;
  mentor: string;
  status: string;
  documents: Array<{ name: string; type: string }>;
}

export async function getStudents(dept?: string, year?: string, type?: string, query?: string): Promise<StudentAchievement[]> {
  const params = new URLSearchParams();
  if (dept && dept !== 'ALL') params.set('dept', dept);
  if (year && year !== 'ALL') params.set('year', year);
  if (type && type !== 'ALL') params.set('type', type);
  if (query) params.set('q', query);
  const url = `/api/students${params.toString() ? `?${params.toString()}` : ''}`;
  return apiRequest<StudentAchievement[]>(url, undefined, []);
}

export async function createStudentAchievement(data: Partial<StudentAchievement>): Promise<StudentAchievement> {
  return apiRequest<StudentAchievement>('/api/students', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

// Documents & Bucketing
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
  author?: string;
  status: 'Verified' | 'Pending Audit' | 'Needs Review';
  fileUrl?: string;
}

// Backward compatibility alias
export type DocumentItem = BucketDocument;

export interface CriterionMeta {
  id: string;
  name: string;
  description: string;
  subCriteria: string[];
}

export interface DocumentsResponse {
  success: boolean;
  total: number;
  criteriaMeta: CriterionMeta[];
  statsByCriterion: Record<string, number>;
  data: BucketDocument[];
}

export async function getDocuments(filters?: {
  year?: string;
  dept?: string;
  criterion?: string;
  subCriterion?: string;
  query?: string;
}): Promise<DocumentsResponse> {
  try {
    const params = new URLSearchParams();
    if (filters?.year && filters.year !== 'ALL') params.set('year', filters.year);
    if (filters?.dept && filters.dept !== 'ALL') params.set('dept', filters.dept);
    if (filters?.criterion && filters.criterion !== 'ALL') params.set('criterion', filters.criterion);
    if (filters?.subCriterion && filters.subCriterion !== 'ALL') params.set('subCriterion', filters.subCriterion);
    if (filters?.query) params.set('q', filters.query);
    const url = `/api/documents${params.toString() ? `?${params.toString()}` : ''}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const json = await res.json();
    return {
      success: json.success ?? true,
      total: json.totalCount ?? json.filteredCount ?? (Array.isArray(json.data) ? json.data.length : 0),
      criteriaMeta: json.criteriaMeta || [],
      statsByCriterion: json.statsByCriterion || {},
      data: Array.isArray(json.data) ? json.data : []
    };
  } catch (err) {
    console.warn('Failed to fetch documents from API:', err);
    return {
      success: false,
      total: 0,
      criteriaMeta: [],
      statsByCriterion: {},
      data: []
    };
  }
}

export async function uploadDocument(data: Partial<BucketDocument> | FormData): Promise<BucketDocument> {
  return apiRequest<BucketDocument>('/api/documents', {
    method: 'POST',
    body: data instanceof FormData ? data : JSON.stringify(data)
  });
}

export async function deleteDocument(id: string): Promise<boolean> {
  const res = await apiRequest<{ success: boolean }>(`/api/documents?id=${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
  return res?.success ?? true;
}

// AI Auto-Classification
import { classifyDocument as localClassify, ClassificationResult } from '@/lib/documentClassifier';
export type { ClassificationResult };

export async function classifyDocumentApi(
  payload: FormData | { fileName: string; contentSnippet?: string; audience?: 'faculty' | 'student' | 'institution' | null },
  signal?: AbortSignal
): Promise<ClassificationResult> {
  try {
    let res: { success: boolean; classification: ClassificationResult };
    if (payload instanceof FormData) {
      const resp = await fetch('/api/documents/classify', {
        method: 'POST',
        body: payload,
        signal
      });
      res = await resp.json();
    } else {
      res = await apiRequest<{ success: boolean; classification: ClassificationResult }>('/api/documents/classify', {
        method: 'POST',
        body: JSON.stringify(payload),
        signal
      });
    }

    if (res?.classification) {
      return res.classification;
    }
    const name = payload instanceof FormData ? (payload.get('fileName') as string || 'document.pdf') : payload.fileName;
    const snippet = payload instanceof FormData ? undefined : payload.contentSnippet;
    return localClassify(name, snippet);
  } catch {
    const name = payload instanceof FormData ? (payload.get('fileName') as string || 'document.pdf') : payload.fileName;
    const snippet = payload instanceof FormData ? undefined : payload.contentSnippet;
    return localClassify(name, snippet);
  }
}

// Reports
export interface ReportItem {
  id?: string;
  title: string;
  category: string;
  author: string;
  date: string;
  format: string;
  department?: string;
  academicYear?: string;
  status?: string;
}

export async function getReports(category?: string, query?: string): Promise<ReportItem[]> {
  const params = new URLSearchParams();
  if (category && category !== 'ALL') params.set('category', category);
  if (query) params.set('q', query);
  const url = `/api/reports${params.toString() ? `?${params.toString()}` : ''}`;
  return apiRequest<ReportItem[]>(url, undefined, []);
}

export async function generateReport(data: Partial<ReportItem>): Promise<ReportItem> {
  return apiRequest<ReportItem>('/api/reports', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

// Academics / Syllabus
export async function getAcademics(dept?: string, query?: string): Promise<typeof SYLLABUS_COURSES> {
  const params = new URLSearchParams();
  if (dept && dept !== 'ALL') params.set('dept', dept);
  if (query) params.set('q', query);
  const url = `/api/academics${params.toString() ? `?${params.toString()}` : ''}`;
  return apiRequest<typeof SYLLABUS_COURSES>(url, undefined, SYLLABUS_COURSES);
}

// NAAC Criteria
export async function getNaacCriteria(): Promise<any> {
  return apiRequest('/api/naac', undefined, { criteria: NAAC_CRITERIA, overallReadiness: 91.8 });
}

// AI Query Studio
export interface AiQueryResult {
  success: boolean;
  query?: string;
  summary?: string;
  table?: {
    columns: string[];
    rows: any[];
  };
  chartData?: any[];
  timeline?: any[];
  yearData?: any[];
  engine?: string;
  context?: string;
  totalMatched?: number;
}

export async function executeAiQuery(query: string): Promise<AiQueryResult> {
  return apiRequest<AiQueryResult>('/api/ai-query', {
    method: 'POST',
    body: JSON.stringify({ query })
  });
}

// Auth
export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: {
    role: string;
    email: string;
    name: string;
    designation: string;
    department: string;
    avatar: string;
    permissions: string[];
  };
}

export async function loginUser(credentials: { email?: string; role?: string }): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth', {
    method: 'POST',
    body: JSON.stringify(credentials)
  });
}

// NAAC Cloud Regulatory Framework
export interface NaacFrameworkApiResponse {
  success: boolean;
  framework: {
    id: string;
    frameworkName: string;
    version: string;
    institutionType: string;
    isActive: boolean;
    totalWeightage: number;
    criteriaWeights: Record<string, number>;
    taxonomy: Array<{
      id: string;
      name: string;
      defaultMetric: string;
      rules: Array<{
        metric: string;
        category: string;
        keywords: string[];
        weight: number;
        explanation: string;
      }>;
    }>;
    lastSyncedAt: string;
    updatedBy: string;
    source: 'cloud' | 'local_fallback';
  };
  cloudConnected: boolean;
  syncedAt: string;
  source: 'cloud' | 'local_fallback';
  message?: string;
}

export async function getNaacCloudFramework(refresh = false): Promise<NaacFrameworkApiResponse> {
  return apiRequest<NaacFrameworkApiResponse>(`/api/naac/framework${refresh ? '?refresh=true' : ''}`);
}

export async function updateNaacMetricRule(
  criterionId: string,
  metricCode: string,
  ruleUpdates: { keywords?: string[]; weight?: number; category?: string; explanation?: string }
): Promise<NaacFrameworkApiResponse> {
  return apiRequest<NaacFrameworkApiResponse>('/api/naac/framework', {
    method: 'POST',
    body: JSON.stringify({ criterionId, metricCode, ruleUpdates })
  });
}

export async function revalidateNaacCloudFramework(): Promise<NaacFrameworkApiResponse> {
  return apiRequest<NaacFrameworkApiResponse>('/api/naac/framework', {
    method: 'PUT'
  });
}


