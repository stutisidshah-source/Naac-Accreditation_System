import { createWorker } from 'tesseract.js';
import path from 'path';

/**
 * High-Performance Optical Character Recognition (OCR) Extractor for images.
 * Uses a persistent warm singleton worker to eliminate repeated 11-second cold boots.
 * Automatically recovers if worker terminates or errors.
 */
let warmWorker: any = null;
let workerInitPromise: Promise<any> | null = null;

async function getWarmWorker(): Promise<any> {
  if (warmWorker) return warmWorker;
  if (workerInitPromise) return workerInitPromise;

  workerInitPromise = (async () => {
    try {
      const workerPath = path.resolve(process.cwd(), 'node_modules/tesseract.js/src/worker-script/node/index.js');
      const worker = await createWorker('eng', 1, {
        workerPath: workerPath,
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

// Background pre-warming when module loads
if (typeof window === 'undefined') {
  setTimeout(() => {
    getWarmWorker().catch(() => {});
  }, 1000);
}

export async function extractTextFromImage(imageBuffer: Buffer, timeoutMs = 4000): Promise<string> {
  try {
    const ocrPromise = (async () => {
      try {
        const worker = await getWarmWorker();
        const ret = await worker.recognize(imageBuffer);
        const text = ret.data.text ? ret.data.text.replace(/\s+/g, ' ').trim() : '';
        return text;
      } catch (err) {
        console.warn('[ocrExtractor] Recognition error, resetting warm worker:', err);
        if (warmWorker) {
          try { await warmWorker.terminate(); } catch {}
          warmWorker = null;
        }
        return '';
      }
    })();

    const timeoutPromise = new Promise<string>((resolve) => {
      setTimeout(() => resolve(''), timeoutMs);
    });

    return await Promise.race([ocrPromise, timeoutPromise]);
  } catch (error) {
    console.error('Tesseract OCR error:', error);
    return '';
  }
}
