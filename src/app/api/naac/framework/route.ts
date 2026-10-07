import { NextResponse } from 'next/server';
import {
  getActiveFramework,
  syncFrameworkToCloud,
  updateMetricRuleInCloud
} from '@/lib/naacFrameworkService';
import { isSupabaseConfigured } from '@/lib/supabaseClient';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get('refresh') === 'true';

    const framework = await getActiveFramework(forceRefresh);

    return NextResponse.json({
      success: true,
      framework,
      cloudConnected: isSupabaseConfigured(),
      syncedAt: framework.lastSyncedAt,
      source: framework.source
    });
  } catch (error: any) {
    console.error('Error fetching NAAC framework:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch NAAC framework' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Case 1: Granular Metric Update
    if (body.criterionId && body.metricCode && body.ruleUpdates) {
      const res = await updateMetricRuleInCloud(body.criterionId, body.metricCode, body.ruleUpdates);
      return NextResponse.json({
        success: true,
        message: res.message,
        framework: res.config
      });
    }

    // Case 2: Full Framework Sync / Update
    const res = await syncFrameworkToCloud(body);
    return NextResponse.json({
      success: true,
      message: res.message,
      framework: res.config
    });
  } catch (error: any) {
    console.error('Error updating NAAC framework:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update NAAC framework' },
      { status: 400 }
    );
  }
}

export async function PUT() {
  try {
    const framework = await getActiveFramework(true);
    return NextResponse.json({
      success: true,
      message: 'Cloud regulatory framework cache revalidated successfully.',
      framework,
      cloudConnected: isSupabaseConfigured()
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Revalidation failed' },
      { status: 500 }
    );
  }
}
