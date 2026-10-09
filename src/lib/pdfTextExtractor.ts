// pdf-parse's package entry runs a debug routine on import; load the library file directly.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse: (data: Buffer) => Promise<{ text: string }> = require('pdf-parse/lib/pdf-parse.js');

/**
 * Some generators (e.g. Coursera/Chromium) emit letter-spaced text such as "Ruc hi ka  Pa ti l":
 * single spaces fall inside words, 2+ spaces separate words. Rebuild the words for those lines.
 */
function repairLetterSpacing(line: string): string {
  const t = line.trim();
  if (!/\S {2,}\S/.test(t)) return t.replace(/[ \t]+/g, ' ');
  return t.split(/ {2,}/).map(w => w.replace(/ /g, '')).join(' ');
}

/**
 * Extracts readable text from a PDF buffer using a real PDF parser (handles CID fonts / ToUnicode
 * maps such as Chromium-generated Coursera certificates). Line breaks are preserved. Returns ''
 * for scanned/unreadable PDFs rather than raw byte noise, so the classifier never matches
 * keywords inside binary data.
 */
export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  try {
    const { text } = await pdfParse(buffer);
    return (text || '')
      .split(/\r?\n/)
      .map(repairLetterSpacing)
      .filter(l => l.length > 0)
      .join('\n');
  } catch (err) {
    console.warn('[pdfTextExtractor] Could not parse PDF:', err);
    return '';
  }
}
