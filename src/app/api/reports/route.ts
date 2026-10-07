import { NextResponse } from 'next/server';

export interface ReportItem {
  id: string;
  title: string;
  category: string;
  author: string;
  date: string;
  format: string;
  department?: string;
  academicYear?: string;
  status: 'Ready' | 'Generating' | 'Failed';
}

let reportsStore: ReportItem[] = [
  { id: 'RPT-1', title: 'NAAC Criterion 3 Research Synthesis AY 2025-26', category: 'Accreditation', author: 'IQAC Coordinator', date: '2026-07-20', format: 'PDF & Excel', status: 'Ready' },
  { id: 'RPT-2', title: 'HOD Monthly Faculty Workload & Publication Audit', category: 'Departmental', author: 'Dr. Arvind Kumar', date: '2026-07-15', format: 'Interactive', status: 'Ready' },
  { id: 'RPT-3', title: 'NIRF Ranking Data Points Compilation 2026', category: 'Institutional', author: 'Principal Office', date: '2026-06-30', format: 'Executive Brief', status: 'Ready' },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const query = searchParams.get('q')?.toLowerCase();

  let results = [...reportsStore];

  if (category && category !== 'ALL') {
    results = results.filter(r => r.category.toLowerCase() === category.toLowerCase());
  }

  if (query) {
    results = results.filter(r => r.title.toLowerCase().includes(query) || r.author.toLowerCase().includes(query));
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
    if (!body.title) {
      return NextResponse.json({ success: false, error: 'Report title is required' }, { status: 400 });
    }

    const newReport: ReportItem = {
      id: body.id || `RPT-${Date.now().toString().slice(-4)}`,
      title: body.title,
      category: body.category || 'Accreditation',
      author: body.author || 'Institutional User',
      date: new Date().toISOString().split('T')[0],
      format: body.format || 'Table & PDF',
      department: body.department || 'ALL',
      academicYear: body.academicYear || 'AY 2025-26',
      status: 'Ready'
    };

    reportsStore.unshift(newReport);

    return NextResponse.json({
      success: true,
      message: 'Report generated and archived successfully',
      data: newReport
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Invalid report compilation payload' }, { status: 400 });
  }
}
