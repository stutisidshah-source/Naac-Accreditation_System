export type ActivityCategory = 
  | 'journals_books'       // Paper Published in National / International Journals/Book Chapters/ Article
  | 'conferences'          // Paper Published in National / International Conferences
  | 'organized_events'     // Seminars/Workshops/Conference/FDP/STTP/Expert Talk Organized in the Department
  | 'ipr'                  // IPR
  | 'faculty_achievements' // Faculty Achievements
  | 'student_achievements';// Student Achievements

export interface ActivityProof {
  name: string;
  title: string;
  criterion: string;
  subCriterion?: string;
  searchQuery: string;
}

export interface ActivityRecord {
  id: string;
  category: ActivityCategory;
  categoryLabel: string;
  title: string;
  department: 'CSE' | 'AIDS' | 'IT' | 'ECE' | 'EEE' | 'ME' | 'CE' | 'ALL';
  academicYear: '2026-27' | '2025-26' | '2024-25' | '2023-24' | '2022-23';
  month: 'January' | 'February' | 'March' | 'April' | 'May' | 'June' | 'July' | 'August' | 'September' | 'October' | 'November' | 'December';
  date: string;
  personOrEntity: string;
  metaDetails: string;
  proofDoc: ActivityProof;
}

export const CATEGORY_DEFINITIONS: {
  key: ActivityCategory;
  title: string;
  shortTitle: string;
  description: string;
  naacMetric: string;
  criterion: string;
}[] = [
  {
    key: 'journals_books',
    title: 'Paper Published in National / International Journals / Book Chapters / Articles',
    shortTitle: 'Journals, Book Chapters & Articles',
    description: 'Peer-reviewed Scopus, SCI, Web of Science indexed journal publications and ISBN book chapters.',
    naacMetric: '3.3.1 & 3.3.2',
    criterion: 'Criterion 3'
  },
  {
    key: 'conferences',
    title: 'Paper Published in National / International Conferences',
    shortTitle: 'Conference Papers',
    description: 'Full papers published in IEEE Xplore, Springer, ACM, and international conference proceedings.',
    naacMetric: '3.3.2',
    criterion: 'Criterion 3'
  },
  {
    key: 'organized_events',
    title: 'Seminars / Workshops / Conference / FDP / STTP / Expert Talk Organized in the Department',
    shortTitle: 'Department Events & FDPs Organized',
    description: 'Faculty Development Programs, STTPs, AICTE-ATAL workshops, and expert lectures hosted by department.',
    naacMetric: '6.3.1 & 3.2.1',
    criterion: 'Criterion 6'
  },
  {
    key: 'ipr',
    title: 'IPR (Intellectual Property Rights)',
    shortTitle: 'IPR, Patents & Copyrights',
    description: 'Patents published, granted, and official design/copyright registrations with the Indian Patent Office.',
    naacMetric: '3.4.1',
    criterion: 'Criterion 3'
  },
  {
    key: 'faculty_achievements',
    title: 'Faculty Achievements',
    shortTitle: 'Faculty Honors & Certifications',
    description: 'Elite NPTEL / Swayam certifications, awards, fellowships, and research recognition.',
    naacMetric: '6.3.1 & 6.3.2',
    criterion: 'Criterion 6'
  },
  {
    key: 'student_achievements',
    title: 'Student Achievements',
    shortTitle: 'Student Progression & Recognitions',
    description: 'Smart India Hackathon wins, Tier-1 campus placement offers, competitive awards, and sports trophies.',
    naacMetric: '5.2.1 & 5.3.1',
    criterion: 'Criterion 5'
  }
];

export const ACTIVITY_RECORDS: ActivityRecord[] = [
  // 1. Journals / Book Chapters / Articles (Category: journals_books)
  {
    id: 'ACT-001',
    category: 'journals_books',
    categoryLabel: 'Paper Published in National / International Journals / Book Chapters / Articles',
    title: 'Quantum Federated Learning for Decentralized Medical Imaging',
    department: 'CSE',
    academicYear: '2026-27',
    month: 'August',
    date: '2026-08-15',
    personOrEntity: 'Dr. Rajesh Sharma, Dr. Arvind Kumar',
    metaDetails: 'IEEE Transactions on Medical Imaging • Scopus & SCI Q1 (Impact Factor: 8.9) • DOI: 10.1109/TMI.2025.32109',
    proofDoc: {
      name: 'IEEE_Transactions_Quantum_Federated_Learning.pdf',
      title: 'Quantum Federated Learning for Decentralized Medical Imaging',
      criterion: 'Criterion 3',
      subCriterion: '3.3.1 Scopus & SCI Journal Publications',
      searchQuery: 'Quantum Federated Learning'
    }
  },
  {
    id: 'ACT-002',
    category: 'journals_books',
    categoryLabel: 'Paper Published in National / International Journals / Book Chapters / Articles',
    title: 'Deep Residual Networks for Autonomous Drone Navigation in GPS-Denied Environments',
    department: 'AIDS',
    academicYear: '2026-27',
    month: 'July',
    date: '2026-07-28',
    personOrEntity: 'Dr. Priya Nair, Prof. Nikhil Sen',
    metaDetails: 'ACM Computing Surveys • Scopus & SCI Q1 • DOI: 10.1145/3618920.362140',
    proofDoc: {
      name: 'ACM_Surveys_Drone_Navigation_Priya_Nair.pdf',
      title: 'Deep Residual Networks for Autonomous Drone Navigation',
      criterion: 'Criterion 3',
      subCriterion: '3.3.1 Scopus & SCI Journal Publications',
      searchQuery: 'Autonomous Drone Navigation'
    }
  },
  {
    id: 'ACT-003',
    category: 'journals_books',
    categoryLabel: 'Paper Published in National / International Journals / Book Chapters / Articles',
    title: 'High-Efficiency Photovoltaic Energy Harvesting via Perovskite Solar Cells',
    department: 'EEE',
    academicYear: '2024-25',
    month: 'March',
    date: '2025-03-14',
    personOrEntity: 'Dr. R. C. Das',
    metaDetails: 'Elsevier Energy Reports • Scopus Q2 • ISSN: 2352-4847',
    proofDoc: {
      name: 'Elsevier_Energy_Reports_Solar_Cells_Das.pdf',
      title: 'Photovoltaic Energy Harvesting via Perovskite Solar Cells',
      criterion: 'Criterion 3',
      subCriterion: '3.3.1 Scopus & SCI Journal Publications',
      searchQuery: 'Perovskite Solar Cells'
    }
  },
  {
    id: 'ACT-004',
    category: 'journals_books',
    categoryLabel: 'Paper Published in National / International Journals / Book Chapters / Articles',
    title: 'Blockchain Architecture for Secure Distributed Ledger in Healthcare Ecosystems',
    department: 'IT',
    academicYear: '2026-27',
    month: 'September',
    date: '2026-09-05',
    personOrEntity: 'Dr. Sunita Rao, Dr. V. K. Murthy',
    metaDetails: 'Book Chapter in Springer Series on Data Security • ISBN: 978-3-030-98210-4',
    proofDoc: {
      name: 'Springer_Book_Chapter_Healthcare_Blockchain.pdf',
      title: 'Blockchain Architecture for Secure Distributed Ledger',
      criterion: 'Criterion 3',
      subCriterion: '3.3.2 Books, Edited Volumes & Conference Proceedings (ISBN)',
      searchQuery: 'Blockchain Architecture'
    }
  },

  // 2. Conferences (Category: conferences)
  {
    id: 'ACT-005',
    category: 'conferences',
    categoryLabel: 'Paper Published in National / International Conferences',
    title: 'Cyber-Resilient Smart Grid Infrastructure Using Consortium Blockchain',
    department: 'IT',
    academicYear: '2025-26',
    month: 'June',
    date: '2026-06-22',
    personOrEntity: 'Dr. Sunita Rao, Prof. Nikhil Sen',
    metaDetails: 'Proceedings of IEEE International Conference on Cyber Security (ICCS 2026), Singapore • IEEE Xplore',
    proofDoc: {
      name: 'IEEE_ICCS_Smart_Grid_Consortium_Blockchain.pdf',
      title: 'Cyber-Resilient Smart Grid Infrastructure',
      criterion: 'Criterion 3',
      subCriterion: '3.3.2 Books, Edited Volumes & Conference Proceedings (ISBN)',
      searchQuery: 'Cyber-Resilient Smart Grid'
    }
  },
  {
    id: 'ACT-006',
    category: 'conferences',
    categoryLabel: 'Paper Published in National / International Conferences',
    title: 'Low-Power VLSI Architecture for Real-Time Edge Video Processing',
    department: 'ECE',
    academicYear: '2025-26',
    month: 'January',
    date: '2026-01-18',
    personOrEntity: 'Dr. V. K. Murthy, Sneha Kulkarni',
    metaDetails: '39th International Conference on VLSI Design (VLSID 2026) • IEEE Xplore Indexed',
    proofDoc: {
      name: 'VLSID_2026_Low_Power_Edge_Video_Murthy.pdf',
      title: 'Low-Power VLSI Architecture for Edge Video Processing',
      criterion: 'Criterion 3',
      subCriterion: '3.3.2 Books, Edited Volumes & Conference Proceedings (ISBN)',
      searchQuery: 'Low-Power VLSI'
    }
  },
  {
    id: 'ACT-007',
    category: 'conferences',
    categoryLabel: 'Paper Published in National / International Conferences',
    title: 'Finite Element Crashworthiness Analysis of Carbon-Composite Vehicle Bumpers',
    department: 'ME',
    academicYear: '2024-25',
    month: 'November',
    date: '2024-11-20',
    personOrEntity: 'Dr. P. S. Chauhan',
    metaDetails: 'ASME International Mechanical Engineering Congress & Exposition (IMECE) • Scopus Indexed',
    proofDoc: {
      name: 'ASME_IMECE_Crashworthiness_Bumper_Chauhan.pdf',
      title: 'Finite Element Crashworthiness Analysis',
      criterion: 'Criterion 3',
      subCriterion: '3.3.2 Books, Edited Volumes & Conference Proceedings (ISBN)',
      searchQuery: 'Crashworthiness Analysis'
    }
  },

  // 3. Seminars / Workshops / FDPs Organized (Category: organized_events)
  {
    id: 'ACT-008',
    category: 'organized_events',
    categoryLabel: 'Seminars / Workshops / Conference / FDP / STTP / Expert Talk Organized in the Department',
    title: 'Hands-on Generative AI & Cloud Native Architecture (5-Day FDP)',
    department: 'CSE',
    academicYear: '2026-27',
    month: 'July',
    date: '2026-07-20',
    personOrEntity: 'Coordinator: Prof. Nikhil Sen | Guest: AWS Architect Vikram Shah',
    metaDetails: '65 Faculty Participants • Budget ₹2.8 Lakhs • CSE Advanced Computing Lab 4',
    proofDoc: {
      name: 'FDP_Participant_Attendance_Sheet.pdf',
      title: 'FDP Hands-on Generative AI Attendance & Completion Report',
      criterion: 'Criterion 6',
      subCriterion: '6.3.1 Faculty Welfare & Professional Development Support',
      searchQuery: 'FDP'
    }
  },
  {
    id: 'ACT-009',
    category: 'organized_events',
    categoryLabel: 'Seminars / Workshops / Conference / FDP / STTP / Expert Talk Organized in the Department',
    title: 'AICTE-ATAL 1-Week National Workshop on Large Language Models in Healthcare',
    department: 'AIDS',
    academicYear: '2025-26',
    month: 'February',
    date: '2026-02-14',
    personOrEntity: 'Coordinator: Dr. Priya Nair',
    metaDetails: '80 National Faculty Participants • AICTE Sponsored (₹3.5 Lakhs) • Sanction #ATAL/2026/0149',
    proofDoc: {
      name: 'AICTE_ATAL_FDP_LLM_Healthcare_Report.pdf',
      title: 'AICTE-ATAL 1-Week Workshop Summary & Sanction Order',
      criterion: 'Criterion 6',
      subCriterion: '6.3.1 Faculty Welfare & Professional Development Support',
      searchQuery: 'AICTE-ATAL'
    }
  },
  {
    id: 'ACT-010',
    category: 'organized_events',
    categoryLabel: 'Seminars / Workshops / Conference / FDP / STTP / Expert Talk Organized in the Department',
    title: 'Industry Expert Lecture on ASIC Fabrication & Tape-out Cycles',
    department: 'ECE',
    academicYear: '2024-25',
    month: 'October',
    date: '2024-10-12',
    personOrEntity: 'Speaker: Rajesh Patel (Senior Director, Qualcomm)',
    metaDetails: '140 Student & Faculty Attendees • Department Auditorium • ECE Technical Chapter',
    proofDoc: {
      name: 'ECE_Qualcomm_Expert_Lecture_Report.pdf',
      title: 'Qualcomm Industry Expert Lecture Report & GeoTagged Photos',
      criterion: 'Criterion 3',
      subCriterion: '3.7.1 Industry MoUs & Academic Collaborative Linkages',
      searchQuery: 'Expert Lecture'
    }
  },

  // 4. IPR (Category: ipr)
  {
    id: 'ACT-011',
    category: 'ipr',
    categoryLabel: 'IPR (Intellectual Property Rights)',
    title: 'Patent Granted: Intelligent Multi-Modal Sensor Fusion System for Robotic Surgery',
    department: 'CSE',
    academicYear: '2025-26',
    month: 'May',
    date: '2026-05-18',
    personOrEntity: 'Inventors: Dr. Arvind Kumar, Dr. Rajesh Sharma | Applicant: D. J. Sanghvi College of Engineering',
    metaDetails: 'Indian Patent Office • Patent No: 489102 • Granted under Section 43 • Official Gazette Part III',
    proofDoc: {
      name: 'Patent_Neuromorphic_Edge_Computing_Grant.pdf',
      title: 'Indian Patent Office Official Grant Certificate (Patent #489102)',
      criterion: 'Criterion 3',
      subCriterion: '3.4.1 Intellectual Property (Patents Published & Granted)',
      searchQuery: 'Patent'
    }
  },
  {
    id: 'ACT-012',
    category: 'ipr',
    categoryLabel: 'IPR (Intellectual Property Rights)',
    title: 'Patent Published: Zero-Knowledge Privacy-Preserving EHR Management on Distributed Ledger',
    department: 'IT',
    academicYear: '2025-26',
    month: 'March',
    date: '2026-03-27',
    personOrEntity: 'Inventors: Dr. Sunita Rao, Karan Mehta',
    metaDetails: 'Application No: 202621018942 A • Published in Indian Patent Journal Issue 13/2026',
    proofDoc: {
      name: 'Indian_Patent_Journal_EHR_Distributed_Ledger.pdf',
      title: 'Patent Publication Gazette Copy - App 202621018942 A',
      criterion: 'Criterion 3',
      subCriterion: '3.4.1 Intellectual Property (Patents Published & Granted)',
      searchQuery: 'Patent Published'
    }
  },
  {
    id: 'ACT-013',
    category: 'ipr',
    categoryLabel: 'IPR (Intellectual Property Rights)',
    title: 'Copyright Registered: Automated NAAC Quality Metric Calculation & Verification Software',
    department: 'CSE',
    academicYear: '2024-25',
    month: 'December',
    date: '2024-12-19',
    personOrEntity: 'Authors: Dr. Arvind Kumar, Prof. Nikhil Sen',
    metaDetails: 'Copyright Office, Govt of India • Registration Diary No: 18920/2024-CO/SW',
    proofDoc: {
      name: 'Copyright_Registration_NAAC_Portal_Software.pdf',
      title: 'Copyright Registration Certificate SW-18920/2024',
      criterion: 'Criterion 3',
      subCriterion: '3.4.1 Intellectual Property (Patents Published & Granted)',
      searchQuery: 'Copyright Registration'
    }
  },

  // 5. Faculty Achievements (Category: faculty_achievements)
  {
    id: 'ACT-014',
    category: 'faculty_achievements',
    categoryLabel: 'Faculty Achievements',
    title: 'NPTEL Elite + Gold Medal Certification in Patent Drafting for Beginners',
    department: 'CSE',
    academicYear: '2025-26',
    month: 'March',
    date: '2026-03-21',
    personOrEntity: 'Dr. Arvind Kumar (HOD CSE)',
    metaDetails: 'IIT Madras / NPTEL • Score: 92% (Top 1% Topper) • Roll: NPTEL25CS1029S4',
    proofDoc: {
      name: '10 2025.03.21.NPTEL.PDB.Certificate.pdf',
      title: 'NPTEL Elite+Gold Certificate - Patent Drafting for Beginners',
      criterion: 'Criterion 6',
      subCriterion: '6.3.1 Faculty Welfare & Professional Development Support',
      searchQuery: 'Patent Drafting'
    }
  },
  {
    id: 'ACT-015',
    category: 'faculty_achievements',
    categoryLabel: 'Faculty Achievements',
    title: 'NPTEL Elite Certification in Outcome Based Pedagogic Principles',
    department: 'CSE',
    academicYear: '2025-26',
    month: 'February',
    date: '2026-02-12',
    personOrEntity: 'Dr. Rajesh Sharma',
    metaDetails: 'IIT Kharagpur / NPTEL • AICTE Approved FDP equivalent course',
    proofDoc: {
      name: '01 NPTEL Certificate - Outcome based Pedagogic Principles Feb 2017.pdf',
      title: 'NPTEL Outcome Based Pedagogic Principles Certificate',
      criterion: 'Criterion 6',
      subCriterion: '6.3.1 Faculty Welfare & Professional Development Support',
      searchQuery: 'Outcome based Pedagogic'
    }
  },
  {
    id: 'ACT-016',
    category: 'faculty_achievements',
    categoryLabel: 'Faculty Achievements',
    title: 'Best Research Paper Award at IEEE International Conference on Smart Systems',
    department: 'AIDS',
    academicYear: '2025-26',
    month: 'January',
    date: '2026-01-25',
    personOrEntity: 'Dr. Priya Nair',
    metaDetails: 'Awarded 1st Prize in AI Track with ₹25,000 Cash Prize and Citation Certificate',
    proofDoc: {
      name: 'IEEE_Best_Paper_Award_Priya_Nair_2026.pdf',
      title: 'IEEE Best Paper Award Citation & Plaque Photograph',
      criterion: 'Criterion 6',
      subCriterion: '6.3.1 Faculty Welfare & Professional Development Support',
      searchQuery: 'Best Research Paper'
    }
  },
  {
    id: 'ACT-017',
    category: 'faculty_achievements',
    categoryLabel: 'Faculty Achievements',
    title: 'Extramural Research Grant Awarded by DST-SERB (₹48.5 Lakhs)',
    department: 'CSE',
    academicYear: '2026-27',
    month: 'July',
    date: '2026-07-22',
    personOrEntity: 'Principal Investigator: Dr. Arvind Kumar',
    metaDetails: 'DST/SERB/EEQ/2026/000412 • Project: Decentralized Federated Learning on Edge Devices',
    proofDoc: {
      name: 'DST_SERB_Research_Grant_Sanction_Order.pdf',
      title: 'DST-SERB Extramural Grant Sanction Order (₹48.5 Lakhs)',
      criterion: 'Criterion 3',
      subCriterion: '3.1.1 Extramural Research Grants & Sponsoring Agencies',
      searchQuery: 'DST-SERB'
    }
  },

  // 6. Student Achievements (Category: student_achievements)
  {
    id: 'ACT-018',
    category: 'student_achievements',
    categoryLabel: 'Student Achievements',
    title: 'Smart India Hackathon (SIH) 2024 National Winners - 1st Prize (₹1,00,000)',
    department: 'CSE',
    academicYear: '2024-25',
    month: 'January',
    date: '2025-01-14',
    personOrEntity: 'Team "CodeZen": Aditya Shah (Lead), Riya Patel, Tanmay Joshi, Varun Iyer',
    metaDetails: 'Problem Statement: AI Automated Quality Assessment for Higher Education (Ministry of Education) • Grand Finale Nodal Center: Bhopal',
    proofDoc: {
      name: 'Smart_India_Hackathon_National_Winners_Certificate.pdf',
      title: 'SIH 2024 1st Prize Certificate & Citation Proof',
      criterion: 'Criterion 5',
      subCriterion: '5.3.1 Sports, Cultural Awards & Hackathon Recognitions (SIH)',
      searchQuery: 'Smart India Hackathon'
    }
  },
  {
    id: 'ACT-019',
    category: 'student_achievements',
    categoryLabel: 'Student Achievements',
    title: 'Tier-1 Campus Placement Offers at Microsoft & J.P. Morgan (₹44 LPA Package)',
    department: 'AIDS',
    academicYear: '2026-27',
    month: 'August',
    date: '2026-08-02',
    personOrEntity: '18 Students Selected (Batch 2026)',
    metaDetails: 'Highest CTC Package: ₹44.0 LPA • Training & Placement Cell Drive Report',
    proofDoc: {
      name: 'Microsoft_Campus_Placement_Offer_Letters_Batch.pdf',
      title: 'Microsoft Tier-1 Campus Placement Offers (₹44 LPA)',
      criterion: 'Criterion 5',
      subCriterion: '5.2.1 Campus Placements & Higher Education Progression',
      searchQuery: 'Microsoft Campus Placement'
    }
  },
  {
    id: 'ACT-020',
    category: 'student_achievements',
    categoryLabel: 'Student Achievements',
    title: '1st Place in Mumbai University Inter-Collegiate Robotics Championship',
    department: 'ECE',
    academicYear: '2025-26',
    month: 'March',
    date: '2026-03-08',
    personOrEntity: 'DJS Robocon Student Chapter',
    metaDetails: 'Championship Trophy & Gold Medals • University of Mumbai Sports & Cultural Pavilion',
    proofDoc: {
      name: 'Mumbai_University_Robotics_Trophy_Certificate.pdf',
      title: 'Mumbai University Robotics Championship Winner Certificate',
      criterion: 'Criterion 5',
      subCriterion: '5.3.1 Sports, Cultural Awards & Hackathon Recognitions (SIH)',
      searchQuery: 'Robotics Championship'
    }
  },
  {
    id: 'ACT-021',
    category: 'student_achievements',
    categoryLabel: 'Student Achievements',
    title: 'Admissions to Premier Global Universities (Carnegie Mellon & TU Munich MS in CS)',
    department: 'IT',
    academicYear: '2024-25',
    month: 'May',
    date: '2025-05-18',
    personOrEntity: 'Ayush Kothari & Sanjana Mehta (Final Year B.Tech IT)',
    metaDetails: 'Full Admit Letters with Merit Fellowships • Higher Education Progression Record',
    proofDoc: {
      name: 'Higher_Education_Admit_Letters_CMU_TUM.pdf',
      title: 'Higher Education Admissions Record & Admit Letters',
      criterion: 'Criterion 5',
      subCriterion: '5.2.1 Campus Placements & Higher Education Progression',
      searchQuery: 'Higher Education'
    }
  }
];

export const MONTHS_LIST = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
] as const;

export const YEARS_LIST = ['2026-27', '2025-26', '2024-25', '2023-24', '2022-23'] as const;

export const DEPARTMENTS_LIST = [
  { code: 'ALL', name: 'All Departments' },
  { code: 'CSE', name: 'Computer Science & Engineering' },
  { code: 'AIDS', name: 'AI & Data Science' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'ECE', name: 'Electronics & Communication' },
  { code: 'EEE', name: 'Electrical & Electronics' },
  { code: 'ME', name: 'Mechanical Engineering' },
  { code: 'CE', name: 'Civil Engineering' }
];
