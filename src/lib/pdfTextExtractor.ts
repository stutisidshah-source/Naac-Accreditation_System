import * as zlib from 'zlib';

/**
 * Extracts readable text, document info, and XMP metadata from a binary PDF Buffer.
 * Zero external npm dependencies — utilizes Node's built-in zlib for FlateDecode decompression.
 */
export function extractTextFromPdfBuffer(buffer: Buffer): string {
  const textChunks: string[] = [];
  const content = buffer.toString('latin1');

  // 1. Extract Document Information Dictionary (/Title, /Author, /Subject, /Keywords)
  const infoMatches = content.match(/\/(Title|Author|Subject|Keywords|Creator|Producer)\s*\((.*?)\)/gi);
  if (infoMatches) {
    infoMatches.forEach(m => {
      const cleaned = m.replace(/^\/\w+\s*\(/i, '').replace(/\)$/, '').trim();
      if (cleaned.length > 2) textChunks.push(cleaned);
    });
  }

  // 2. Extract XMP Metadata (<dc:title>, <dc:description>, <pdf:Keywords>, etc.)
  const xmpMatches = content.match(/<(?:dc|xmp|pdf):\w+>([^<]+)<\/(?:dc|xmp|pdf):\w+>/gi);
  if (xmpMatches) {
    xmpMatches.forEach(m => {
      const cleaned = m.replace(/<[^>]+>/g, ' ').trim();
      if (cleaned.length > 2) textChunks.push(cleaned);
    });
  }

  // 3. Find and inflate all compressed /FlateDecode streams
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(content)) !== null) {
    const rawStreamStr = match[1];
    const rawStreamBuf = Buffer.from(rawStreamStr, 'latin1');

    let decompressed: Buffer | null = null;
    try {
      decompressed = zlib.inflateSync(rawStreamBuf);
    } catch {
      try {
        decompressed = zlib.inflateRawSync(rawStreamBuf);
      } catch {
        // Uncompressed stream or alternate encoding
        decompressed = rawStreamBuf;
      }
    }

    if (decompressed) {
      const decStr = decompressed.toString('latin1');

      // Extract text from (text) Tj operators
      const tjMatches = decStr.match(/\(((?:[^()\\]|\\.)*)\)\s*Tj/g);
      if (tjMatches) {
        tjMatches.forEach(t => {
          const cleaned = t
            .replace(/^\(/, '')
            .replace(/\)\s*Tj$/, '')
            .replace(/\\([()\\])/g, '$1')
            .trim();
          if (cleaned.length > 1) textChunks.push(cleaned);
        });
      }

      // Extract text from [(t)(e)(x)(t)] TJ array kerning operators
      const tjArrayMatches = decStr.match(/\[((?:[^[\]]|\((?:[^()\\]|\\.)*\))*)\]\s*TJ/g);
      if (tjArrayMatches) {
        tjArrayMatches.forEach(arr => {
          const innerStrings = arr.match(/\(((?:[^()\\]|\\.)*)\)/g);
          if (innerStrings) {
            const joined = innerStrings
              .map(s => s.replace(/^\(/, '').replace(/\)$/, '').replace(/\\([()\\])/g, '$1'))
              .join('')
              .trim();
            if (joined.length > 1) textChunks.push(joined);
          }
        });
      }

      // Scan for plain readable ASCII sequences (words of length >= 4)
      const words = decStr.match(/[A-Za-z0-9\s.,:;!?&%$#@\/\-_\(\)]{5,}/g);
      if (words) {
        words.forEach(w => {
          const trimmed = w.trim();
          if (
            trimmed.length > 5 &&
            !trimmed.startsWith('/') &&
            !trimmed.includes('endobj') &&
            !trimmed.includes('Filter') &&
            !trimmed.includes('Length')
          ) {
            textChunks.push(trimmed);
          }
        });
      }
    }
  }

  // Fallback: Direct scan of uncompressed chunks in the outer file buffer
  const rawWords = content.match(/[A-Za-z0-9\s.,:;!?&%$#@\/\-_\(\)]{6,}/g);
  if (rawWords) {
    rawWords.slice(0, 40).forEach(w => {
      const trimmed = w.trim();
      if (
        !trimmed.startsWith('/') &&
        !trimmed.includes('xref') &&
        !trimmed.includes('trailer') &&
        !trimmed.includes('startxref')
      ) {
        textChunks.push(trimmed);
      }
    });
  }

  // Normalize whitespace and deduplicate consecutive words
  const fullText = textChunks.join(' ').replace(/\s+/g, ' ').trim();
  return fullText;
}
