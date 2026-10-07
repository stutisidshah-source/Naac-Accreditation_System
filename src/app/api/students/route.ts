import { NextResponse } from 'next/server';

export interface StudentAchievement {
  id: string;
  student: string;
  type: string;
  competition: string;
  level: string;
  year: string;
  dept: string;
  mentor: string;
  status: 'Verified' | 'Pending Verification' | 'Rejected';
  documents: Array<{ name: string; type: string }>;
}

let achievementsStore: StudentAchievement[] = [
  {
    id: 'ACH-2041',
    student: 'Aman Gupta (CSE, 4th Year)',
    type: 'National Hackathon',
    competition: 'Smart India Hackathon 2024',
    level: 'National Level',
    year: '2024-25',
    dept: 'CSE',
    mentor: 'Dr. Rajesh Sharma',
    status: 'Verified',
    documents: [
      { name: 'SIH_Winner_Certificate.pdf', type: 'Certificate' },
      { name: 'Team_Photo_Stage.jpg', type: 'Photo' },
      { name: 'Project_Code_Report.pdf', type: 'Report' }
    ]
  },
  {
    id: 'ACH-2042',
    student: 'Sneha Reddy (AIDS, 3rd Year)',
    type: 'Placement',
    competition: 'Microsoft IDC On-Campus',
    level: 'Tier-1 Company',
    year: '2024-25',
    dept: 'AIDS',
    mentor: 'Dr. Priya Nair',
    status: 'Verified',
    documents: [
      { name: 'Microsoft_Offer_Letter.pdf', type: 'Offer Letter' },
      { name: 'TPO_Verification.pdf', type: 'Verification' }
    ]
  },
  {
    id: 'ACH-2043',
    student: 'Karan Singh (ME, 4th Year)',
    type: 'Sports',
    competition: 'Inter-University Athletics',
    level: 'State Level',
    year: '2023-24',
    dept: 'ME',
    mentor: 'Prof. Anil Desai',
    status: 'Pending Verification',
    documents: [
      { name: 'Gold_Medal_Certificate.pdf', type: 'Certificate' },
      { name: 'Event_Photos.zip', type: 'Photo' }
    ]
  }
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dept = searchParams.get('dept');
  const year = searchParams.get('year');
  const type = searchParams.get('type');
  const query = searchParams.get('q')?.toLowerCase();

  let results = [...achievementsStore];

  if (dept && dept !== 'ALL') {
    results = results.filter(a => a.dept.toLowerCase() === dept.toLowerCase());
  }

  if (year && year !== 'ALL') {
    results = results.filter(a => a.year === year);
  }

  if (type && type !== 'ALL') {
    results = results.filter(a => a.type.toLowerCase() === type.toLowerCase());
  }

  if (query) {
    results = results.filter(a =>
      a.student.toLowerCase().includes(query) ||
      a.competition.toLowerCase().includes(query) ||
      a.mentor.toLowerCase().includes(query)
    );
  }

  return NextResponse.json({
    success: true,
    total: results.length,
    data: results
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.student || !body.competition) {
      return NextResponse.json({ success: false, error: 'Student name and Competition are required' }, { status: 400 });
    }

    const newRecord: StudentAchievement = {
      id: body.id || `ACH-${Date.now().toString().slice(-4)}`,
      student: body.student,
      type: body.type || 'Hackathon',
      competition: body.competition,
      level: body.level || 'National Level',
      year: body.year || '2025-26',
      dept: body.dept || 'CSE',
      mentor: body.mentor || 'Department Mentor',
      status: body.status || 'Verified',
      documents: body.documents || [{ name: 'Achievement_Proof.pdf', type: 'Certificate' }]
    };

    achievementsStore.unshift(newRecord);

    return NextResponse.json({
      success: true,
      message: 'Student achievement recorded successfully',
      data: newRecord
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Invalid achievement payload' }, { status: 400 });
  }
}
