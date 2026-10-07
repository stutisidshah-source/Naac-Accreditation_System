/**
 * Local Ollama LLM Client
 * Connects to local Ollama instance (http://127.0.0.1:11434) running llama3.1:latest.
 * Provides zero-shot document reasoning, metadata extraction, and AI Co-Pilot answers.
 */

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'llama3.1:latest';

export interface OllamaClassificationResponse {
  criterion: string;
  subCriterion: string;
  department: string;
  academicYear: string;
  docCategory: string;
  candidateName?: string;
  issuingBody?: string;
  rollNumber?: string;
  confidence: number;
  explanation: string;
}

/**
 * Checks if Ollama is running and responsive.
 */
export async function isOllamaAvailable(timeoutMs = 3000): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(`${OLLAMA_HOST}/api/tags`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Pre-warms the model so it is cached in memory.
 */
export async function prewarmOllama(): Promise<void> {
  try {
    await fetch(`${OLLAMA_HOST}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        prompt: 'ok',
        stream: false
      })
    });
  } catch {
    // ignore
  }
}

/**
 * Classifies an academic document using local llama3.1 with strict JSON output.
 */
export async function classifyDocumentWithOllama(
  extractedText: string,
  fileName: string,
  timeoutMs = 40000
): Promise<OllamaClassificationResponse | null> {
  const prompt = `You are a senior NAAC Accreditation Officer. Classify this institutional document strictly according to NAAC Criteria 1–7.

NAAC Criteria Reference:
- Criterion 1: Curricular Aspects (BoS minutes 1.1.1, syllabus revisions, value-added courses 1.2.1, internships/field projects 1.3.2, curriculum feedback ATR 1.4.1)
- Criterion 2: Teaching-Learning & Evaluation (Intake reservation 2.1.2, Student-Teacher Ratio 2.2.1, mentor-mentee/remedial 2.3.1, faculty PhD 2.4.2, CIE exams/grievance 2.5.1, CO-PO attainment 2.6.2, SSS 2.7.1)
- Criterion 3: Research, Innovations & Extension (Grants/DST/SERB 3.1.1, Incubation/startups 3.2.1, Scopus/SCI/IEEE publications 3.3.1, books ISBN 3.3.2, Patents 3.4.1, Consultancy 3.5.1, NSS/NCC extension 3.6.1, MoUs 3.7.1)
- Criterion 4: Infrastructure & Learning Resources (ICT classrooms 4.1.1, Library DELNET/IEEE subscriptions 4.2.2, Campus IT 1Gbps bandwidth 4.3.2, Maintenance AMC 4.4.1)
- Criterion 5: Student Support & Progression (Scholarships/NSP 5.1.1, Placements/higher education 5.2.1, Hackathons, Codeathons, Student Competitions, Sports, Cultural Awards, 1st/2nd/3rd Prize, Winner Certificates 5.3.1, Alumni 5.4.1)
- Criterion 6: Governance, Leadership & Management (Vision/Mission 6.1.1, E-Governance ERP 6.2.2, Faculty NPTEL/SWAYAM/FDP training 6.3.1, Teacher conference financial support 6.3.2, Financial audits 6.4.1, IQAC/AQAR/NIRF/ISO 6.5.1)
- Criterion 7: Institutional Values & Best Practices (Gender equity 7.1.1, Green/Solar/Energy audits 7.1.2, Waste/STP 7.1.3, Divyangjan disability ramps 7.1.7, Code of Conduct 7.1.9, Best Practices 7.2.1, Institutional Distinctiveness 7.3.1)

CRITICAL NAAC RULE: All hackathon winner certificates, coding competitions, ideathons, student awards, trophies, medals, and cash prizes MUST be classified under Criterion 5 (Metric 5.3.1 Sports, Cultural Awards & Hackathon Recognitions (SIH)).

Department Reference:
CSE, AIDS, IT, ECE, EEE, ME, CE, BT. Use "ALL" for campus-wide or central administration documents.

File Name: "${fileName}"
Extracted Content:
"""${extractedText.substring(0, 2500)}"""

Respond with a JSON object matching this schema:
{
  "criterion": "Criterion 1" | "Criterion 2" | "Criterion 3" | "Criterion 4" | "Criterion 5" | "Criterion 6" | "Criterion 7",
  "subCriterion": "Metric code and title (e.g. 6.3.1 Faculty Welfare & Professional Development Support)",
  "department": "CSE" | "AIDS" | "IT" | "ECE" | "EEE" | "ME" | "CE" | "BT" | "ALL",
  "academicYear": "2025-26" | "2024-25" | "2023-24" | "2022-23",
  "docCategory": "Brief document category",
  "candidateName": "Person name or empty string",
  "issuingBody": "Issuing organization or empty string",
  "rollNumber": "Roll number or empty string",
  "confidence": 95,
  "explanation": "Clear reason for this classification"
}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(`${OLLAMA_HOST}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        prompt,
        format: 'json',
        stream: false,
        options: {
          temperature: 0.1,
          num_predict: 350
        }
      }),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (!res.ok) return null;

    const data = await res.json();
    if (!data.response) return null;

    const parsed: OllamaClassificationResponse = JSON.parse(data.response);
    return parsed;
  } catch (err) {
    console.warn('Ollama classification error:', err);
    return null;
  }
}

/**
 * Executes a natural language AI query with institutional ERP context.
 */
export async function queryOllama(
  userQuery: string,
  institutionalContext: string,
  timeoutMs = 40000
): Promise<string | null> {
  const prompt = `You are Academix NAAC 360™ AI Co-Pilot, an intelligent accreditation assistant.
Answer the following user query professionally based on the institutional ERP context below.

Institutional Context:
"""
${institutionalContext}
"""

User Query: "${userQuery}"

Provide a structured, helpful response in clear Markdown (with bullet points and key metrics).`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(`${OLLAMA_HOST}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        prompt,
        stream: false,
        options: {
          temperature: 0.3,
          num_predict: 450
        }
      }),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (!res.ok) return null;
    const data = await res.json();
    return data.response || null;
  } catch (err) {
    console.warn('Ollama query generation error:', err);
    return null;
  }
}
