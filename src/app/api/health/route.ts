import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    system: 'Academix NAAC 360™ Enterprise Portal',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    serverTime: new Date().toLocaleString(),
    features: {
      auth: 'active',
      eventsEngine: 'active',
      researchExplorer: 'active',
      documentsRepository: 'active',
      aiQueryStudio: 'active',
      reportsEngine: 'active',
      criteria1to7: 'active'
    }
  });
}
