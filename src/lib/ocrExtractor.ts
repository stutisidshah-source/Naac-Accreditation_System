import { createWorker } from 'tesseract.js';
import path from 'path';

/**
 * High-Performance Optical Character Recognition (OCR) Extractor for images.
 * Uses a persistent warm singleton worker to eliminate repeated 11-second cold boots.
 * Automatically recovers if worker terminates or errors.
 *
 * Certificates are read in two steps: a fast full-page pass, then the recipient's name line is
 * re-read on its own at high zoom (decorative fonts and dotted leaders often drop letters in the
 * first pass, e.g. "Ruchika" -> "Chika"). That costs ~150 ms instead of 7 s for a full-page upscale.
 */
let warmWorker: any = null;
let workerInitPromise: Promise<any> | null = null;
// Tesseract jobs and parameter changes must not interleave between concurrent uploads
let ocrQueue: Promise<unknown> = Promise.resolve();

async function getWarmWorker(): Promise<any> {
  if (warmWorker) return warmWorker;
  if (workerInitPromise) return workerInitPromise;

  workerInitPromise = (async () => {
    try {
      const workerPath = path.resolve(process.cwd(), 'node_modules/tesseract.js/src/worker-script/node/index.js');
      const worker = await createWorker('eng', 1, {
        workerPath: workerPath,
        ...(process.env.VERCEL ? { cachePath: '/tmp/tesseract' } : {}),
        logger: () => {}
      });
      warmWorker = worker;
      return worker;
    } catch (err) {
      console.error('[ocrExtractor] Worker initialization error:', err);
      warmWorker = null;
      throw err;
    } finally {
      workerInitPromise = null;
    }
  })();

  return workerInitPromise;
}

// Background pre-warming when module loads (skip during build or Vercel serverless init)
if (typeof window === 'undefined' && process.env.NEXT_PHASE !== 'phase-production-build' && !process.env.VERCEL) {
  setTimeout(() => {
    getWarmWorker().catch(() => {});
  }, 1000);
}

interface OcrLine {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
}

const RECIPIENT_CUE = /certify|certificate of|awarded to|presented to|conferred/i;
const ACTION_CUE = /^\W*(has|have)\s+(successfully\s+)?(attended|participated|completed|secured|won|undergone)/i;

/** Lines that most likely hold the recipient's name (after "certify that", before "has attended"). */
function recipientCandidates(lines: OcrLine[]): number[] {
  const picked = new Set<number>();
  lines.forEach((l, i) => {
    if (RECIPIENT_CUE.test(l.text)) {
      picked.add(i);
      if (i + 1 < lines.length) picked.add(i + 1);
    }
    if (ACTION_CUE.test(l.text.trim()) && i > 0) picked.add(i - 1);
  });
  return [...picked].filter(i => lines[i].text.trim().length > 3).slice(0, 4);
}

async function rereadLine(worker: any, image: Buffer, line: OcrLine): Promise<string | null> {
  try {
    const sharp = (await import('sharp')).default;
    const meta = await sharp(image).metadata();
    if (!meta.width || !meta.height) return null;
    const pad = 12;
    const left = Math.max(0, Math.floor(line.bbox.x0) - pad);
    const top = Math.max(0, Math.floor(line.bbox.y0) - pad);
    const width = Math.min(meta.width - left, Math.ceil(line.bbox.x1 - line.bbox.x0) + 2 * pad);
    const height = Math.min(meta.height - top, Math.ceil(line.bbox.y1 - line.bbox.y0) + 2 * pad);
    if (width < 20 || height < 8) return null;
    const scale = Math.max(3, Math.round(120 / height));
    const crop = await sharp(image)
      .extract({ left, top, width, height })
      .resize({ height: height * scale, kernel: 'lanczos3' })
      .grayscale()
      .normalize()
      .sharpen()
      .png()
      .toBuffer();
    await worker.setParameters({ tessedit_pageseg_mode: '6' }); // single block - copes with dotted leaders better than single-line mode
    const res = await worker.recognize(crop);
    return res.data.text.replace(/\s+/g, ' ').trim() || null;
  } catch {
    return null;
  } finally {
    await worker.setParameters({ tessedit_pageseg_mode: '3' }).catch(() => {});
  }
}

async function recognizeWithRefinement(worker: any, imageBuffer: Buffer): Promise<string> {
  const ret = await worker.recognize(imageBuffer, {}, { blocks: true, text: true });
  const lines: OcrLine[] = (ret.data.blocks || []).flatMap((b: any) =>
    b.paragraphs.flatMap((p: any) => p.lines.map((l: any) => ({ text: l.text, bbox: l.bbox })))
  );
  if (lines.length === 0) {
    return ret.data.text ? ret.data.text.replace(/\s+/g, ' ').trim() : '';
  }

  const out = lines.map(l => l.text.replace(/\s+/g, ' ').trim());
  for (const i of recipientCandidates(lines)) {
    const refined = await rereadLine(worker, imageBuffer, lines[i]);
    // keep the refined line only when it still looks like text (not noise)
    if (refined && /[A-Za-z]{3,}/.test(refined)) out[i] = refined;
  }
  // one line per row so the classifier can reason about layout (date line -> name line)
  return out.filter(Boolean).join('\n');
}

export async function extractTextFromImage(imageBuffer: Buffer, timeoutMs = 4000): Promise<string> {
  try {
    const job = ocrQueue.then(async () => {
      try {
        const worker = await getWarmWorker();
        return await recognizeWithRefinement(worker, imageBuffer);
      } catch (err) {
        console.warn('[ocrExtractor] Recognition error, resetting warm worker:', err);
        if (warmWorker) {
          try { await warmWorker.terminate(); } catch {}
          warmWorker = null;
        }
        return '';
      }
    });
    ocrQueue = job.catch(() => '');

    const timeoutPromise = new Promise<string>((resolve) => {
      setTimeout(() => resolve(''), timeoutMs);
    });

    return await Promise.race([job, timeoutPromise]);
  } catch (error) {
    console.error('Tesseract OCR error:', error);
    return '';
  }
}
