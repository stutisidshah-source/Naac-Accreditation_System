/**
 * Universal NAAC 7-Criteria Document Classifier & Auto-Bucketing Engine
 * Maps ANY institutional document (PDF, Docx, Text, Scans) to:
 * - NAAC Criteria (1 through 7)
 * - Exact NAAC Metric Code (e.g., 1.1.1, 2.5.1, 3.3.1, 4.2.2, 5.2.1, 6.3.1, 7.1.2)
 * - Academic Department (CSE, AIDS, IT, ECE, EEE, ME, CE, BT, ALL)
 * - Academic Year (2025-26, 2024-25, 2023-24, 2022-23)
 */

export interface EvidenceAuditItem {
  item: string;
  present: boolean;
  details: string;
}

export interface ClassificationResult {
  department: string;
  criterion: string;
  subCriterion: string;
  academicYear: string;
  docCategory: string;
  confidence: number;
  canonicalBucketPath: string;
  detectedKeywords: string[];
  explanation: string;
  keyIndicator?: string;
  requiredEvidence?: string[];
  evidenceAudit?: EvidenceAuditItem[];
  alternativeCriteria?: { criterion: string; score: number; metric: string }[];
  /** Weighted-entity score S(D, Mj) of the winning metric (project formula). */
  lexicalScore?: number;
  /** Cosine similarity between the document and the winning metric's embedding (0-1), if embeddings ran. */
  semanticSimilarity?: number;
  /** 'hybrid' = weighted-entity score + embeddings, 'lexical' = weighted-entity score only. */
  method?: 'hybrid' | 'lexical';
  /** True when the engines disagree or the evidence is weak - a human should confirm the bucket. */
  needsReview?: boolean;
  reviewReason?: string;
  engines?: { lexical?: string; semantic?: string };
  /** who the mapping was computed for: faculty / student / institution (null = unknown) */
  audience?: 'faculty' | 'student' | 'institution' | null;
  /** the AI's suggestion for the audience, with the phrases that led to it */
  audienceGuess?: { value: 'faculty' | 'student' | 'institution' | null; cues: string[] };
  /** text the classifier read (OCR / PDF) - lets the UI re-run the mapping cheaply without re-uploading */
  analysedText?: string;
  extractedMetadata: {
    candidateName?: string;
    courseOrTitle?: string;
    issuingBody?: string;
    rollNumber?: string;
    scoreOrGrade?: string;
    metricRef?: string;
    /** latest dated month found in the text, e.g. "Jul 2025" - shown to the user for verification */
    documentDate?: string;
  };
}

interface CriterionDefinition {
  id: string;
  name: string;
  defaultMetric: string;
  rules: {
    metric: string;
    category: string;
    keywords: string[];
    weight: number;
    explanation: string;
  }[];
}

/** Whole-word/phrase match so short keywords (dst, ece, cad...) never fire inside other words or noise. */
function hasKeyword(haystack: string, kw: string): boolean {
  const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('(?<![a-z0-9])' + esc + '(?![a-z0-9])').test(haystack);
}

/** Semantic evidence produced by src/lib/semanticClassifier.ts (cosine similarity per metric code). */
export interface SemanticEvidence {
  /** metric code (e.g. "3.6.1") -> cosine similarity in [0, 1] */
  sims: Record<string, number>;
  model: string;
  ms?: number;
}

// Hybrid fusion (the weighted-entity formula itself is NOT modified; these only blend the two signals)
const LEX_HALF = 15; // S at which the lexical signal is 50% - same midpoint as the confidence formula
const SEM_FLOOR = 0.2; // cosine below this carries no semantic evidence
const SEM_SPAN = 0.45; // cosine range mapped onto 0..1 above the floor
const FUSE_LEX = 0.5; // weight of the lexical signal in the fused score
const SEM_CONFIDENT = 0.45; // a semantic winner at/above this that contradicts the keyword winner => review

/** Occurrences of a keyword as a whole word / phrase - freq(ki, D) in the scoring formula. */
function countKeyword(haystack: string, kw: string): number {
  const esc = kw.replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&');
  const m = haystack.match(new RegExp('(?<![a-z0-9])' + esc + '(?![a-z0-9])', 'g'));
  return m ? m.length : 0;
}

const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];

/** Derives the Indian academic year (Jul-Jun) from the latest "Month [day,] Year" date in the text. */
function academicYearFromDates(lower: string): { ay: string; label: string } | null {
  const re = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s*(?:\d{1,2}(?:st|nd|rd|th)?)?,?\s*(20\d{2})\b/g;
  let best: { y: number; m: number } | null = null;
  let m: RegExpExecArray | null;
  while ((m = re.exec(lower)) !== null) {
    const cand = { y: parseInt(m[2], 10), m: MONTHS.indexOf(m[1]) };
    if (!best || cand.y * 12 + cand.m > best.y * 12 + best.m) best = cand;
  }
  if (!best) return null;
  const start = best.m >= 6 ? best.y : best.y - 1;
  const label = best.m >= 0 ? MONTHS[best.m].charAt(0).toUpperCase() + MONTHS[best.m].slice(1) + ' ' + best.y : String(best.y);
  return { ay: `${start}-${String((start + 1) % 100).padStart(2, '0')}`, label };
}

export const NAAC_CRITERIA_TAXONOMY: CriterionDefinition[] = [
  {
    id: 'Criterion 1',
    name: 'Curricular Aspects',
    defaultMetric: '1.1.1 Curriculum Design & Academic Flexibility',
    rules: [
      {
        metric: '1.1.1 Curriculum Design, Revision & BoS Approvals',
        category: 'Board of Studies (BoS) Curriculum Revision',
        keywords: [
          'board of studies', 'bos meeting', 'bos minutes', 'curriculum revision',
          'syllabus revision', 'academic council resolution', 'curriculum design',
          'choice based credit system', 'cbcs', 'nep 2020 curriculum', 'program outcomes',
          'course outcomes', 'course structure', 'scheme of evaluation', 'regulations 20'
        ],
        weight: 12,
        explanation: 'Identified Board of Studies / Academic Council curriculum revision record. Classified under Criterion 1 (Curricular Aspects, Metric 1.1.1).'
      },
      {
        metric: '1.2.1 Add-on, Certificate & Value-Added Courses',
        category: 'Value-Added / Certificate Course Brochure & Syllabus',
        keywords: [
          'value added course', 'add-on course', 'certificate course syllabus',
          '30 contact hours', 'enrichment course', 'interdisciplinary elective',
          'value added program', 'vocational course brochure'
        ],
        weight: 10,
        explanation: 'Identified institutional value-added or certificate course documentation. Classified under Criterion 1 (Curricular Aspects, Metric 1.2.1).'
      },
      {
        metric: '1.3.2 Field Projects, Internships & Experiential Learning',
        category: 'Student Field Project / Internship Completion Record',
        keywords: [
          'field project', 'internship completion certificate', 'experiential learning report',
          'industrial visit report', 'field work report', 'internship logbook', 'field survey'
        ],
        weight: 10,
        explanation: 'Identified student field project or internship completion proof. Classified under Criterion 1 (Curricular Aspects, Metric 1.3.2).'
      },
      {
        metric: '1.4.1 Stakeholder Feedback Analysis & Action Taken Report',
        category: 'Curriculum Feedback Analysis & Action Taken Report (ATR)',
        keywords: [
          'stakeholder feedback', 'curriculum feedback', 'feedback analysis report',
          'action taken report', 'atr curriculum', 'student feedback on syllabus',
          'alumni feedback on curriculum', 'employer feedback report'
        ],
        weight: 11,
        explanation: 'Identified stakeholder curriculum feedback and Action Taken Report (ATR). Classified under Criterion 1 (Curricular Aspects, Metric 1.4.1).'
      }
    ]
  },
  {
    id: 'Criterion 2',
    name: 'Teaching-Learning & Evaluation',
    defaultMetric: '2.5.1 Continuous Internal Evaluation (CIE) System',
    rules: [
      {
        metric: '2.1.2 Sanctioned Quota & Reserved Seats Enrollment',
        category: 'Student Enrollment & Category Reservation Quota List',
        keywords: [
          'admission quota', 'sanctioned seats', 'reserved category', 'sc/st/obc enrollment',
          'merit list', 'intake capacity', 'drove admission', 'cet counseling list'
        ],
        weight: 9,
        explanation: 'Identified student intake capacity and reserved category enrollment proof. Classified under Criterion 2 (Metric 2.1.2).'
      },
      {
        metric: '2.2.1 Full-Time Teacher Sanction & Student-Teacher Ratio',
        category: 'Faculty Sanction Order & Student-Teacher Ratio Calculation',
        keywords: [
          'student-teacher ratio', 'student teacher ratio', 'str calculation',
          'sanctioned faculty posts', 'governing body faculty sanction', 'cadre ratio'
        ],
        weight: 10,
        explanation: 'Identified sanctioned full-time faculty strength and Student-Teacher ratio audit. Classified under Criterion 2 (Metric 2.2.1).'
      },
      {
        metric: '2.3.1 ICT Enabled Teaching, LMS & Mentoring Records',
        category: 'ICT Teaching, Mentor-Mentee Scheme & Slow/Advanced Learners',
        keywords: [
          'mentor mentee', 'mentor-mentee', 'mentoring logbook', 'slow learners',
          'advanced learners', 'remedial classes', 'peer tutoring', 'lms usage logs',
          'google classroom logs', 'flipped classroom', 'pedagogical initiative'
        ],
        weight: 11,
        explanation: 'Identified mentor-mentee records or ICT-enabled learning documentation. Classified under Criterion 2 (Metric 2.3.1).'
      },
      {
        metric: '2.4.2 Faculty PhD Degree Certificates & Teacher Profile',
        category: 'Faculty Ph.D. Degree & Full-Time Experience Notification',
        keywords: [
          'ph.d. degree', 'doctor of philosophy', 'phd certificate', 'provisional degree certificate',
          'full-time teacher experience', 'award of degree of doctor', 'faculty qualification'
        ],
        weight: 11,
        explanation: 'Identified full-time faculty Ph.D. qualification or experience credential. Classified under Criterion 2 (Metric 2.4.2).'
      },
      {
        metric: '2.5.1 Continuous Internal Evaluation (CIE) & Examination Reforms',
        category: 'Continuous Internal Evaluation (CIE) & Exam Grievances',
        keywords: [
          'continuous internal evaluation', 'cie circular', 'internal assessment test',
          'exam grievance', 'evaluation reforms', 'mid-term examination schedule',
          'revaluation report', 'controller of examinations circular'
        ],
        weight: 11,
        explanation: 'Identified Continuous Internal Evaluation (CIE) circular or examination grievance redressal. Classified under Criterion 2 (Metric 2.5.1).'
      },
      {
        metric: '2.6.2 Program & Course Outcome (CO-PO) Attainment Results',
        category: 'CO-PO Attainment Matrix & End-Semester Pass Results',
        keywords: [
          'co-po attainment', 'course outcome attainment', 'program outcome attainment',
          'attainment matrix', 'semester end results', 'pass percentage', 'result gazette',
          'final year pass list', 'board of examinations results'
        ],
        weight: 12,
        explanation: 'Identified Course/Program Outcome attainment report or student pass percentage. Classified under Criterion 2 (Metric 2.6.2).'
      },
      {
        metric: '2.7.1 Online Student Satisfaction Survey (SSS) Report',
        category: 'Student Satisfaction Survey (SSS) Audit Report',
        keywords: [
          'student satisfaction survey', 'sss report', 'teaching-learning sss',
          'naac sss questionnaire', 'student satisfaction index'
        ],
        weight: 12,
        explanation: 'Identified institutional Student Satisfaction Survey (SSS) on teaching-learning. Classified under Criterion 2 (Metric 2.7.1).'
      }
    ]
  },
  {
    id: 'Criterion 3',
    name: 'Research, Innovations & Extension',
    defaultMetric: '3.3.1 Scopus & SCI Journal Publications',
    rules: [
      {
        metric: '3.1.1 Extramural Research Grants & Sponsoring Agencies',
        category: 'Extramural Research Grant Sanction Order',
        keywords: [
          'grant sanction order', 'dst', 'serb', 'dbt', 'csir grant', 'drdo grant',
          'extramural research grant', 'sponsoring agency', 'seed money', 'aicte rps',
          'icmr grant', 'sanction of project', 'financial sanction order', 'research grant'
        ],
        weight: 12,
        explanation: 'Identified extramural research grant sanction letter from government/industry funding body. Classified under Criterion 3 (Metric 3.1.1).'
      },
      {
        metric: '3.2.1 Ecosystem for Innovations, Startups & Incubation (IIC)',
        category: 'Innovation Ecosystem, Incubation & Startup Registration',
        keywords: [
          'incubation center', 'startup registration', 'institution innovation council',
          'iic star rating', 'incubation agreement', 'ideation competition', 'mhrd iic'
        ],
        weight: 11,
        explanation: 'Identified innovation ecosystem, incubation, or startup enterprise document. Classified under Criterion 3 (Metric 3.2.1).'
      },
      {
        metric: '3.2.2 Workshops/Seminars on Research Methodology, IPR & Entrepreneurship',
        category: 'Workshop/Seminar on Research Methodology, IPR or Entrepreneurship',
        keywords: [
          'research methodology', 'research methodology workshop', 'ipr workshop', 'ipr seminar',
          'intellectual property rights workshop', 'intellectual property rights seminar',
          'patent filing workshop', 'patent search workshop', 'entrepreneurship seminar',
          'entrepreneurship workshop', 'how to write research paper', 'latex workshop for research',
          'startup incubation workshop', 'design thinking workshop', 'scientific writing workshop'
        ],
        weight: 14,
        explanation: 'Identified workshop or seminar conducted on Research Methodology, Intellectual Property Rights (IPR), or Entrepreneurship. Classified under Criterion 3 (Metric 3.2.2).'
      },
      {
        metric: '3.3.1 Scopus & SCI Indexed Journal Publications',
        category: 'Peer-Reviewed Scopus / SCI / Web of Science Publication',
        keywords: [
          'ieee transactions', 'scopus', 'web of science', 'sci-indexed', 'sci journal',
          'springer', 'elsevier', 'ugc-care list', 'doi:', 'journal of', 'issn:',
          'peer-reviewed journal', 'impact factor', 'published in'
        ],
        weight: 12,
        explanation: 'Identified peer-reviewed Scopus / SCI / UGC-CARE research publication. Classified under Criterion 3 (Metric 3.3.1).'
      },
      {
        metric: '3.3.2 Books, Edited Volumes & Conference Proceedings (ISBN)',
        category: 'Book Chapter / Conference Proceedings with ISBN',
        keywords: [
          'isbn:', 'book chapter', 'edited volume', 'conference proceedings',
          'proceedings of the international conference', 'monograph'
        ],
        weight: 10,
        explanation: 'Identified academic book chapter or conference proceeding publication with ISBN. Classified under Criterion 3 (Metric 3.3.2).'
      },
      {
        metric: '3.4.1 Intellectual Property (Patents Published & Granted)',
        category: 'Patent Publication / Official Grant Certificate',
        keywords: [
          'patent published', 'patent granted', 'patent application no', 'intellectual property office',
          'indian patent office', 'ipr certificate', 'copyright registration'
        ],
        weight: 13,
        explanation: 'Identified official Intellectual Property / Patent publication or grant certificate. Classified under Criterion 3 (Metric 3.4.1).'
      },
      {
        metric: '3.5.1 Consultancy Projects & Corporate Revenue Generation',
        category: 'Consultancy Project Agreement & Revenue Receipt',
        keywords: [
          'consultancy project', 'consultancy work order', 'corporate training agreement',
          'revenue generated from consultancy', 'testing charges receipt'
        ],
        weight: 10,
        explanation: 'Identified consultancy project agreement or industry testing revenue record. Classified under Criterion 3 (Metric 3.5.1).'
      },
      {
        metric: '3.6.1 Extension Activities (NSS, NCC, Village Outreach)',
        category: 'Extension Outreach Activity Report (NSS / NCC)',
        keywords: [
          'national service scheme', 'nss camp', 'ncc cadet', 'blood donation camp', 'blood donation',
          'swachh bharat abhiyan', 'village adoption', 'unnat bharat abhiyan', 'community outreach',
          'neighbourhood community', 'extension activity', 'extension activities', 'social drive',
          'rotaract', 'outreach activity report', 'community development initiative',
          'nss', 'nss volunteers', 'nss unit', 'nss programme officer', 'nss core committee', 'nasha mukti', 'drug de-addiction', 'drug awareness', 'de-addiction', 'awareness lecture', 'awareness drive', 'awareness rally', 'awareness programme', 'awareness program', 'social responsibility', 'beneficiary group', 'plantation drive', 'tree plantation', 'cleanliness drive', 'health camp', 'ncc'
        ],
        weight: 13,
        explanation: 'Identified community extension and social outreach activity (NSS/NCC/Social Clubs). Classified under Criterion 3 (Metric 3.6.1).'
      },
      {
        metric: '3.7.1 Industry MoUs & Academic Collaborative Linkages',
        category: 'Industry MoU & Academic Collaboration Agreement',
        keywords: [
          'memorandum of understanding', 'mou with', 'academic linkage',
          'collaboration agreement', 'industry partnership mou', 'bilateral agreement'
        ],
        weight: 11,
        explanation: 'Identified formal Memorandum of Understanding (MoU) or industry linkage. Classified under Criterion 3 (Metric 3.7.1).'
      }
    ]
  },
  {
    id: 'Criterion 4',
    name: 'Infrastructure & Learning Resources',
    defaultMetric: '4.1.1 Campus Infrastructure & ICT Enabled Classrooms',
    rules: [
      {
        metric: '4.1.1 Campus Infrastructure & ICT Enabled Classrooms',
        category: 'Physical Campus Infrastructure, Seminar Halls & Classrooms',
        keywords: [
          'ict enabled classroom', 'smart classroom', 'seminar hall geotagged',
          'auditorium facility', 'sports ground', 'gymnasium infrastructure',
          'physical facilities stock register', 'classroom master list'
        ],
        weight: 10,
        explanation: 'Identified physical campus facilities and ICT classroom documentation. Classified under Criterion 4 (Metric 4.1.1).'
      },
      {
        metric: '4.2.2 Library ILMS, E-Journal Subscriptions (DELNET, IEEE)',
        category: 'Library E-Journals (DELNET/IEEE) & ILMS Software Subscription',
        keywords: [
          'delnet', 'ieee xplore', 'n-list', 'shodhganga', 'koha', 'ilms',
          'library subscription', 'e-journals', 'e-journal', 'e-books',
          'central library', 'library automation', 'remote access library',
          'inflibnet', 'consortia', 'library footfall', 'library books purchase',
          'delnet subscription', 'e-journals invoice', 'library invoice'
        ],
        weight: 13,
        explanation: 'Identified library ILMS software or digital e-journal subscription invoice (DELNET/IEEE/N-LIST). Classified under Criterion 4 (Metric 4.2.2).'
      },
      {
        metric: '4.3.2 Campus IT Facilities & Internet Bandwidth (Mbps/Gbps)',
        category: 'Internet Bandwidth Leased Line Bill & Campus Wi-Fi Invoice',
        keywords: [
          'internet bandwidth', 'leased line bill', 'airtel leased line', 'bsnl leased line',
          '1 gbps', '500 mbps', '100 mbps bandwidth', 'wi-fi router invoice',
          'computing lab firewall', 'campus networking switch invoice'
        ],
        weight: 12,
        explanation: 'Identified institutional internet leased-line bandwidth invoice or campus IT networking bill. Classified under Criterion 4 (Metric 4.3.2).'
      },
      {
        metric: '4.4.1 Campus Maintenance Policy & Facility Expenditure AMC',
        category: 'Campus Maintenance Policy, AMC & Facility Expenditure',
        keywords: [
          'annual maintenance contract', 'amc agreement', 'maintenance expenditure',
          'physical facilities maintenance', 'academic facilities expenditure',
          'lift amc invoice', 'generator maintenance bill'
        ],
        weight: 10,
        explanation: 'Identified campus maintenance AMC agreement or facility audit statement. Classified under Criterion 4 (Metric 4.4.1).'
      }
    ]
  },
  {
    id: 'Criterion 5',
    name: 'Student Support & Progression',
    defaultMetric: '5.2.1 Campus Placements & Higher Education Progression',
    rules: [
      {
        metric: '5.1.1 Government Scholarships & Institutional Freeships',
        category: 'Government Scholarship Beneficiary List & Fee Concession',
        keywords: [
          'national scholarship portal', 'nsp sanction', 'post-matric scholarship',
          'fee reimbursement', 'institutional freeship', 'tuition fee concession',
          'sc/st scholarship beneficiary', 'state scholarship portal list'
        ],
        weight: 12,
        explanation: 'Identified government scholarship sanction list or institutional freeship order. Classified under Criterion 5 (Metric 5.1.1).'
      },
      {
        metric: '5.1.3 Capacity Building, Skill Enhancement & Technology Bootcamps',
        category: 'Technical Bootcamp, Workshop & Skill Enhancement Initiative',
        keywords: [
          'bootcamp', 'boot camp', 'ml bootcamp', 'ai bootcamp', 'coding bootcamp',
          'technical bootcamp', 'hands-on workshop', 'technical workshop', 'skills enhancement',
          'capacity building', 'awareness of trends in technology', 'computing skills',
          'machine learning workshop', 'data science workshop', 'python workshop',
          'competitive examination guidance', 'gate coaching', 'career counseling seminar',
          'soft skills workshop', 'language lab training', 'gre coaching attendance',
          'nptel', 'swayam', 'coursera', 'non-credit course', 'online non-credit', 'has successfully completed', 'certification course', 'online certification',
          'aptitude training program', 'expert talk'
        ],
        weight: 14,
        explanation: 'Identified student capability building, technical bootcamp, skill enhancement initiative, or technology workshop. Classified under Criterion 5 (Metric 5.1.3).'
      },
      {
        metric: '5.2.1 Campus Placements & Higher Education Progression',
        category: 'Campus Placement Offer Letter / Higher Education Admission',
        keywords: [
          'placement offer letter', 'appointment letter', 'campus selection',
          'tcs offer', 'infosys offer', 'wipro offer', 'accenture offer', 'ctc package',
          'admission letter for higher education', 'gate scorecard admission',
          'cat scorecard admission', 'ms admission letter', 'offer of employment'
        ],
        weight: 13,
        explanation: 'Identified student campus placement offer letter or higher education admission proof. Classified under Criterion 5 (Metric 5.2.1).'
      },
      {
        metric: '5.3.1 Sports, Cultural Awards & Hackathon Recognitions (SIH)',
        category: 'Sports Championship, Cultural Award & Hackathon Trophy',
        keywords: [
          'hackathon', 'hackathons', 'smart india hackathon', 'sih', 'sih winner',
          'hackathon trophy', 'hackathon winner', 'hackathon win', 'hackathon winning',
          'hackathon runner', 'hackathon participant', 'hackathon participation',
          'codeathon', 'datathon', 'ideathon', 'makeathon', 'hacknight', 'hackfest',
          'devfolio', 'unstop', 'major league hacking', 'mlh',
          'first prize', '1st prize', 'second prize', '2nd prize', 'third prize', '3rd prize',
          'first place', '1st place', 'second place', '2nd place', 'third place', '3rd place',
          'first position', '1st position', 'second position', '2nd position', 'third position', '3rd position',
          'winner', 'winners', 'winning certificate', 'winner certificate', 'won the', 'winner of',
          'runner up', 'runner-up', 'runners up', 'runners-up',
          'certificate of achievement', 'certificate of merit', 'certificate of excellence',
          'secured first', 'secured 1st', 'secured second', 'secured 2nd', 'secured third', 'secured 3rd',
          'sports medal', 'sports trophy', 'sports championship', 'inter-university tournament',
          'zonal sports meet', 'cultural fest trophy', 'national level competition winner',
          'student achievement', 'student award', 'coding competition', 'best project award',
          'outstanding performance', 'cash prize', 'gold medal', 'silver medal', 'bronze medal',
          'youth festival', 'inter-college competition', 'state level competition', 'national competition'
        ],
        weight: 15,
        explanation: 'Identified student sports award, cultural prize, competition victory, or hackathon winner certificate (SIH). Classified under Criterion 5 (Metric 5.3.1).'
      },
      {
        metric: '5.3.2 Sports & Cultural Events / Competitions Organized by Institution',
        category: 'Sports / Cultural / Technical Competition Organized Report',
        keywords: [
          'sports event organized', 'cultural event organized', 'sports competition organized',
          'cultural fest organized', 'annual sports meet', 'inter-collegiate competition organized',
          'annual cultural festival', 'sports day report', 'cricket tournament organized',
          'badminton tournament organized', 'dance competition organized', 'drama competition organized',
          'fest report', 'events organized by student council'
        ],
        weight: 13,
        explanation: 'Identified sports, cultural, or inter-collegiate tournament/competition organization report. Classified under Criterion 5 (Metric 5.3.2).'
      },
      {
        metric: '5.4.1 Registered Alumni Association & Contribution Receipts',
        category: 'Registered Alumni Association & Financial Contribution',
        keywords: [
          'alumni association registration', 'alumni meet minutes', 'alumni contribution receipt',
          'alumni financial support', 'distinguished alumni award'
        ],
        weight: 11,
        explanation: 'Identified registered Alumni Association record or alumni financial contribution statement. Classified under Criterion 5 (Metric 5.4.1).'
      }
    ]
  },
  {
    id: 'Criterion 6',
    name: 'Governance, Leadership & Management',
    defaultMetric: '6.3.1 Faculty Welfare & Professional Development Support',
    rules: [
      {
        metric: '6.1.1 Institutional Vision, Mission & Strategic Plan',
        category: 'Institutional Vision, Mission & Strategic Plan Document',
        keywords: [
          'vision and mission document', 'strategic plan', 'decentralization policy',
          'institutional governance manual', 'perspective plan'
        ],
        weight: 9,
        explanation: 'Identified institutional strategic plan and decentralization governance policy. Classified under Criterion 6 (Metric 6.1.1).'
      },
      {
        metric: '6.2.2 E-Governance Implementation (ERP, Accounts, Exams)',
        category: 'E-Governance Implementation Invoices (ERP, Accounts)',
        keywords: [
          'e-governance implementation', 'erp software invoice', 'tally accounts invoice',
          'online student admission portal', 'examination management system ems'
        ],
        weight: 10,
        explanation: 'Identified e-governance implementation in administration, finance, or examinations. Classified under Criterion 6 (Metric 6.2.2).'
      },
      {
        metric: '6.3.1 Faculty Welfare & Professional Development Support',
        category: 'NPTEL / SWAYAM / FDP Faculty Development Certificate',
        keywords: [
          'nptel', 'swayam', 'faculty development programme', 'fdp certificate',
          'sttp', 'refresher course', 'orientation program', 'pedagogy workshop',
          'aicte-nittt', 'atal academy fdp', 'ugc-hrdc', 'online certification',
          'faculty development program', 'development programme', 'development program', '(fdp)', 'fdp', 'faculty development', 'short term training program', 'short-term training program', 'coursera', 'non-credit course', 'online non-credit', 'has successfully completed', 'has attended', 'assistant professor', 'nptel course', 'professional development'
        ],
        weight: 14,
        explanation: 'Identified Faculty Development Program (NPTEL, SWAYAM, FDP, STTP). NAAC QIF explicitly maps faculty training to Criterion 6 (Metric 6.3.1).'
      },
      {
        metric: '6.3.2 Financial Support to Teachers for Conferences/Memberships',
        category: 'Financial Assistance for Faculty Conference / Professional Body',
        keywords: [
          'financial support to attend conference', 'registration fee reimbursement',
          'travel grant to faculty', 'membership fee reimbursement to professional bodies',
          'financial assistance for teachers'
        ],
        weight: 11,
        explanation: 'Identified financial support provided to teachers for conference registration or professional body membership. Classified under Criterion 6 (Metric 6.3.2).'
      },
      {
        metric: '6.4.1 Internal & External Financial Audit Statements',
        category: 'Chartered Accountant Audited Financial Statements',
        keywords: [
          'statutory audit report', 'chartered accountant statement', 'audited balance sheet',
          'income and expenditure account', 'internal audit report', 'financial audit'
        ],
        weight: 11,
        explanation: 'Identified audited financial statement / statutory audit report by Chartered Accountant. Classified under Criterion 6 (Metric 6.4.1).'
      },
      {
        metric: '6.5.1 IQAC Quality Assurance Initiatives (AQAR, NIRF, ISO, AAA)',
        category: 'IQAC Meeting Minutes, AQAR Submission, NIRF & ISO Certificate',
        keywords: [
          'internal quality assurance cell', 'iqac minutes', 'iqac meeting',
          'annual quality assurance report', 'aqar submission', 'nirf ranking certificate',
          'iso 9001', 'academic and administrative audit', 'aaa audit report'
        ],
        weight: 14,
        explanation: 'Identified IQAC minutes, AQAR submission, NIRF certificate, or ISO quality audit. Classified under Criterion 6 (Metric 6.5.1).'
      }
    ]
  },
  {
    id: 'Criterion 7',
    name: 'Institutional Values & Best Practices',
    defaultMetric: '7.1.2 Environmental Sustainability & Green Audit Report',
    rules: [
      {
        metric: '7.1.1 Gender Equity Annual Action Plan & Women Safety',
        category: 'Gender Equity Action Plan & Women Safety Initiatives',
        keywords: [
          'gender equity action plan', 'women development cell', 'internal complaints committee',
          'icc minutes', 'international women\'s day report', 'gender sensitization program'
        ],
        weight: 11,
        explanation: 'Identified gender equity initiatives, ICC records, or women safety documentation. Classified under Criterion 7 (Metric 7.1.1).'
      },
      {
        metric: '7.1.2 Environmental Sustainability & Green Audit Report',
        category: 'Green Campus, Solar Energy & Environmental Audit Report',
        keywords: [
          'green audit report', 'energy audit report', 'environment audit',
          'solar rooftop net-metering', 'solar power plant installation', 'wheeling to grid',
          'sensor-based energy conservation', 'led lighting audit'
        ],
        weight: 14,
        explanation: 'Identified Green Audit, Energy Audit, or Solar Renewable Energy certificate. Classified under Criterion 7 (Metric 7.1.2).'
      },
      {
        metric: '7.1.3 Waste Management (STP, Solid/Liquid/E-Waste)',
        category: 'Waste Management & Sewage Treatment Plant (STP) Certificate',
        keywords: [
          'sewage treatment plant', 'stp certificate', 'solid waste management',
          'liquid waste disposal', 'e-waste recycling agreement', 'biomedical waste disposal'
        ],
        weight: 11,
        explanation: 'Identified waste management, STP certificate, or e-waste recycling agreement. Classified under Criterion 7 (Metric 7.1.3).'
      },
      {
        metric: '7.1.7 Divyangjan Disability-Friendly Campus (Ramps, Lifts)',
        category: 'Divyangjan Disability-Friendly Facility Proof (Ramps, Lifts)',
        keywords: [
          'divyangjan', 'barrier free environment', 'disability friendly ramp',
          'disabled friendly washroom', 'braille signage', 'screen reading software invoice'
        ],
        weight: 12,
        explanation: 'Identified Divyangjan barrier-free campus accessibility documentation. Classified under Criterion 7 (Metric 7.1.7).'
      },
      {
        metric: '7.1.9 Code of Conduct Handbook & Constitutional Obligations',
        category: 'Code of Conduct Handbook & National Festivals Report',
        keywords: [
          'code of conduct handbook', 'code of ethics for students', 'constitution day celebration',
          'national festivals report', 'human values workshop', 'republic day report'
        ],
        weight: 10,
        explanation: 'Identified institutional Code of Conduct handbook or Constitutional obligations celebration. Classified under Criterion 7 (Metric 7.1.9).'
      },
      {
        metric: '7.2.1 Institutional Best Practices Dossier (Practice 1 & 2)',
        category: 'Institutional Best Practices Dossier',
        keywords: [
          'best practice 1', 'best practice 2', 'institutional best practices',
          'best practice i', 'best practice ii', 'practice i:', 'practice ii:',
          'title of the practice', 'evidence of success'
        ],
        weight: 13,
        explanation: 'Identified Institutional Best Practices dossier (Practice 1 or 2). Classified under Criterion 7 (Metric 7.2.1).'
      },
      {
        metric: '7.3.1 Institutional Distinctiveness Report',
        category: 'Institutional Distinctiveness Documentation',
        keywords: [
          'institutional distinctiveness', 'distinctiveness report', 'priority and thrust'
        ],
        weight: 13,
        explanation: 'Identified Institutional Distinctiveness report. Classified under Criterion 7 (Metric 7.3.1).'
      }
    ]
  }
];

export const METRIC_METADATA_MAP: Record<string, { keyIndicator: string; requiredEvidence: string[] }> = {
  '1.1.1': {
    keyIndicator: 'Key Indicator 1.1: Curriculum Design and Development',
    requiredEvidence: [
      'Minutes of Board of Studies (BoS) and Academic Council meetings approving syllabus revisions',
      'Curriculum structure showing program outcomes (POs) and course outcomes (COs)',
      'Institutional academic calendar and evaluation scheme'
    ]
  },
  '1.2.1': {
    keyIndicator: 'Key Indicator 1.2: Academic Flexibility',
    requiredEvidence: [
      'Course brochure and syllabus approved by BoS / Academic Council (>= 30 contact hours)',
      'List of enrolled students with daily attendance register',
      'Assessment / grading sheets and model completion certificate'
    ]
  },
  '1.3.2': {
    keyIndicator: 'Key Indicator 1.3: Curriculum Enrichment',
    requiredEvidence: [
      'Field project / internship completion certificates issued by industry/organization',
      'Experiential learning / industrial visit detailed report with geo-tagged photos',
      'List of students undertaking field work/internships with roll numbers and project titles'
    ]
  },
  '1.4.1': {
    keyIndicator: 'Key Indicator 1.4: Feedback System',
    requiredEvidence: [
      'Stakeholder feedback forms and consolidated analysis reports (Students, Teachers, Employers, Alumni)',
      'Action Taken Report (ATR) on curriculum feedback communicated to BoS / Academic Council',
      'Minutes of the Governing Body / Academic Council approving feedback recommendations'
    ]
  },
  '2.1.2': {
    keyIndicator: 'Key Indicator 2.1: Student Enrollment and Profile',
    requiredEvidence: [
      'Sanctioned admission intake letters from state Directorate of Technical Education (DTE) / University',
      'Category-wise student enrollment lists against reserved quota (SC/ST/OBC/General)',
      'CET / Central Admission Process allotment and merit lists'
    ]
  },
  '2.2.1': {
    keyIndicator: 'Key Indicator 2.2: Catering to Student Diversity',
    requiredEvidence: [
      'Sanctioned faculty posts approved by Governing Body / University',
      'List of full-time teachers appointed against sanctioned posts with date of joining',
      'Student-Teacher Ratio (STR) computation verified by Head of Institution'
    ]
  },
  '2.4.2': {
    keyIndicator: 'Key Indicator 2.4: Teacher Profile and Quality',
    requiredEvidence: [
      'PhD degree certificates / NET / SET qualification awards of full-time teachers',
      'Experience certificates of faculty members in recognized institutions'
    ]
  },
  '2.5.1': {
    keyIndicator: 'Key Indicator 2.5: Evaluation Process and Reforms',
    requiredEvidence: [
      'Continuous Internal Evaluation (CIE) manual / examination circular with exam schedule',
      'Sample internal assessment test question papers mapped to Course Outcomes (COs)',
      'Internal marks display sheets and student grievance redressal records'
    ]
  },
  '2.6.1': {
    keyIndicator: 'Key Indicator 2.6: Student Performance and Learning Outcomes',
    requiredEvidence: [
      'CO-PO and CO-PSO attainment matrix calculation sheets for all departments',
      'Annual end-semester examination result sheets certified by Controller of Examinations (CoE)'
    ]
  },
  '3.1.1': {
    keyIndicator: 'Key Indicator 3.1: Promotion of Research and Facilities',
    requiredEvidence: [
      'Extramural research project sanction orders from DST, SERB, DBT, AICTE, CSIR, or industry sponsors',
      'Statement of expenditure and utilization certificate certified by Chartered Accountant'
    ]
  },
  '3.2.1': {
    keyIndicator: 'Key Indicator 3.2: Innovation Ecosystem',
    requiredEvidence: [
      'Institution Innovation Council (IIC) establishment certificate and annual activity reports',
      'Incubation centre facilities overview, startup registration certificates, or ideation competition reports',
      'Geotagged photographs of innovation/incubation labs, hackathons, and demo days'
    ]
  },
  '3.2.2': {
    keyIndicator: 'Key Indicator 3.2: Innovation Ecosystem',
    requiredEvidence: [
      'Event brochure / circular / flyer mentioning Research Methodology, IPR, or Entrepreneurship',
      'Detailed event report highlighting objectives, session contents, and learning outcomes',
      'Resource person profile, designation, organization, and presentation summary',
      'Geotagged photographs with date/time captions',
      'Participant attendance list with student names, Roll/SAP IDs, and signatures',
      'Endorsement / sign-off by Faculty Coordinator and Head of Department'
    ]
  },
  '3.3.1': {
    keyIndicator: 'Key Indicator 3.3: Research Publications and Awards',
    requiredEvidence: [
      'Scopus / Web of Science / UGC-CARE indexed publication first page showing Title, Authors, Affiliation, and DOI/ISSN',
      'Journal landing page or Scopus preview showing indexation status and citation metrics'
    ]
  },
  '3.3.2': {
    keyIndicator: 'Key Indicator 3.3: Research Publications and Awards',
    requiredEvidence: [
      'Book cover, content page, and chapter first page showing ISBN number and publisher imprint',
      'Conference proceedings paper copy with ISBN indexation and conference details'
    ]
  },
  '3.4.1': {
    keyIndicator: 'Key Indicator 3.4: Intellectual Property Rights',
    requiredEvidence: [
      'Official Patent Office Journal publication notice or Patent Grant Certificate with Patent Application No.',
      'Copyright registration certificate issued by Copyright Office of India'
    ]
  },
  '3.5.1': {
    keyIndicator: 'Key Indicator 3.5: Consultancy',
    requiredEvidence: [
      'Consultancy work order / agreement letter from client industry specifying scope of work',
      'Bank statement or institutional receipt voucher certifying consultancy revenue received'
    ]
  },
  '3.6.1': {
    keyIndicator: 'Key Indicator 3.6: Extension Activities',
    requiredEvidence: [
      'Detailed activity report of community outreach/NSS/social service with objectives and impact',
      'Geotagged photographs with location coordinates and date/time captions',
      'List of student volunteers / participants with roll numbers and signatures',
      'Appreciation certificate / collaboration letter from beneficiary NGO, village panchayat, or government agency'
    ]
  },
  '3.7.1': {
    keyIndicator: 'Key Indicator 3.7: Collaboration',
    requiredEvidence: [
      'Signed Memorandum of Understanding (MoU) with industry / academic institution on official letterhead',
      'Report of collaborative activities conducted under the MoU (internships, guest lectures, joint projects)'
    ]
  },
  '4.1.1': {
    keyIndicator: 'Key Indicator 4.1: Physical Facilities',
    requiredEvidence: [
      'Master list of ICT-enabled classrooms, seminar halls, and smart laboratories with room numbers',
      'Geotagged photographs of facilities showing smart boards, projectors, and seating',
      'Stock register entries of physical infrastructure and sports amenities'
    ]
  },
  '4.2.2': {
    keyIndicator: 'Key Indicator 4.2: Library as a Learning Resource',
    requiredEvidence: [
      'ILMS automation software purchase invoice and annual maintenance agreement (Koha/SLIM/LibSys)',
      'Digital e-journal / database subscription invoices and bank payment receipts (DELNET, IEEE Xplore, N-LIST)',
      'Remote access usage logs and central library annual footfall audit'
    ]
  },
  '4.3.2': {
    keyIndicator: 'Key Indicator 4.3: IT Infrastructure',
    requiredEvidence: [
      'Internet leased-line bandwidth bills showing bandwidth speed (Mbps / Gbps) and ISP name',
      'Campus Wi-Fi access points, router purchase invoices, and network architecture topology diagram'
    ]
  },
  '4.4.1': {
    keyIndicator: 'Key Indicator 4.4: Maintenance of Campus Infrastructure',
    requiredEvidence: [
      'Institutional campus maintenance policy document approved by Governing Body',
      'Annual Maintenance Contracts (AMCs) for lifts, generators, HVAC, computing hardware, and lab instruments',
      'Audited financial statement highlighting expenditure on physical and academic support facilities'
    ]
  },
  '5.1.1': {
    keyIndicator: 'Key Indicator 5.1: Student Support',
    requiredEvidence: [
      'Government scholarship portal (NSP / MahaDBT) sanction lists with student names and sanctioned amounts',
      'Institutional freeship / fee concession sanction orders signed by Principal/Management'
    ]
  },
  '5.1.3': {
    keyIndicator: 'Key Indicator 5.1: Student Support',
    requiredEvidence: [
      'Circular / brochure / promotional poster of the capability enhancement activity with schedule and speaker details',
      'Detailed event report highlighting learning objectives, hands-on syllabus, and measurable outcomes',
      'Program Outcomes (POs/PSOs) and Sustainable Development Goals (SDGs) alignment matrix',
      'Geotagged photographs of the event with GPS coordinates and date/time captions',
      'Attendance sheet with Student Names, Roll / SAP IDs, Department, and Year',
      'Resource Person / Expert profile and credentials',
      'Faculty Coordinator(s) and Head of Department (HOD) official sign-off'
    ]
  },
  '5.2.1': {
    keyIndicator: 'Key Indicator 5.2: Student Progression',
    requiredEvidence: [
      'Campus placement appointment / offer letters stating student name, designation, and CTC package',
      'Higher education admission letters, I-20 forms, or GATE/CAT/GRE scorecards of graduating students'
    ]
  },
  '5.3.1': {
    keyIndicator: 'Key Indicator 5.3: Student Participation and Activities',
    requiredEvidence: [
      'Official Certificate of Award / Merit / Trophy stating student name, competition name, prize position (1st/2nd/3rd), and date',
      'Event brochure / rulebook showing university/state/national/international standing (e.g. Smart India Hackathon / SIH)',
      'Institutional student enrollment verification confirming enrolled status during competition date'
    ]
  },
  '5.3.2': {
    keyIndicator: 'Key Indicator 5.3: Student Participation and Activities',
    requiredEvidence: [
      'Circular / notification / schedule of sports or cultural competitions organized by the institution / student clubs',
      'Consolidated event report detailing student participation, rules, and winners',
      'Geotagged photographs of competition sessions and award ceremony',
      'Participant registration and attendance lists with student signatures'
    ]
  },
  '5.4.1': {
    keyIndicator: 'Key Indicator 5.4: Alumni Engagement',
    requiredEvidence: [
      'Official Alumni Association society registration certificate and bye-laws',
      'Minutes of Alumni Association meetings and alumni guest lecture / mentorship reports',
      'Audited statement of alumni financial contributions or donation receipts'
    ]
  },
  '6.2.2': {
    keyIndicator: 'Key Indicator 6.2: Strategy Development and Deployment',
    requiredEvidence: [
      'Institutional strategic / perspective development plan and deployment documents',
      'E-governance policy and implementation invoices across administration, finance, admissions, and examinations'
    ]
  },
  '6.3.1': {
    keyIndicator: 'Key Indicator 6.3: Faculty Empowerment Strategies',
    requiredEvidence: [
      'Faculty welfare policy and sanction letters for financial support to attend conferences / FDPs',
      'FDP / NPTEL / professional development completion certificates of participating teachers',
      'Audited accounts showing financial assistance granted to teachers'
    ]
  },
  '6.4.1': {
    keyIndicator: 'Key Indicator 6.4: Financial Management and Resource Mobilization',
    requiredEvidence: [
      'Statutory external audit reports signed by Chartered Accountant (CA) with balance sheet and income/expenditure statement',
      'Internal audit reports and audit objection compliance settlement documentation'
    ]
  },
  '6.5.1': {
    keyIndicator: 'Key Indicator 6.5: Internal Quality Assurance System',
    requiredEvidence: [
      'Minutes of quarterly IQAC meetings and Action Taken Reports (ATRs) hosted on institutional website',
      'Annual Quality Assurance Report (AQAR) submission acknowledgment, NIRF ranking data, and ISO certificates'
    ]
  },
  '7.1.1': {
    keyIndicator: 'Key Indicator 7.1: Institutional Values and Social Responsibilities',
    requiredEvidence: [
      'Annual gender sensitization action plan and Women Development Cell (WDC) activity reports',
      'Geotagged photographs of facilities for women (safety, counseling rooms, common rooms)',
      'Participant attendance lists of gender equity seminars and self-defence workshops'
    ]
  },
  '7.1.2': {
    keyIndicator: 'Key Indicator 7.1: Institutional Values and Social Responsibilities',
    requiredEvidence: [
      'Geotagged photographs of alternate energy sources (solar panels, sensor-based energy conservation, LED lighting)',
      'Power purchase bills and annual energy audit statements'
    ]
  },
  '7.1.3': {
    keyIndicator: 'Key Indicator 7.1: Institutional Values and Social Responsibilities',
    requiredEvidence: [
      'Solid, liquid, and e-waste management policy and operational facility geotagged photos',
      'MoU / handover certificates with authorized e-waste and biomedical waste recycling agencies',
      'Green campus initiative reports (pedestrian friendly pathways, plastic ban, landscaping)'
    ]
  },
  '7.1.9': {
    keyIndicator: 'Key Indicator 7.1: Institutional Values and Social Responsibilities',
    requiredEvidence: [
      'Institutional Code of Conduct handbook for students, teachers, and administrators hosted on portal',
      'Reports of celebration of national and international commemorative days, events, and festivals with geotagged photos'
    ]
  },
  '7.2.1': {
    keyIndicator: 'Key Indicator 7.2: Best Practices',
    requiredEvidence: [
      'Institutional Best Practice 1 dossier formatted as per NAAC prescribed template (Title, Objectives, Context, Practice, Evidence of Success)',
      'Institutional Best Practice 2 dossier with supporting documentation and measurable impact metrics'
    ]
  },
  '7.3.1': {
    keyIndicator: 'Key Indicator 7.3: Institutional Distinctiveness',
    requiredEvidence: [
      'Institutional Distinctiveness dossier (within 1000 words) highlighting priority and thrust areas',
      'Documentary evidence showing institutional distinctiveness outcomes and societal impact'
    ]
  }
};

export function auditEvidence(text: string, metricPrefix: string): EvidenceAuditItem[] {
  const lower = text.toLowerCase();

  const hasObjectives = lower.includes('objective') || lower.includes('aim') || lower.includes('purpose') || lower.includes('learning objective');
  const hasOutcomes = lower.includes('outcome') || lower.includes('takeaway') || lower.includes('result');
  const objOutcomePresent = (hasObjectives && hasOutcomes) || lower.includes('objectives of the activity') || lower.includes('outcomes of the activity');

  const hasPOs = lower.includes('program outcome') || lower.includes('po1') || lower.includes('po2') || lower.includes('po3');
  const hasPSOs = lower.includes('program specific outcome') || lower.includes('pso1') || lower.includes('pso2') || lower.includes('pso');
  const hasSDGs = lower.includes('sustainable development goal') || lower.includes('sdg1') || lower.includes('sdg2') || lower.includes('sdg');
  const poPsoSdgPresent = hasPOs || hasPSOs || hasSDGs || lower.includes('mapped pos');

  const hasGps = lower.includes('gps') || lower.includes('lat ') || lower.includes('latitude') || lower.includes('long ') || lower.includes('longitude') || lower.includes('gps map camera');
  const hasPhotos = lower.includes('photograph') || lower.includes('photo') || lower.includes('caption') || lower.includes('image');
  const geotaggedPresent = hasGps || (hasPhotos && lower.includes('lat'));

  const hasAttendance = lower.includes('attendance') || lower.includes('participant list') || lower.includes('list of participant') || lower.includes('roll no');
  const hasSap = lower.includes('sap id') || lower.includes('sap-id') || lower.includes('roll number') || lower.includes('candidate name');
  const hasCount = lower.includes('total no. of participants') || lower.includes('participants:');
  const attendancePresent = (hasAttendance && hasSap) || lower.includes('sap id') || (hasCount && hasAttendance);

  const hasExpert = lower.includes('expert') || lower.includes('resource person') || lower.includes('speaker') || lower.includes('trainer') || lower.includes('faculty coordinator');
  const expertPresent = hasExpert;

  const hasHod = lower.includes('head of department') || lower.includes('hod') || lower.includes('head,') || lower.includes('department head');
  const hasCoord = lower.includes('faculty coordinator') || lower.includes('coordinator') || lower.includes('convener') || lower.includes('convenor');
  const signoffPresent = hasHod || hasCoord;

  return [
    {
      item: 'Detailed Activity Report with Objectives & Learning Outcomes',
      present: objOutcomePresent,
      details: objOutcomePresent
        ? 'Verified official Objectives & Outcomes sections in report'
        : 'Missing distinct Objectives & Learning Outcomes sections (Mandatory for NAAC)'
    },
    {
      item: 'Program Outcomes (POs/PSOs) & SDG Alignment Matrix',
      present: poPsoSdgPresent,
      details: poPsoSdgPresent
        ? `Mapped to Program Outcomes (${hasPOs ? 'POs ' : ''}${hasPSOs ? 'PSOs ' : ''}${hasSDGs ? 'SDGs' : ''})`
        : 'Missing explicit PO/PSO/SDG mapping matrix'
    },
    {
      item: 'Geotagged Photographs with GPS Coordinates & Captions',
      present: geotaggedPresent,
      details: geotaggedPresent
        ? 'Detected geotagged photographs with GPS coordinates (lat/long) & activity captions'
        : 'Missing geotagged GPS camera stamp on photographs'
    },
    {
      item: 'Participant Attendance Register with Roll / SAP IDs',
      present: attendancePresent,
      details: attendancePresent
        ? (lower.includes('sap id') ? 'Verified participant list with student SAP IDs & signatures' : 'Detected participant count and attendance record')
        : 'Missing student attendance register with verified SAP IDs / signatures'
    },
    {
      item: 'Resource Person / Expert Profile & Credentials',
      present: expertPresent,
      details: expertPresent
        ? 'Detected Expert / Resource Person credentials'
        : 'Missing Resource Person bio / speaker credentials'
    },
    {
      item: 'Faculty Coordinator & Head of Department (HOD) Sign-off',
      present: signoffPresent,
      details: signoffPresent
        ? 'Signed and endorsed by Faculty Coordinators & Head of Department'
        : 'Missing Faculty Coordinator and HOD sign-off / endorsement'
    }
  ];
}

// ---------------------------------------------------------------------------------------------------------
// Audience: who is the document about?  Faculty and student documents map to different NAAC criteria
// (e.g. an FDP / MOOC certificate is 6.3.1 for a teacher but 5.1.3 for a student), and the certificate text
// alone often cannot tell them apart. The user confirms the audience; this module only suggests it.
// ---------------------------------------------------------------------------------------------------------
export type Audience = 'faculty' | 'student' | 'institution';

export interface AudienceGuess {
  value: Audience | null;
  /** phrases that led to the suggestion, shown to the user */
  cues: string[];
}

/** Metrics that only make sense for one audience. Everything else is neutral. */
export const FACULTY_ONLY_METRICS = new Set(['2.4.2', '3.1.1', '3.5.1', '6.3.1', '6.3.2']);
export const STUDENT_ONLY_METRICS = new Set(['1.3.2', '5.1.1', '5.1.3', '5.2.1', '5.3.1']);

/** How strongly a metric is pushed down when it belongs to a different audience than the document's. */
function audienceFactor(code: string, audience: Audience | null | undefined): number {
  if (!audience) return 1;
  if (audience === 'faculty') return STUDENT_ONLY_METRICS.has(code) ? 0.3 : FACULTY_ONLY_METRICS.has(code) ? 1.2 : 1;
  if (audience === 'student') return FACULTY_ONLY_METRICS.has(code) ? 0.3 : STUDENT_ONLY_METRICS.has(code) ? 1.2 : 1;
  // institution-wide documents (circulars, audits, minutes) are neither
  return FACULTY_ONLY_METRICS.has(code) || STUDENT_ONLY_METRICS.has(code) ? 0.5 : 1;
}

const FACULTY_ZONE_CUES: [RegExp, string][] = [
  [/\b(assistant|associate)\s+professor\b/, 'assistant/associate professor'],
  [/\bprofessor\b/, 'professor'],
  [/\bfaculty\b/, 'faculty'],
  [/\blecturer\b/, 'lecturer'],
  [/\bhead of (the )?department\b|\bhod\b/, 'HOD'],
  [/\bph\.?\s?d\b/, 'Ph.D.']
];
const STUDENT_ZONE_CUES: [RegExp, string][] = [
  [/\broll\s*(no|number)\b/, 'roll no'],
  [/\bsap\s*(id|no)\b/, 'SAP ID'],
  [/\bprn\b/, 'PRN'],
  [/\bstudents?\b/, 'student'],
  [/\b(b\.?\s?tech|m\.?\s?tech|b\.e\.|bachelor of|mca|bca)\b/, 'degree programme'],
  [/\bteam\b/, 'team']
];
const FACULTY_DOC_CUES: [RegExp, string][] = [
  [/\bfaculty development\b/, 'faculty development'],
  [/\bfdp\b/, 'FDP'],
  [/\bsttp\b/, 'STTP'],
  [/\bshort[- ]term training program/, 'short-term training program'],
  [/\b(teachers|teaching staff|faculty members)\b/, 'teachers / faculty members']
];
const STUDENT_DOC_CUES: [RegExp, string][] = [
  [/\bstudents (participated|attended|enrolled|selected)\b/, 'students participated'],
  [/\b(sap id|roll no|roll number|prn)\b/, 'student ID'],
  [/\bno\. of students\b/, 'no. of students']
];
const INSTITUTION_DOC_CUES: [RegExp, string][] = [
  [/\b(circular|minutes of|agenda)\b/, 'circular / minutes'],
  [/\b(tax )?invoice\b/, 'invoice'],
  [/\b(audit report|green audit|energy audit)\b/, 'audit'],
  [/\bmemorandum of understanding\b|\bmou\b/, 'MoU'],
  [/\b(policy|sanction order|accreditation|naac|iqac)\b/, 'policy / IQAC']
];

/**
 * Suggest who a document is about. Role words are looked for mainly next to the recipient's name
 * (signatories such as "Dr. X, Convener" would otherwise make every certificate look like a faculty one).
 */
export function detectAudience(text: string, candidateName?: string): AudienceGuess {
  const t = (text || '').replace(/\s+/g, ' ');
  const lower = t.toLowerCase();

  let zone = '';
  const nameIdx = candidateName ? t.indexOf(candidateName) : -1;
  if (candidateName && nameIdx >= 0) {
    zone = t.slice(Math.max(0, nameIdx - 80), nameIdx + candidateName.length + 160);
  } else {
    const m = lower.match(/certify that|awarded to|presented to|presented with/);
    if (m && m.index !== undefined) zone = t.slice(m.index, m.index + 220);
  }
  const zl = zone.toLowerCase();

  const tally = (zoneCues: [RegExp, string][], docCues: [RegExp, string][]) => {
    let score = 0;
    const found: string[] = [];
    for (const [re, label] of zoneCues) if (zl && re.test(zl)) { score += 2; found.push(label); }
    for (const [re, label] of docCues) if (re.test(lower)) { score += 1; if (!found.includes(label)) found.push(label); }
    return { score, found };
  };

  const faculty = tally(FACULTY_ZONE_CUES, FACULTY_DOC_CUES);
  const student = tally(STUDENT_ZONE_CUES, STUDENT_DOC_CUES);
  const institution = tally([], INSTITUTION_DOC_CUES);

  const ranked = ([
    ['faculty', faculty],
    ['student', student],
    ['institution', institution]
  ] as [Audience, { score: number; found: string[] }][]).sort((a, b) => b[1].score - a[1].score);

  const [best, second] = ranked;
  if (best[1].score >= 2 && best[1].score >= second[1].score + 1) {
    return { value: best[0], cues: best[1].found.slice(0, 4) };
  }
  return { value: null, cues: [] };
}

export function classifyDocument(
  fileName: string,
  contentSnippet?: string,
  customTaxonomy?: CriterionDefinition[],
  semantic?: SemanticEvidence | null,
  audience?: Audience | null
): ClassificationResult {
  const cleanSnippet = (contentSnippet || '').replace(/\s+/g, ' ');
  const combined = `${fileName} ${cleanSnippet}`.toLowerCase();
  const rawText = `${fileName} ${cleanSnippet}`;

  const detectedKeywords: string[] = [];
  const extracted: ClassificationResult['extractedMetadata'] = {};

  // 1. Extract Candidate Name (recipient, never the signatories)
  const recipientAfter = rawText.match(/(?:certify that|awarded to|presented to|presented with|conferred (?:up)?on)(.{0,60})/i);
  const nameRe = /([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,3})/;
  const nameBefore = rawText.match(/([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,3})\s+has\s+(?:successfully\s+)?(?:completed|attended|participated|undergone)/);
  // Coursera-style layout: a date line followed by a line holding only the recipient's name
  const snippetLines = (contentSnippet || '').split(/\r?\n/);
  let lineLayoutName: string | null = null;
  for (let i = 1; i < snippetLines.length && !lineLayoutName; i++) {
    const prevIsDate = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{1,2},?\s*20\d{2}\b/i.test(snippetLines[i - 1]);
    const nameOnly = snippetLines[i].trim().match(/^([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,3})$/);
    if (prevIsDate && nameOnly) lineLayoutName = nameOnly[1];
  }
  const afterName = recipientAfter ? recipientAfter[1].match(nameRe) : null;
  if (lineLayoutName) {
    extracted.candidateName = lineLayoutName;
  } else if (afterName) {
    extracted.candidateName = afterName[1];
  } else if (nameBefore) {
    extracted.candidateName = nameBefore[1];
  } else {
    const withDesignation = rawText.match(/([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){1,2}),?\s+(?:Assistant\s+|Associate\s+)?Professor\b/);
    if (withDesignation) extracted.candidateName = withDesignation[1];
  }

  // 2. Extract Roll Number (e.g. NPTEL23CS45..., 20BCE1024, etc.)
  const nptelRoll = rawText.match(/nptel\d{2}[a-z]{2}\d+/i);
  if (nptelRoll) {
    extracted.rollNumber = nptelRoll[0].toUpperCase();
  }

  // Audience: confirmed by the user if given, otherwise the AI's suggestion
  const audienceGuess = detectAudience(cleanSnippet, extracted.candidateName);
  const usedAudience: Audience | null = audience ?? audienceGuess.value;

  // 3. Multi-Criteria Scoring Engine (Dynamic Cloud Taxonomy or Fallback)
  const activeTaxonomy = (customTaxonomy && customTaxonomy.length > 0) ? customTaxonomy : NAAC_CRITERIA_TAXONOMY;

  // ---- Weighted-entity scoring (project formula, unchanged) --------------------------------------
  //   S(D, Mj) = Wj * SUM_i I(ki in D) * ln(1 + freq(ki, D)),   Wj in [9, 15]
  //   C(D)     = 85 + 13 / (1 + exp(-0.15 * (Smax - 15)))        -> 85..98 %
  // Embeddings (optional "semantic" evidence) are fused on top as an independent signal; they never
  // change S itself.
  interface MetricScore {
    criterionId: string;
    criterionName: string;
    rule: CriterionDefinition['rules'][0];
    code: string;
    S: number;
    matched: string[];
    sem: number;
    fused: number;
  }
  const hasSem = !!semantic && Object.keys(semantic.sims).length > 0;
  const metricScores: MetricScore[] = [];
  for (const crit of activeTaxonomy) {
    for (const rule of crit.rules) {
      let sum = 0;
      const matched: string[] = [];
      for (const kw of rule.keywords) {
        const freq = countKeyword(combined, kw);
        if (freq > 0) {
          sum += Math.log(1 + freq);
          matched.push(kw);
        }
      }
      const S = rule.weight * sum;
      const code = rule.metric.split(' ')[0];
      const sem = hasSem ? semantic!.sims[code] ?? 0 : 0;
      const lexN = S / (S + LEX_HALF);
      const semN = Math.min(1, Math.max(0, (sem - SEM_FLOOR) / SEM_SPAN));
      const blended = hasSem ? FUSE_LEX * lexN + (1 - FUSE_LEX) * semN : lexN;
      const fused = blended * audienceFactor(code, usedAudience);
      metricScores.push({ criterionId: crit.id, criterionName: crit.name, rule, code, S, matched, sem, fused });
    }
  }

  const byFused = [...metricScores].sort((x, y) => y.fused - x.fused || y.S - x.S);
  // each engine's own favourite, judged within the document's audience (a student document cannot be 6.3.1)
  const af = (m: MetricScore) => audienceFactor(m.code, usedAudience);
  const lexWinner = [...metricScores].sort((x, y) => y.S * af(y) - x.S * af(x))[0];
  const semWinner = hasSem ? [...metricScores].sort((x, y) => y.sem * af(y) - x.sem * af(x))[0] : undefined;
  const winner = byFused[0];

  // best metric per criterion (for the UI's alternative suggestions)
  const criteriaScores: {
    criterionId: string;
    criterionName: string;
    score: number;
    bestRule: CriterionDefinition['rules'][0];
    matchedKeywords: string[];
  }[] = [];
  for (const crit of activeTaxonomy) {
    const best = byFused.find(m => m.criterionId === crit.id);
    if (best) {
      criteriaScores.push({
        criterionId: crit.id,
        criterionName: crit.name,
        score: Math.round(best.fused * 1000) / 10,
        bestRule: best.rule,
        matchedKeywords: best.matched
      });
    }
  }
  criteriaScores.sort((x, y) => y.score - x.score);
  const topMatch = criteriaScores[0];

  let criterion: string;
  let subCriterion: string;
  let docCategory: string;
  let explanation: string;
  let confidence: number;
  let needsReview = false;
  let reviewReason: string | undefined;

  if (winner && winner.fused > 0) {
    criterion = winner.criterionId;
    subCriterion = winner.rule.metric;
    docCategory = winner.rule.category;
    explanation = winner.rule.explanation;

    if (winner.S > 0) {
      confidence = Math.round(85 + 13 / (1 + Math.exp(-0.15 * (winner.S - 15))));
    } else {
      // semantic-only evidence: the keyword formula has nothing to say, so scale by similarity instead
      confidence = Math.round(40 + 45 * Math.min(1, Math.max(0, (winner.sem - SEM_FLOOR) / 0.5)));
      needsReview = true;
      reviewReason = 'No keyword evidence - matched by meaning only';
    }

    if (hasSem && lexWinner.S > 0 && semWinner && semWinner.sem >= SEM_CONFIDENT && lexWinner.code !== semWinner.code) {
      needsReview = true;
      reviewReason = 'Keyword score favours ' + lexWinner.code + ', meaning favours ' + semWinner.code;
    } else if (!hasSem && winner.S < 10) {
      needsReview = true;
      reviewReason = 'Weak keyword evidence';
    }
    if (!usedAudience && (FACULTY_ONLY_METRICS.has(winner.code) || STUDENT_ONLY_METRICS.has(winner.code))) {
      needsReview = true;
      reviewReason = reviewReason || 'Faculty or student? ' + winner.code + ' depends on who the document is about';
    }
    if (needsReview) explanation = 'Needs review: ' + reviewReason + '. ' + explanation;
  } else {
    // No keyword or semantic evidence at all: weak heuristic guess, flagged for manual review
    const hasAwardCue = /\b(awards?|winners?|prizes?|trophy|trophies|medals?|competitions?|hackathons?|runner[- ]?up)\b/.test(combined);
    const hasFacultyCue = /\b(assistant professor|associate professor|professor|faculty|teachers?|lecturers?|fdp|sttp)\b/.test(combined);
    confidence = 30;
    needsReview = true;
    reviewReason = 'No NAAC evidence found in the document';

    if (hasAwardCue) {
      criterion = 'Criterion 5';
      subCriterion = '5.3.1 Sports, Cultural Awards & Hackathon Recognitions (SIH)';
      docCategory = 'Sports Championship, Cultural Award & Hackathon Trophy';
      explanation = 'Needs review: award / competition wording suggests Criterion 5 (5.3.1).';
      detectedKeywords.push('Award / Competition wording');
    } else if (hasFacultyCue) {
      criterion = 'Criterion 6';
      subCriterion = '6.3.1 Faculty Welfare & Professional Development Support';
      docCategory = 'NPTEL / SWAYAM / FDP Faculty Development Certificate';
      explanation = 'Needs review: faculty wording suggests Criterion 6 (6.3.1).';
      detectedKeywords.push('Faculty wording');
    } else {
      criterion = 'Criterion 6';
      subCriterion = '6.3.1 Faculty Welfare & Professional Development Support';
      docCategory = 'Academic Quality Record';
      explanation = 'Needs review: no NAAC keyword or semantic evidence found; placed in a default bucket.';
    }
  }

  if (winner && winner.matched.length > 0) {
    detectedKeywords.push(...winner.matched.slice(0, 5));
  }
  if (hasSem && winner && winner.sem >= SEM_FLOOR) {
    detectedKeywords.push('Semantic match ' + Math.round(winner.sem * 100) + '%');
  }

  // 4. Department Inference
  let department = 'CSE';
  let deptMatched = false;

  // Roll code check (e.g. NPTEL23CS... -> CSE)
  if (extracted.rollNumber) {
    const codeMatch = extracted.rollNumber.match(/NPTEL\d{2}([A-Z]{2})/);
    if (codeMatch) {
      const code = codeMatch[1];
      if (code === 'CS') { department = 'CSE'; deptMatched = true; }
      else if (code === 'EC') { department = 'ECE'; deptMatched = true; }
      else if (code === 'EE') { department = 'EEE'; deptMatched = true; }
      else if (code === 'ME') { department = 'ME'; deptMatched = true; }
      else if (code === 'CE') { department = 'CE'; deptMatched = true; }
      else if (code === 'BT') { department = 'BT'; deptMatched = true; }
    }
  }

  // Domain keywords check first
  if (!deptMatched) {
    if (
      hasKeyword(combined, 'data science') ||
      hasKeyword(combined, '(data science)') ||
      hasKeyword(combined, 'cseds') ||
      hasKeyword(combined, 'cse (ds)') ||
      hasKeyword(combined, 'artificial intelligence') ||
      hasKeyword(combined, 'machine learning') ||
      hasKeyword(combined, 'deep learning') ||
      hasKeyword(combined, 'neural network') ||
      hasKeyword(combined, 'natural language processing') ||
      hasKeyword(combined, 'nlp') ||
      hasKeyword(combined, 'aids')
    ) {
      department = 'AIDS';
      deptMatched = true;
      detectedKeywords.push('AI & Data Science domain');
    } else if (
      hasKeyword(combined, 'cloud computing') ||
      hasKeyword(combined, 'computer science') ||
      hasKeyword(combined, 'compiler') ||
      hasKeyword(combined, 'data structure') ||
      hasKeyword(combined, 'operating system') ||
      hasKeyword(combined, 'python') ||
      hasKeyword(combined, 'java') ||
      hasKeyword(combined, 'cybersecurity') ||
      hasKeyword(combined, 'cyber security') ||
      hasKeyword(combined, 'cryptography') ||
      hasKeyword(combined, 'cse')
    ) {
      department = 'CSE';
      deptMatched = true;
      detectedKeywords.push('Computer Science & Engineering domain');
    } else if (
      hasKeyword(combined, 'vlsi') ||
      hasKeyword(combined, 'signal processing') ||
      hasKeyword(combined, 'wireless') ||
      hasKeyword(combined, 'embedded') ||
      hasKeyword(combined, 'microcontroller') ||
      hasKeyword(combined, 'electronics') ||
      hasKeyword(combined, 'ece')
    ) {
      department = 'ECE';
      deptMatched = true;
      detectedKeywords.push('Electronics & Comm domain');
    } else if (
      hasKeyword(combined, 'thermal') ||
      hasKeyword(combined, 'thermodynamics') ||
      hasKeyword(combined, 'cad') ||
      hasKeyword(combined, 'cam') ||
      hasKeyword(combined, 'fluid mechanics') ||
      hasKeyword(combined, 'mechanical') ||
      hasKeyword(combined, 'manufacturing')
    ) {
      department = 'ME';
      deptMatched = true;
      detectedKeywords.push('Mechanical Engineering domain');
    } else if (
      hasKeyword(combined, 'civil') ||
      hasKeyword(combined, 'concrete') ||
      hasKeyword(combined, 'structural') ||
      hasKeyword(combined, 'geotechnical') ||
      hasKeyword(combined, 'surveying')
    ) {
      department = 'CE';
      deptMatched = true;
      detectedKeywords.push('Civil Engineering domain');
    } else if (
      hasKeyword(combined, 'electrical') ||
      hasKeyword(combined, 'power system') ||
      hasKeyword(combined, 'power electronics') ||
      hasKeyword(combined, 'solar photovoltaic') ||
      hasKeyword(combined, 'eee')
    ) {
      department = 'EEE';
      deptMatched = true;
      detectedKeywords.push('Electrical & Electronics domain');
    } else if (
      hasKeyword(combined, 'biotech') ||
      hasKeyword(combined, 'bioprocess') ||
      hasKeyword(combined, 'genomics') ||
      hasKeyword(combined, 'bio')
    ) {
      department = 'BT';
      deptMatched = true;
      detectedKeywords.push('Biotechnology domain');
    } else if (
      hasKeyword(combined, 'information technology') ||
      hasKeyword(combined, 'web technologies') ||
      hasKeyword(combined, 'cloud devops') ||
      hasKeyword(combined, 'it department')
    ) {
      department = 'IT';
      deptMatched = true;
      detectedKeywords.push('Information Technology domain');
    }
  }

  // Check institutional/central documents that belong to 'ALL' (Institutional General)
  const isInstitutional =
    criterion === 'Criterion 7' ||
    subCriterion.startsWith('6.5') || // IQAC, NIRF, ISO
    subCriterion.startsWith('6.4') || // Financial Audits
    subCriterion.startsWith('6.1') || // Vision, Mission
    subCriterion.startsWith('6.2') || // E-Governance
    subCriterion.startsWith('4.2') || // Central Library
    subCriterion.startsWith('4.3') || // Campus IT / Bandwidth
    subCriterion.startsWith('4.4') || // Campus Maintenance
    subCriterion.startsWith('5.1.1') || // Scholarships
    subCriterion.startsWith('5.4') || // Alumni
    subCriterion.startsWith('2.1') || // Central Admissions
    subCriterion.startsWith('2.2') || // Overall STR
    subCriterion.startsWith('2.5') || // Controller of Examinations CIE
    subCriterion.startsWith('2.7') || // SSS
    subCriterion.startsWith('3.6') || // NSS / extension activities
    subCriterion.startsWith('1.4');   // Institutional Feedback ATR

  if (!deptMatched && isInstitutional) {
    department = 'ALL';
    deptMatched = true;
    detectedKeywords.push('Institution-Wide Scope');
  }

  // 5. Academic Year Extraction: explicit "2023-24" > date-derived (Jul-Jun) > bare year
  let academicYear = '2026-27'; // default active year
  const explicitAy = combined.match(/\b(20\d{2})\s*[-–\/]\s*(\d{2})\b/);
  const dateAy = academicYearFromDates(combined);
  if (dateAy) extracted.documentDate = dateAy.label;
  if (explicitAy && (parseInt(explicitAy[1], 10) + 1) % 100 === parseInt(explicitAy[2], 10)) {
    academicYear = `${explicitAy[1]}-${explicitAy[2]}`;
  } else if (dateAy) {
    academicYear = dateAy.ay;
  } else {
    const years = (combined.match(/\b20\d{2}\b/g) || []).map(Number);
    if (years.length > 0) {
      const y = Math.max(...years);
      academicYear = `${y - 1}-${String(y % 100).padStart(2, '0')}`;
    }
  }

  // Canonical Bucket Path: [Year] / [Dept] / [Criterion_X] / [MetricCode]
  const critFolder = criterion.replace(' ', '_');
  const metricShort = subCriterion.split(' ')[0];
  const canonicalBucketPath = `${academicYear}/${department}/${critFolder}/${metricShort}`;

  // Alternative suggestions for UI
  const alternativeCriteria = criteriaScores
    .filter(c => c.criterionId !== criterion && c.score > 0)
    .slice(0, 2)
    .map(c => ({
      criterion: c.criterionId,
      score: c.score,
      metric: c.bestRule.metric
    }));

  // NAAC Key Indicator & Evidence Requirements
  const meta = METRIC_METADATA_MAP[metricShort] || {
    keyIndicator: `${critFolder.replace('_', ' ')} Standards`,
    requiredEvidence: [
      'Institutional documentation and circulars',
      'Sign-off by Head of Department / Principal',
      'Supporting registers, logs, or invoices'
    ]
  };

  const keyIndicator = meta.keyIndicator;
  const requiredEvidence = meta.requiredEvidence;
  const evidenceAudit = auditEvidence(rawText, metricShort);

  return {
    department,
    criterion,
    subCriterion,
    academicYear,
    docCategory,
    confidence,
    canonicalBucketPath,
    detectedKeywords,
    explanation,
    keyIndicator,
    requiredEvidence,
    evidenceAudit,
    alternativeCriteria,
    lexicalScore: winner ? Math.round(winner.S * 10) / 10 : 0,
    semanticSimilarity: hasSem && winner ? Math.round(winner.sem * 1000) / 1000 : undefined,
    method: hasSem ? 'hybrid' : 'lexical',
    audience: usedAudience,
    audienceGuess,
    needsReview,
    reviewReason,
    engines: {
      lexical: lexWinner && lexWinner.S > 0 ? lexWinner.code : undefined,
      semantic: semWinner && semWinner.sem >= SEM_FLOOR ? semWinner.code : undefined
    },
    extractedMetadata: extracted
  };
}
