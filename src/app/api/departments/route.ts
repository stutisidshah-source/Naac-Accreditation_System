import { NextResponse } from 'next/server';
import { DEPARTMENTS_DATA, Department } from '@/lib/mockData';

let departmentsStore: Department[] = [...DEPARTMENTS_DATA];

export async function GET() {
  return NextResponse.json({
    success: true,
    total: departmentsStore.length,
    data: departmentsStore
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.code || !body.name) {
      return NextResponse.json({ success: false, error: 'Code and Name are required' }, { status: 400 });
    }
    const newDept: Department = {
      code: body.code,
      name: body.name,
      hod: body.hod || 'Unassigned',
      facultyCount: Number(body.facultyCount) || 0,
      studentCount: Number(body.studentCount) || 0,
      pubs: Number(body.pubs) || 0,
      readiness: Number(body.readiness) || 80
    };
    departmentsStore.push(newDept);
    return NextResponse.json({ success: true, data: newDept }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Invalid department payload' }, { status: 400 });
  }
}
