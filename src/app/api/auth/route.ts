import { NextResponse } from 'next/server';

const DEMO_USERS = [
  {
    role: 'PRINCIPAL',
    email: 'principal@xyzengineering.edu.in',
    name: 'Dr. Rahul Sharma',
    designation: 'Principal & Director',
    department: 'Institutional Leadership',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    permissions: ['VIEW_ALL', 'APPROVE_LEVEL_5', 'EXPORT_SSR', 'MANAGE_SYSTEM']
  },
  {
    role: 'HOD',
    email: 'hod.cse@xyzengineering.edu.in',
    name: 'Dr. Arvind Kumar',
    designation: 'Professor & Head of Department',
    department: 'Computer Science & Engineering',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    permissions: ['VIEW_DEPT', 'APPROVE_LEVEL_3', 'SUBMIT_AQAR', 'MANAGE_FACULTY']
  },
  {
    role: 'FACULTY',
    email: 'faculty.cse@xyzengineering.edu.in',
    name: 'Prof. Aditi Verma',
    designation: 'Assistant Professor',
    department: 'Computer Science & Engineering',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
    permissions: ['VIEW_PERSONAL', 'SUBMIT_EVIDENCE', 'TRACK_SYLLABUS', 'UPLOAD_PROOF']
  },
  {
    role: 'IQAC',
    email: 'iqac@xyzengineering.edu.in',
    name: 'Dr. V. K. Murthy',
    designation: 'IQAC Coordinator',
    department: 'Internal Quality Assurance Cell',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80',
    permissions: ['AUDIT_CRITERIA', 'APPROVE_LEVEL_4', 'GENERATE_SSR', 'NIRF_METRICS']
  },
  {
    role: 'ADMIN',
    email: 'admin@xyzengineering.edu.in',
    name: 'System Administrator',
    designation: 'Enterprise IT Administrator',
    department: 'IT & ERP Infrastructure',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
    permissions: ['ALL_PERMISSIONS', 'USER_MANAGEMENT', 'SYSTEM_CONFIG', 'DATABASE_SYNC']
  }
];

export async function GET() {
  return NextResponse.json({
    success: true,
    availableRoles: DEMO_USERS.map(u => ({
      role: u.role,
      name: u.name,
      email: u.email,
      designation: u.designation
    }))
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, role } = body;

    let matchedUser = DEMO_USERS.find(u =>
      (role && u.role === role) ||
      (email && u.email.toLowerCase() === email.toLowerCase())
    );

    if (!matchedUser) {
      if (email && email.toLowerCase().includes('principal')) {
        matchedUser = DEMO_USERS[0];
      } else if (email && email.toLowerCase().includes('hod')) {
        matchedUser = DEMO_USERS[1];
      } else {
        matchedUser = DEMO_USERS[2]; // Faculty default
      }
    }

    return NextResponse.json({
      success: true,
      token: `naac-token-${Date.now()}-${matchedUser.role.toLowerCase()}`,
      user: matchedUser
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Authentication failed' }, { status: 400 });
  }
}
