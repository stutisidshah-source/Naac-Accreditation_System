/**
 * Client for the local SLM service (slm_package/server.py).
 * Returns null when the service is unreachable so callers can fall back.
 */
const SLM_URL = (process.env.SLM_SERVICE_URL || 'http://127.0.0.1:8765').replace(/\/+$/, '');
// List answers can take over a minute when the GPU is power-throttled (e.g. on battery)
const SLM_TIMEOUT_MS = Number(process.env.SLM_TIMEOUT_MS) || 180000;

export interface SlmPaper {
  id: string;
  title: string;
  year: number | null;
  venue: string | null;
  type: string | null;
  doi: string | null;
  departments: string[];
  authors: string[];
}

export interface SlmResult {
  answer: string;
  context: string;
  entities: Record<string, unknown>;
  totalMatched: number;
  papers: SlmPaper[];
  byDepartment: { name: string; count: number }[];
  byYear: { year: number; count: number }[];
}

export async function askSlm(query: string, timeoutMs = SLM_TIMEOUT_MS): Promise<SlmResult | null> {
  try {
    const res = await fetch(`${SLM_URL}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as SlmResult;
  } catch {
    return null;
  }
}
