import { NextResponse } from 'next/server';
import { getPublicationsDb, insertPublicationDb, getDatabaseStatus } from '@/lib/dbService';
import { PUBLICATION_TRENDS, Publication } from '@/lib/mockData';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dept = searchParams.get('dept') || undefined;
  const year = searchParams.get('year') || undefined;
  const type = searchParams.get('type');
  const query = searchParams.get('q') || undefined;

  let results = await getPublicationsDb(dept, query);

  if (year && year !== 'ALL') {
    results = results.filter(p => p.year === year);
  }

  if (type && type !== 'ALL') {
    results = results.filter(p => p.type.toLowerCase() === type.toLowerCase());
  }

  const totalCitations = results.reduce((acc, curr) => acc + curr.citations, 0);

  return NextResponse.json({
    success: true,
    total: results.length,
    totalCitations,
    trends: PUBLICATION_TRENDS,
    database: getDatabaseStatus(),
    data: results
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.authors) {
      return NextResponse.json({ success: false, error: 'Title and Authors are required' }, { status: 400 });
    }

    const newPub: Publication = {
      id: body.id || `PUB-${Date.now().toString().slice(-4)}`,
      title: body.title,
      authors: body.authors,
      journal: body.journal || 'International Journal of Engineering Research',
      index: body.index || 'Scopus & Web of Science (Q1)',
      citations: Number(body.citations) || 0,
      year: body.year || new Date().getFullYear().toString(),
      dept: body.dept || 'CSE',
      type: body.type || 'Journal'
    };

    const saved = await insertPublicationDb(newPub);

    return NextResponse.json({
      success: true,
      message: 'Research publication stored successfully',
      data: saved
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Invalid publication payload' }, { status: 400 });
  }
}
