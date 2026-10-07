import { NextResponse } from 'next/server';
import { getFacultyDb, getDatabaseStatus } from '@/lib/dbService';
import { Faculty } from '@/lib/mockData';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dept = searchParams.get('dept') || undefined;
  const query = searchParams.get('q') || undefined;

  const results = await getFacultyDb(dept, query);

  return NextResponse.json({
    success: true,
    total: results.length,
    database: getDatabaseStatus(),
    data: results
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.dept) {
      return NextResponse.json({ success: false, error: 'Name and Department are required' }, { status: 400 });
    }

    const newFaculty: Faculty = {
      id: body.id || `FAC-${Date.now().toString().slice(-4)}`,
      name: body.name,
      dept: body.dept,
      designation: body.designation || 'Assistant Professor',
      email: body.email || `${body.name.toLowerCase().replace(/\s+/g, '.')}@college.edu`,
      phone: body.phone || '+91 98765 00000',
      cabin: body.cabin || `${body.dept}-101`,
      exp: body.exp || '5 Years',
      qualification: body.qualification || 'M.Tech, Ph.D.',
      subjects: body.subjects || 'Core Engineering',
      pubsCount: Number(body.pubsCount) || 0,
      hIndex: Number(body.hIndex) || 0,
      grants: body.grants || '₹0.0 Lakhs',
      status: body.status || 'Active',
      avatar: body.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'
    };

    return NextResponse.json({
      success: true,
      message: 'Faculty member created successfully',
      data: newFaculty
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Invalid faculty payload' }, { status: 400 });
  }
}
