import { NextResponse } from 'next/server';
import { FACULTY_DATA } from '@/lib/mockData';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const faculty = FACULTY_DATA.find(f => f.id.toLowerCase() === id.toLowerCase());

  if (!faculty) {
    return NextResponse.json({
      success: false,
      error: `Faculty member with ID ${id} not found`
    }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    data: faculty
  });
}
