import { NextResponse } from 'next/server';
import { SYLLABUS_COURSES } from '@/lib/mockData';

let coursesStore = [...SYLLABUS_COURSES];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dept = searchParams.get('dept');
  const query = searchParams.get('q')?.toLowerCase();

  let results = [...coursesStore];

  if (dept && dept !== 'ALL') {
    results = results.filter(c => c.dept.toLowerCase() === dept.toLowerCase());
  }

  if (query) {
    results = results.filter(c =>
      c.code.toLowerCase().includes(query) ||
      c.title.toLowerCase().includes(query) ||
      c.faculty.toLowerCase().includes(query)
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
    if (!body.code || !body.title) {
      return NextResponse.json({ success: false, error: 'Course code and title are required' }, { status: 400 });
    }

    const newCourse = {
      code: body.code,
      title: body.title,
      dept: body.dept || 'CSE',
      faculty: body.faculty || 'Unassigned',
      hoursCompleted: Number(body.hoursCompleted) || 0,
      totalHours: Number(body.totalHours) || 45,
      unitsCompleted: Number(body.unitsCompleted) || 0,
      totalUnits: Number(body.totalUnits) || 5,
      status: body.status || 'On Schedule'
    };

    coursesStore.push(newCourse);

    return NextResponse.json({
      success: true,
      message: 'Course tracker created successfully',
      data: newCourse
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Invalid syllabus payload' }, { status: 400 });
  }
}
