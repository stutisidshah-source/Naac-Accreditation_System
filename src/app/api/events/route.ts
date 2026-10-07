import { NextResponse } from 'next/server';
import { getEventsDb, insertEventDb, getDatabaseStatus } from '@/lib/dbService';
import { DetailedEvent } from '@/lib/mockData';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dept = searchParams.get('dept') || undefined;
  const year = searchParams.get('year') || undefined;
  const query = searchParams.get('q') || undefined;

  let results = await getEventsDb(dept, query);

  if (year && year !== 'ALL') {
    results = results.filter(e => e.academicYear === year);
  }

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
    if (!body.name) {
      return NextResponse.json({ success: false, error: 'Event name is required' }, { status: 400 });
    }

    const newEvent: DetailedEvent = {
      id: body.id || `EVT-${Date.now()}`,
      name: body.name,
      type: body.type || 'Workshop',
      dept: body.dept || 'CSE',
      academicYear: body.academicYear || '2025-26',
      semester: body.semester || 'Odd',
      month: body.month || 'August',
      date: body.date || new Date().toISOString().split('T')[0],
      time: body.time || '10:00 AM - 04:00 PM',
      venue: body.venue || 'Campus Auditorium',
      targetAudience: (body.targetAudience as any) || 'Student',
      naacCategory: body.naacCategory || 'Criterion 3 (Research & Extension)',
      deptCategory: body.deptCategory || 'Academic Workshop',
      activityCategory: body.activityCategory || 'Skill Enhancement',
      visibility: (body.visibility as any) || 'Public',
      facultyCoordinators: Array.isArray(body.facultyCoordinators) ? body.facultyCoordinators : [body.facultyCoordinators || 'Faculty Coordinator'],
      studentCoordinators: Array.isArray(body.studentCoordinators) ? body.studentCoordinators : ['Student Lead'],
      externalGuests: Array.isArray(body.externalGuests || body.guestSpeakers) ? (body.externalGuests || body.guestSpeakers) : ['Guest Speaker'],
      participantCount: Number(body.participantCount) || 120,
      budget: body.budget || '₹25,000',
      status: (body.status as any) || 'Upcoming',
      documents: body.documents || [
        { id: '1', name: 'Event_Report.pdf', type: 'Report', size: '2.4 MB' },
        { id: '2', name: 'Attendance_List.xlsx', type: 'Attendance', size: '850 KB' }
      ]
    };

    const saved = await insertEventDb(newEvent);

    return NextResponse.json({
      success: true,
      message: 'Event created and persisted successfully',
      data: saved
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Invalid event payload' }, { status: 400 });
  }
}
