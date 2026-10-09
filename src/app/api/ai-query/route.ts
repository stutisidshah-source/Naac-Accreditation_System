import { NextResponse } from 'next/server';
import { PUBLICATIONS_DATA, DETAILED_EVENTS, FACULTY_DATA, DEPARTMENTS_DATA } from '@/lib/mockData';
import { queryOllama, isOllamaAvailable } from '@/lib/ollamaClient';
import { askSlm } from '@/lib/slmClient';

export async function POST(request: Request) {
  try {
    const { query } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ success: false, error: 'Query string is required' }, { status: 400 });
    }

    // Primary path: fine-tuned SLM + knowledge graph (real research-paper data)
    const slm = await askSlm(query);
    if (slm) {
      return NextResponse.json({
        success: true,
        query,
        engine: 'Local SLM (Qwen2.5-0.5B + LoRA) · Knowledge Graph',
        timestamp: new Date().toISOString(),
        summary: slm.answer,
        context: slm.context,
        entities: slm.entities,
        totalMatched: slm.totalMatched,
        table: {
          columns: ['Title', 'Authors', 'Venue', 'Year', 'Type', 'Department'],
          rows: slm.papers.map(p => ({
            id: p.id,
            title: p.title,
            authors: p.authors.join(', '),
            venue: p.venue || '—',
            year: p.year ?? '—',
            type: p.type || '—',
            dept: p.departments.join(', ') || '—',
            doi: p.doi || '',
          })),
        },
        chartData: slm.byDepartment,
        timeline: slm.papers
          .filter(p => p.year)
          .map(p => ({ date: String(p.year), title: p.title, dept: p.venue || p.type || '', status: p.type || '' })),
        yearData: slm.byYear,
      });
    }

    const q = query.toLowerCase();

    // Entity matching across mock ERP records
    let matchedEvents = DETAILED_EVENTS.filter(e =>
      q.split(' ').some(token => token.length > 2 && (
        e.name.toLowerCase().includes(token) ||
        e.dept.toLowerCase().includes(token) ||
        e.type.toLowerCase().includes(token)
      ))
    );
    if (matchedEvents.length === 0) matchedEvents = DETAILED_EVENTS;

    let matchedPubs = PUBLICATIONS_DATA.filter(p =>
      q.split(' ').some(token => token.length > 2 && (
        p.title.toLowerCase().includes(token) ||
        p.dept.toLowerCase().includes(token) ||
        p.authors.toLowerCase().includes(token)
      ))
    );
    if (matchedPubs.length === 0) matchedPubs = PUBLICATIONS_DATA;

    let matchedFaculty = FACULTY_DATA.filter(f =>
      q.split(' ').some(token => token.length > 2 && (
        f.name.toLowerCase().includes(token) ||
        f.dept.toLowerCase().includes(token) ||
        f.subjects.toLowerCase().includes(token)
      ))
    );
    if (matchedFaculty.length === 0) matchedFaculty = FACULTY_DATA;

    // Build context summary for Ollama
    const contextData = `
INSTITUTIONAL METRICS & DATA:
- Total Research Publications: ${PUBLICATIONS_DATA.length} (Sample: ${PUBLICATIONS_DATA.slice(0, 3).map(p => `"${p.title}" by ${p.authors} in ${p.dept}`).join('; ')})
- Total Academic Events: ${DETAILED_EVENTS.length} (Sample: ${DETAILED_EVENTS.slice(0, 3).map(e => `"${e.name}" (${e.dept}, ${e.type}, ${e.participantCount} participants)`).join('; ')})
- Total Faculty Members: ${FACULTY_DATA.length} (Sample: ${FACULTY_DATA.slice(0, 3).map(f => `${f.name} (${f.dept}, ${f.designation})`).join('; ')})
- Active Academic Year: 2025-26
- NAAC Accreditation Focus: Criteria 1 to 7
`;

    let aiSummary = `Found ${matchedPubs.length} research publications, ${matchedEvents.length} events, and ${matchedFaculty.length} faculty matching query "${query}". Evidence dossier compliant with NAAC Criteria 3 and 6.`;
    let engine = 'Local ERP Heuristic Matcher';

    // Try Local Ollama (llama3.1:latest)
    const ollamaActive = await isOllamaAvailable(1500);
    if (ollamaActive) {
      const generated = await queryOllama(query, contextData, 15000);
      if (generated) {
        aiSummary = generated;
        engine = 'Local Ollama (llama3.1:latest)';
      }
    }

    const response = {
      success: true,
      query,
      engine,
      timestamp: new Date().toISOString(),
      summary: aiSummary,
      table: {
        columns: ['ID', 'Title / Name', 'Department', 'Metrics / Role', 'Status / Index'],
        rows: [
          ...matchedPubs.slice(0, 4).map(p => ({
            id: p.id,
            title: p.title,
            dept: p.dept,
            metric: `${p.citations} Citations`,
            badge: p.index
          })),
          ...matchedEvents.slice(0, 3).map(e => ({
            id: e.id,
            title: e.name,
            dept: e.dept,
            metric: `${e.participantCount} Participants`,
            badge: e.status
          }))
        ]
      },
      chartData: [
        { name: 'Computer Science', count: 142 },
        { name: 'AI & Data Science', count: 98 },
        { name: 'Information Tech', count: 84 },
        { name: 'Electronics (ECE)', count: 110 },
        { name: 'Mechanical (ME)', count: 75 },
      ],
      timeline: matchedEvents.map(e => ({
        date: e.date,
        title: e.name,
        dept: e.dept,
        status: e.status
      }))
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('AI Query error:', error);
    return NextResponse.json({ success: false, error: 'Query processing failed' }, { status: 500 });
  }
}
