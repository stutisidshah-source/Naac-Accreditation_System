/** Option lists shared by the document repository and the upload dialog (single source of truth). */
import type { CriterionMeta } from '@/lib/api';
import { NAAC_CRITERIA_TAXONOMY } from '@/lib/documentClassifier';

export const ACADEMIC_YEARS = ['2026-27', '2025-26', '2024-25', '2023-24', '2022-23'];
export const DEPARTMENTS = [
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

const DEFAULT_CRITERIA_BASE: CriterionMeta[] = [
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

// Metric lists come from the same taxonomy the classifier uses (the API returns the same list once loaded)
export const DEFAULT_CRITERIA: CriterionMeta[] = DEFAULT_CRITERIA_BASE.map(c => {
  const tax = NAAC_CRITERIA_TAXONOMY.find(t => t.id === c.id);
  return tax ? { ...c, subCriteria: tax.rules.map(r => r.metric) } : c;
});
