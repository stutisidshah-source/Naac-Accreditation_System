import fs from 'fs';
import path from 'path';
import { supabase, isSupabaseConfigured } from './supabaseClient';

export interface TaxonomyRule {
  metric: string;
  category: string;
  keywords: string[];
  weight: number;
  explanation: string;
}

export interface CriterionDefinition {
  id: string;
  name: string;
  defaultMetric: string;
  rules: TaxonomyRule[];
}

export interface NaacFrameworkConfig {
  id: string;
  frameworkName: string;
  version: string;
  institutionType: string;
  isActive: boolean;
  totalWeightage: number;
  criteriaWeights: Record<string, number>;
  taxonomy: CriterionDefinition[];
  lastSyncedAt: string;
  updatedBy: string;
  source: 'cloud' | 'local_fallback';
}

const DEFAULT_WEIGHTS: Record<string, number> = {
  'Criterion 1': 150,
  'Criterion 2': 300,
  'Criterion 3': 150,
  'Criterion 4': 100,
  'Criterion 5': 100,
  'Criterion 6': 100,
  'Criterion 7': 100,
};

let memoryCache: {
  config: NaacFrameworkConfig;
  cachedAt: number;
} | null = null;

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes cache

/**
 * Load fallback taxonomy from local JSON file
 */
export function getLocalFallbackTaxonomy(): CriterionDefinition[] {
  try {
    const filePath = path.join(process.cwd(), 'data/naac_taxonomy.json');
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('[naacFrameworkService] Warning: Could not read data/naac_taxonomy.json, using minimal fallback', err);
  }
  return [];
}

/**
 * Get the active NAAC Regulatory Framework & Taxonomy
 * Dual-Engine: Checks Supabase Cloud first; falls back to local data/naac_taxonomy.json
 */
export async function getActiveFramework(forceRefresh = false): Promise<NaacFrameworkConfig> {
  const now = Date.now();
  if (!forceRefresh && memoryCache && (now - memoryCache.cachedAt < CACHE_TTL_MS)) {
    return memoryCache.config;
  }

  // 1. Try Supabase Cloud Fetch
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('naac_framework_config')
        .select('*')
        .eq('is_active', true)
        .order('last_synced_at', { ascending: false })
        .limit(1)
        .single();

      if (!error && data && Array.isArray(data.taxonomy) && data.taxonomy.length > 0) {
        const config: NaacFrameworkConfig = {
          id: data.id || 'autonomous-2022',
          frameworkName: data.framework_name || 'NAAC Manual for Autonomous Colleges (NEP-2020)',
          version: data.version || '2022.12',
          institutionType: data.institution_type || 'Autonomous College',
          isActive: Boolean(data.is_active),
          totalWeightage: Number(data.total_weightage) || 1000,
          criteriaWeights: (data.criteria_weights as Record<string, number>) || DEFAULT_WEIGHTS,
          taxonomy: data.taxonomy as CriterionDefinition[],
          lastSyncedAt: data.last_synced_at || new Date().toISOString(),
          updatedBy: data.updated_by || 'Supabase Cloud Synchronizer',
          source: 'cloud'
        };

        memoryCache = { config, cachedAt: now };
        return config;
      }
    } catch (err) {
      console.warn('[naacFrameworkService] Cloud query failed, falling back to local taxonomy:', err);
    }
  }

  // 2. Fallback to Local Persistent File
  const localTaxonomy = getLocalFallbackTaxonomy();
  const fallbackConfig: NaacFrameworkConfig = {
    id: 'autonomous-2022',
    frameworkName: 'NAAC Manual for Autonomous Colleges (NEP-2020 Aligned)',
    version: '2022.12',
    institutionType: 'Autonomous College',
    isActive: true,
    totalWeightage: 1000,
    criteriaWeights: DEFAULT_WEIGHTS,
    taxonomy: localTaxonomy,
    lastSyncedAt: new Date().toISOString(),
    updatedBy: 'Local Resilient Engine',
    source: 'local_fallback'
  };

  memoryCache = { config: fallbackConfig, cachedAt: now };
  return fallbackConfig;
}

/**
 * Push or sync updated framework configuration to Cloud (Supabase) and local disk
 */
export async function syncFrameworkToCloud(
  updates: Partial<NaacFrameworkConfig>
): Promise<{ success: boolean; config: NaacFrameworkConfig; message: string }> {
  const current = await getActiveFramework(true);
  const updatedTaxonomy = updates.taxonomy || current.taxonomy;
  const updatedWeights = updates.criteriaWeights || current.criteriaWeights;
  const updatedName = updates.frameworkName || current.frameworkName;
  const updatedVersion = updates.version || current.version;
  const updatedType = updates.institutionType || current.institutionType;
  const totalWeightage = updates.totalWeightage || current.totalWeightage;

  const nowIso = new Date().toISOString();

  // 1. Always update local disk cache so offline mode stays in sync
  try {
    const filePath = path.join(process.cwd(), 'data/naac_taxonomy.json');
    fs.writeFileSync(filePath, JSON.stringify(updatedTaxonomy, null, 2), 'utf8');
  } catch (err) {
    console.error('[naacFrameworkService] Error writing to data/naac_taxonomy.json:', err);
  }

  let cloudSuccess = false;

  // 2. Sync to Supabase Cloud if connected
  if (isSupabaseConfigured() && supabase) {
    try {
      const payload = {
        id: current.id || 'autonomous-2022',
        framework_name: updatedName,
        version: updatedVersion,
        institution_type: updatedType,
        is_active: true,
        total_weightage: totalWeightage,
        criteria_weights: updatedWeights,
        taxonomy: updatedTaxonomy,
        last_synced_at: nowIso,
        updated_by: updates.updatedBy || 'IQAC Admin'
      };

      const { error } = await supabase
        .from('naac_framework_config')
        .upsert(payload, { onConflict: 'id' });

      if (!error) {
        cloudSuccess = true;
      } else {
        console.error('[naacFrameworkService] Supabase upsert error:', error);
      }
    } catch (err) {
      console.error('[naacFrameworkService] Cloud sync error:', err);
    }
  }

  const finalConfig: NaacFrameworkConfig = {
    id: current.id,
    frameworkName: updatedName,
    version: updatedVersion,
    institutionType: updatedType,
    isActive: true,
    totalWeightage,
    criteriaWeights: updatedWeights,
    taxonomy: updatedTaxonomy,
    lastSyncedAt: nowIso,
    updatedBy: updates.updatedBy || 'IQAC Admin',
    source: cloudSuccess ? 'cloud' : 'local_fallback'
  };

  memoryCache = { config: finalConfig, cachedAt: Date.now() };

  return {
    success: true,
    config: finalConfig,
    message: cloudSuccess 
      ? 'Framework successfully synchronized with Supabase Cloud and local cache.' 
      : 'Saved to local cache. (Supabase cloud will sync when credentials or connectivity is established).'
  };
}

/**
 * Update a specific metric's keywords, weight, or category dynamically
 */
export async function updateMetricRuleInCloud(
  criterionId: string,
  metricCode: string,
  ruleUpdates: {
    keywords?: string[];
    weight?: number;
    category?: string;
    explanation?: string;
  }
): Promise<{ success: boolean; message: string; config: NaacFrameworkConfig }> {
  const current = await getActiveFramework(true);
  const taxonomy = JSON.parse(JSON.stringify(current.taxonomy)) as CriterionDefinition[];

  const crit = taxonomy.find(c => c.id.toLowerCase() === criterionId.toLowerCase() || c.name.toLowerCase() === criterionId.toLowerCase());
  if (!crit) {
    throw new Error(`Criterion "${criterionId}" not found in active framework.`);
  }

  const rule = crit.rules.find(r => r.metric.startsWith(metricCode) || r.metric.includes(metricCode));
  if (!rule) {
    throw new Error(`Metric "${metricCode}" not found under ${criterionId}.`);
  }

  if (ruleUpdates.keywords && Array.isArray(ruleUpdates.keywords)) {
    rule.keywords = Array.from(new Set([...ruleUpdates.keywords]));
  }
  if (typeof ruleUpdates.weight === 'number') {
    rule.weight = ruleUpdates.weight;
  }
  if (ruleUpdates.category) {
    rule.category = ruleUpdates.category;
  }
  if (ruleUpdates.explanation) {
    rule.explanation = ruleUpdates.explanation;
  }

  return syncFrameworkToCloud({
    taxonomy,
    updatedBy: `Metric Edit (${metricCode})`
  });
}
