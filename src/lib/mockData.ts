export interface Department {
  code: string;
  name: string;
  hod: string;
  facultyCount: number;
  studentCount: number;
  pubs: number;
  readiness: number;
}

export interface Faculty {
  id: string;
  name: string;
  dept: string;
  designation: string;
  email: string;
  phone: string;
  cabin: string;
  exp: string;
  qualification: string;
  subjects: string;
  pubsCount: number;
  hIndex: number;
  grants: string;
  status: string;
  avatar: string;
}

export interface Publication {
  id: string;
  title: string;
  authors: string;
  journal: string;
  index: string;
  citations: number;
  year: string;
  dept: string;
  type: 'Journal' | 'Conference' | 'Book Chapter' | 'Patent';
}

export interface EventDocument {
  id: string;
  name: string;
  type: 'Report' | 'Attendance' | 'Certificate' | 'Brochure' | 'Photos' | 'Videos' | 'Invitation' | 'Budget' | 'Outcome';
  size: string;
}

export interface DetailedEvent {
  id: string;
  name: string;
  type: string;
  dept: string;
  academicYear: string;
  semester: string;
  month: string;
  date: string;
  time: string;
  venue: string;
  targetAudience: 'Student' | 'Faculty' | 'Department' | 'Institution';
  naacCategory: string;
  deptCategory: string;
  activityCategory: string;
  visibility: 'Public' | 'Internal' | 'Restricted';
  facultyCoordinators: string[];
  studentCoordinators: string[];
  participantCount: number;
  externalGuests: string[];
  budget: string;
  documents: EventDocument[];
  status: 'Upcoming' | 'Completed' | 'In Progress';
}

export const DEPARTMENTS_DATA: Department[] = [
  { code: 'CSE', name: 'Computer Science & Engineering', hod: 'Dr. Arvind Kumar', facultyCount: 42, studentCount: 720, pubs: 142, readiness: 94 },
  { code: 'AIDS', name: 'Artificial Intelligence & Data Science', hod: 'Dr. Priya Nair', facultyCount: 28, studentCount: 480, pubs: 98, readiness: 91 },
  { code: 'IT', name: 'Information Technology', hod: 'Dr. Sunita Rao', facultyCount: 30, studentCount: 420, pubs: 84, readiness: 89 },
  { code: 'ECE', name: 'Electronics & Communication Engg.', hod: 'Dr. V. K. Murthy', facultyCount: 36, studentCount: 540, pubs: 110, readiness: 88 },
  { code: 'EEE', name: 'Electrical & Electronics Engg.', hod: 'Dr. R. C. Das', facultyCount: 24, studentCount: 360, pubs: 62, readiness: 85 },
  { code: 'ME', name: 'Mechanical Engineering', hod: 'Dr. P. S. Chauhan', facultyCount: 32, studentCount: 480, pubs: 75, readiness: 87 },
  { code: 'CE', name: 'Civil Engineering', hod: 'Dr. A. N. Roy', facultyCount: 22, studentCount: 320, pubs: 48, readiness: 84 },
  { code: 'CHE', name: 'Chemical Engineering', hod: 'Dr. S. K. Gupta', facultyCount: 16, studentCount: 240, pubs: 40, readiness: 82 },
  { code: 'BT', name: 'Biotechnology', hod: 'Dr. Meena Iyer', facultyCount: 18, studentCount: 260, pubs: 56, readiness: 90 },
  { code: 'MATH', name: 'Mathematics & Basic Sciences', hod: 'Dr. H. L. Trivedi', facultyCount: 14, studentCount: 0, pubs: 34, readiness: 93 },
  { code: 'PHY', name: 'Physics & Nanotech', hod: 'Dr. D. S. Mehta', facultyCount: 12, studentCount: 0, pubs: 38, readiness: 92 },
  { code: 'MBA', name: 'School of Management (MBA)', hod: 'Dr. Kavita Verma', facultyCount: 15, studentCount: 180, pubs: 28, readiness: 86 }
];

export const FACULTY_DATA: Faculty[] = [
  { id: 'FAC-1001', name: 'Dr. Arvind Kumar', dept: 'CSE', designation: 'Professor & HOD', email: 'hod.cse@college.edu', phone: '+91 98765 43210', cabin: 'CSE-301', exp: '18 Years', qualification: 'Ph.D. (IIT Bombay), M.Tech', subjects: 'Advanced AI, Cloud Computing', pubsCount: 42, hIndex: 16, grants: '₹48.5 Lakhs', status: 'Active', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80' },
  { id: 'FAC-1002', name: 'Dr. Rajesh Sharma', dept: 'CSE', designation: 'Associate Professor', email: 'faculty.cse@college.edu', phone: '+91 98765 43211', cabin: 'CSE-204', exp: '12 Years', qualification: 'Ph.D. (IISc Bangalore)', subjects: 'Data Structures, Machine Learning', pubsCount: 28, hIndex: 12, grants: '₹22.0 Lakhs', status: 'Active', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80' },
  { id: 'FAC-1003', name: 'Dr. Priya Nair', dept: 'AIDS', designation: 'Professor & HOD', email: 'priya.nair@college.edu', phone: '+91 98765 43212', cabin: 'AI-101', exp: '15 Years', qualification: 'Ph.D. (IIT Madras)', subjects: 'Deep Learning, NLP', pubsCount: 36, hIndex: 14, grants: '₹35.0 Lakhs', status: 'Active', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80' },
  { id: 'FAC-1004', name: 'Prof. Nikhil Sen', dept: 'CSE', designation: 'Assistant Professor', email: 'nikhil.sen@college.edu', phone: '+91 98765 43213', cabin: 'CSE-108', exp: '6 Years', qualification: 'M.Tech (BITS Pilani)', subjects: 'Compiler Design, OS', pubsCount: 14, hIndex: 6, grants: '₹8.5 Lakhs', status: 'Active', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80' },
  { id: 'FAC-1005', name: 'Dr. Sunita Rao', dept: 'IT', designation: 'Professor & HOD', email: 'sunita.rao@college.edu', phone: '+91 98765 43214', cabin: 'IT-201', exp: '16 Years', qualification: 'Ph.D. (IIT Delhi)', subjects: 'Cybersecurity, Blockchain', pubsCount: 32, hIndex: 13, grants: '₹29.0 Lakhs', status: 'Active', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80' },
  { id: 'FAC-1006', name: 'Dr. V. K. Murthy', dept: 'ECE', designation: 'Professor & HOD', email: 'vk.murthy@college.edu', phone: '+91 98765 43215', cabin: 'ECE-402', exp: '20 Years', qualification: 'Ph.D. (IIT Kharagpur)', subjects: 'VLSI Design, Signal Processing', pubsCount: 50, hIndex: 18, grants: '₹65.0 Lakhs', status: 'Active', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80' }
];

export const DETAILED_EVENTS: DetailedEvent[] = [
  {
    id: 'EVT-901',
    name: 'International Conference on AI & Autonomous Robotics (ICAAR 2026)',
    type: 'Conference',
    dept: 'CSE',
    academicYear: '2025-26',
    semester: 'Odd',
    month: 'August',
    date: '2026-08-14',
    time: '09:00 AM - 05:00 PM',
    venue: 'Main University Auditorium',
    targetAudience: 'Institution',
    naacCategory: 'Criterion 3 (Research & Extension)',
    deptCategory: 'International Academic Event',
    activityCategory: 'Research Workshop',
    visibility: 'Public',
    facultyCoordinators: ['Dr. Arvind Kumar', 'Dr. Priya Nair'],
    studentCoordinators: ['Aman Gupta (CSE 4th Yr)', 'Sneha Reddy (AIDS 3rd Yr)'],
    participantCount: 520,
    externalGuests: ['Dr. Andrew Ng (Stanford AI)', 'Dr. B. R. Mehta (ISRO Chair)'],
    budget: '₹12.5 Lakhs',
    documents: [
      { id: 'DOC-1', name: 'ICAAR_2026_Official_Brochure.pdf', type: 'Brochure', size: '4.2 MB' },
      { id: 'DOC-2', name: 'Sanctioned_Budget_Approval.pdf', type: 'Budget', size: '1.1 MB' },
      { id: 'DOC-3', name: 'Guest_Speaker_Invitations.pdf', type: 'Invitation', size: '850 KB' }
    ],
    status: 'Upcoming'
  },
  {
    id: 'EVT-902',
    name: 'National Faculty Development Program on DevOps & Cloud Infrastructure',
    type: 'FDP',
    dept: 'CSE',
    academicYear: '2025-26',
    semester: 'Odd',
    month: 'July',
    date: '2026-07-20',
    time: '10:00 AM - 04:00 PM',
    venue: 'CSE Advanced Computing Lab 4',
    targetAudience: 'Faculty',
    naacCategory: 'Criterion 6 (Faculty Empowerment)',
    deptCategory: 'FDP Training',
    activityCategory: 'Skill Enhancement',
    visibility: 'Internal',
    facultyCoordinators: ['Prof. Nikhil Sen'],
    studentCoordinators: ['Rohan Das (CSE 3rd Yr)'],
    participantCount: 65,
    externalGuests: ['Vikram Shah (AWS Principal Architect)'],
    budget: '₹2.8 Lakhs',
    documents: [
      { id: 'DOC-4', name: 'FDP_Participant_Attendance_Sheet.pdf', type: 'Attendance', size: '2.4 MB' },
      { id: 'DOC-5', name: 'FDP_Completion_Certificates_Batch.pdf', type: 'Certificate', size: '14.8 MB' },
      { id: 'DOC-6', name: 'FDP_Outcome_Executive_Summary.pdf', type: 'Outcome', size: '920 KB' }
    ],
    status: 'Completed'
  },
  {
    id: 'EVT-903',
    name: 'Smart India Hackathon 2026 Institutional Qualifiers',
    type: 'Hackathon',
    dept: 'ALL',
    academicYear: '2025-26',
    semester: 'Even',
    month: 'May',
    date: '2026-05-10',
    time: '08:00 AM (24 Hours)',
    venue: 'Main Innovation Hub & Incubator',
    targetAudience: 'Student',
    naacCategory: 'Criterion 5 (Student Progression)',
    deptCategory: 'Innovation Competition',
    activityCategory: 'Hackathon',
    visibility: 'Public',
    facultyCoordinators: ['Dr. Rajesh Sharma', 'Dr. Sunita Rao'],
    studentCoordinators: ['Karan Singh (IT 4th Yr)'],
    participantCount: 340,
    externalGuests: ['Meera Joshi (Startup India Mentor)'],
    budget: '₹4.5 Lakhs',
    documents: [
      { id: 'DOC-7', name: 'SIH_2026_Selected_Teams_Report.pdf', type: 'Report', size: '3.1 MB' },
      { id: 'DOC-8', name: 'Hackathon_Photo_Gallery.zip', type: 'Photos', size: '45.0 MB' }
    ],
    status: 'Completed'
  }
];

export const PUBLICATIONS_DATA: Publication[] = [
  { id: 'PUB-801', title: 'Quantum Federated Learning for Decentralized Medical Imaging', authors: 'Dr. Rajesh Sharma, Dr. Arvind Kumar', journal: 'IEEE Transactions on Medical Imaging', index: 'Scopus & SCI (Q1)', citations: 42, year: '2025', dept: 'CSE', type: 'Journal' },
  { id: 'PUB-802', title: 'Deep Residual Networks for Autonomous Drone Navigation in GPS-Denied Environments', authors: 'Dr. Priya Nair, Prof. Nikhil Sen', journal: 'ACM Computing Surveys', index: 'Scopus & SCI (Q1)', citations: 28, year: '2025', dept: 'AIDS', type: 'Journal' },
  { id: 'PUB-803', title: 'High-Efficiency Photovoltaic Energy Harvesting via Perovskite Solar Cells', authors: 'Dr. R. C. Das', journal: 'Elsevier Energy Reports', index: 'Scopus (Q2)', citations: 19, year: '2024', dept: 'EEE', type: 'Journal' },
  { id: 'PUB-804', title: 'Cyber-Resilient Smart Grid Infrastructure Using Consortium Blockchain', authors: 'Dr. Sunita Rao, Dr. V. K. Murthy', journal: 'Springer Journal of Cybersecurity', index: 'Scopus & SCI (Q1)', citations: 34, year: '2025', dept: 'IT', type: 'Conference' }
];

export const PUBLICATION_TRENDS = [
  { year: '2022', scopus: 320, sci: 180 },
  { year: '2023', scopus: 480, sci: 260 },
  { year: '2024', scopus: 610, sci: 340 },
  { year: '2025', scopus: 740, sci: 420 },
  { year: '2026', scopus: 784, sci: 465 }
];

export const NAAC_CRITERIA = [
  { id: 'Criterion 1', title: 'Curricular Aspects', weightage: 100, proofFiles: 124, score: 94, status: 'Verified' },
  { id: 'Criterion 2', title: 'Teaching-Learning & Evaluation', weightage: 350, proofFiles: 420, score: 91, status: 'Verified' },
  { id: 'Criterion 3', title: 'Research, Innovations & Extension', weightage: 120, proofFiles: 280, score: 88, status: 'Verified' },
  { id: 'Criterion 4', title: 'Infrastructure & Learning Resources', weightage: 100, proofFiles: 110, score: 96, status: 'Verified' },
  { id: 'Criterion 5', title: 'Student Support & Progression', weightage: 130, proofFiles: 195, score: 92, status: 'Verified' },
  { id: 'Criterion 6', title: 'Governance, Leadership & Management', weightage: 100, proofFiles: 145, score: 89, status: 'Verified' },
  { id: 'Criterion 7', title: 'Institutional Values & Best Practices', weightage: 100, proofFiles: 85, score: 95, status: 'Verified' }
];

export const SYLLABUS_COURSES = [
  { code: 'CS301', title: 'Design and Analysis of Algorithms', dept: 'CSE', faculty: 'Dr. Arvind Kumar', hoursCompleted: 42, totalHours: 45, unitsCompleted: 5, totalUnits: 5, status: 'On Schedule' },
  { code: 'CS302', title: 'Advanced Machine Learning & Neural Nets', dept: 'CSE', faculty: 'Dr. Rajesh Sharma', hoursCompleted: 38, totalHours: 45, unitsCompleted: 4, totalUnits: 5, status: 'On Schedule' },
  { code: 'AI201', title: 'Natural Language Processing', dept: 'AIDS', faculty: 'Dr. Priya Nair', hoursCompleted: 32, totalHours: 45, unitsCompleted: 3, totalUnits: 5, status: 'Delayed (1 Unit)' },
  { code: 'IT401', title: 'Cloud Native DevOps Architecture', dept: 'IT', faculty: 'Prof. Nikhil Sen', hoursCompleted: 44, totalHours: 45, unitsCompleted: 5, totalUnits: 5, status: 'Completed' }
];
