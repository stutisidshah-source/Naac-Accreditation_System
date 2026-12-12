/**
 * Offline semantic layer for the NAAC document classifier.
 *
 * - Every NAAC metric (taxonomy rule) is embedded once and stored as JSON in data/naac_embeddings.json.
 * - A small local sentence-embedding model (all-MiniLM-L6-v2, ~23 MB, ONNX, CPU) embeds the uploaded document.
 * - Cosine similarity per metric is returned as "semantic evidence" and fused with the weighted-entity
 *   keyword score inside classifyDocument(). The keyword formula itself is not modified.
 *
 * Runs fully offline once the model has been cached in ./models (npm run embed downloads it once).
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { SemanticEvidence } from './documentClassifier';

export const EMBEDDING_MODEL = 'Xenova/all-MiniLM-L6-v2';
const MODELS_DIR = path.join(process.cwd(), 'models');
const STORE_PATH = path.join(process.cwd(), 'data', 'naac_embeddings.json');
const EXAMPLES_PATH = path.join(process.cwd(), 'data', 'naac_examples.json');

interface TaxonomyRule {
  metric: string;
  category: string;
  keywords: string[];
  weight: number;
  explanation: string;
}
interface TaxonomyCriterion {
  id: string;
  name: string;
  rules: TaxonomyRule[];
}

export interface EntityRecord {
  code: string;
  criterion: string;
  metric: string;
  hash: string;
  description: number[];
  keywords: number[];
}
export interface ExampleRecord {
  id: string;
  metric: string; // metric code
  text: string;
  hash: string;
  vector: number[];
}
export interface EmbeddingStore {
  model: string;
  dim: number;
  builtAt: string;
  entities: EntityRecord[];
  examples: ExampleRecord[];
}

// ---------------------------------------------------------------------------------------------
// Embedding model (warm singleton - loaded once, reused for every upload)
// ---------------------------------------------------------------------------------------------
let extractorPromise: Promise<any> | null = null;
let modelUnavailableLogged = false;

function modelIsCached(): boolean {
  return fs.existsSync(path.join(MODELS_DIR, ...EMBEDDING_MODEL.split('/')));
}

async function getExtractor(): Promise<any> {
  if (extractorPromise) return extractorPromise;
  extractorPromise = (async () => {
    const { pipeline, env } = await import('@xenova/transformers');
    const cached = modelIsCached();
    env.cacheDir = !cached && process.env.VERCEL ? '/tmp/models' : MODELS_DIR;
    env.allowLocalModels = true;
    // After the first download the model is read from ./models - no network needed.
    env.allowRemoteModels = !cached;
    return pipeline('feature-extraction', EMBEDDING_MODEL, { quantized: true });
  })().catch(err => {
    extractorPromise = null;
    throw err;
  });
  return extractorPromise;
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const extractor = await getExtractor();
  const out: number[][] = [];
  for (const t of texts) {
    const res = await extractor(t, { pooling: 'mean', normalize: true });
    out.push(Array.from(res.data as Float32Array, v => Math.round(v * 1e5) / 1e5));
  }
  return out;
}

// Pre-warm in the background so the first upload does not pay the model start-up cost.
if (typeof window === 'undefined' && process.env.NEXT_PHASE !== 'phase-production-build') {
  setTimeout(() => {
    if (modelIsCached()) getExtractor().catch(() => {});
  }, 1500);
}

// ---------------------------------------------------------------------------------------------
// Text builders (shared by the build script and the runtime so hashes line up)
// ---------------------------------------------------------------------------------------------
const sha = (s: string) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);

export function metricCode(metric: string): string {
  return metric.split(' ')[0];
}

export function entityTexts(rule: TaxonomyRule): { description: string; keywords: string } {
  const title = rule.metric.replace(/^\S+\s+/, '');
  const explanation = rule.explanation.replace(/\s*Classified under .*$/i, '').replace(/\s*NAAC QIF .*$/i, '');
  return {
    description: `${title}. ${rule.category}. ${explanation}`.replace(/\s+/g, ' ').trim(),
    keywords: `Document about ${rule.keywords.join(', ')}`
  };
}

export function entityHash(rule: TaxonomyRule): string {
  const t = entityTexts(rule);
  return sha(`${EMBEDDING_MODEL}|${t.description}|${t.keywords}`);
}

/** Up to 3 windows of ~900 chars - MiniLM reads ~256 tokens, so long reports are scored in parts. */
export function documentChunks(fileName: string, text: string): string[] {
  const name = fileName.replace(/\.[^/.]+$/, '').replace(/[_\-.]+/g, ' ').trim();
  const body = (text || '').replace(/\s+/g, ' ').trim();
  if (!body) return name ? [name] : [];
  const chunks: string[] = [];
  const SIZE = 900;
  for (let i = 0; i < body.length && chunks.length < 3; i += SIZE) {
    chunks.push((i === 0 ? `${name}. ` : '') + body.slice(i, i + SIZE));
  }
  return chunks;
}

// ---------------------------------------------------------------------------------------------
// JSON store
// ---------------------------------------------------------------------------------------------
let storeCache: { mtimeMs: number; store: EmbeddingStore } | null = null;
const runtimeEntityCache = new Map<string, EntityRecord>(); // entities whose taxonomy text changed since build
let runtimeExamples: ExampleRecord[] | null = null;

export function loadStore(): EmbeddingStore | null {
  try {
    const stat = fs.statSync(STORE_PATH);
    if (storeCache && storeCache.mtimeMs === stat.mtimeMs) return storeCache.store;
    const store = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as EmbeddingStore;
    storeCache = { mtimeMs: stat.mtimeMs, store };
    runtimeEntityCache.clear();
    runtimeExamples = null;
    return store;
  } catch {
    return null;
  }
}

export function loadExampleSources(): { id: string; metric: string; text: string }[] {
  try {
    return JSON.parse(fs.readFileSync(EXAMPLES_PATH, 'utf8'));
  } catch {
    return [];
  }
}

export async function buildStore(taxonomy: TaxonomyCriterion[]): Promise<EmbeddingStore> {
  const entities: EntityRecord[] = [];
  for (const crit of taxonomy) {
    for (const rule of crit.rules) {
      const t = entityTexts(rule);
      const [description, keywords] = await embedTexts([t.description, t.keywords]);
      entities.push({
        code: metricCode(rule.metric),
        criterion: crit.id,
        metric: rule.metric,
        hash: entityHash(rule),
        description,
        keywords
      });
    }
  }
  const examples: ExampleRecord[] = [];
  for (const ex of loadExampleSources()) {
    const [vector] = await embedTexts([ex.text]);
    examples.push({ id: ex.id, metric: ex.metric, text: ex.text.slice(0, 160), hash: sha(ex.text), vector });
  }
  return {
    model: EMBEDDING_MODEL,
    dim: entities[0]?.description.length ?? 384,
    builtAt: new Date().toISOString(),
    entities,
    examples
  };
}

async function resolveEntities(taxonomy: TaxonomyCriterion[], store: EmbeddingStore): Promise<EntityRecord[]> {
  const byCode = new Map(store.entities.map(e => [e.code, e]));
  const resolved: EntityRecord[] = [];
  for (const crit of taxonomy) {
    for (const rule of crit.rules) {
      const code = metricCode(rule.metric);
      const hash = entityHash(rule);
      const stored = byCode.get(code);
      if (stored && stored.hash === hash) {
        resolved.push(stored);
        continue;
      }
      // taxonomy edited (e.g. keywords updated from the cloud framework) since the JSON was built
      let live = runtimeEntityCache.get(code);
      if (!live || live.hash !== hash) {
        const t = entityTexts(rule);
        const [description, keywords] = await embedTexts([t.description, t.keywords]);
        live = { code, criterion: crit.id, metric: rule.metric, hash, description, keywords };
        runtimeEntityCache.set(code, live);
      }
      resolved.push(live);
    }
  }
  return resolved;
}

const dot = (a: number[], b: number[]) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};

/**
 * Cosine similarity (vectors are L2-normalised) between a document and every NAAC metric.
 * Each metric's score is the best of: its description vector, its keyword vector, and any labelled
 * example documents filed under that metric.
 */
export async function scoreDocumentSemantically(
  fileName: string,
  text: string,
  taxonomy: TaxonomyCriterion[]
): Promise<SemanticEvidence | null> {
  const started = Date.now();
  try {
    const store = loadStore();
    if (!store || store.model !== EMBEDDING_MODEL) return null;
    const chunks = documentChunks(fileName, text);
    if (chunks.length === 0) return null;

    const [entities, docVectors] = await Promise.all([resolveEntities(taxonomy, store), embedTexts(chunks)]);

    const sims: Record<string, number> = {};
    for (const e of entities) {
      let best = 0;
      for (const v of docVectors) {
        best = Math.max(best, dot(v, e.description), dot(v, e.keywords));
      }
      sims[e.code] = best;
    }
    for (const ex of store.examples) {
      for (const v of docVectors) {
        const s = dot(v, ex.vector);
        if (sims[ex.metric] !== undefined && s > sims[ex.metric]) sims[ex.metric] = s;
      }
    }
    for (const k of Object.keys(sims)) sims[k] = Math.round(sims[k] * 1000) / 1000;
    return { sims, model: EMBEDDING_MODEL, ms: Date.now() - started };
  } catch (err) {
    if (!modelUnavailableLogged) {
      modelUnavailableLogged = true;
      console.warn('[semanticClassifier] Embeddings unavailable, using keyword scoring only:', (err as Error)?.message);
    }
    return null;
  }
}
