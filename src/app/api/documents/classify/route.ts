import { NextResponse } from 'next/server';
import { classifyDocument, ClassificationResult, auditEvidence, METRIC_METADATA_MAP, Audience } from '@/lib/documentClassifier';
import { extractTextFromPdfBuffer } from '@/lib/pdfTextExtractor';
import { extractTextFromImage } from '@/lib/ocrExtractor';
import { classifyDocumentWithOllama, isOllamaAvailable } from '@/lib/ollamaClient';
import { getActiveFramework } from '@/lib/naacFrameworkService';
import { scoreDocumentSemantically } from '@/lib/semanticClassifier';

const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.tiff', '.bmp'];

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    let fileName = 'document.pdf';
    let contentSnippet = '';
    let ocrUsed = false;
    let audience: Audience | null = null;
    const parseAudience = (v: unknown): Audience | null =>
      v === 'faculty' || v === 'student' || v === 'institution' ? v : null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      const explicitName = formData.get('fileName') as string | null;
      audience = parseAudience(formData.get('audience'));

      if (file) {
        fileName = explicitName || file.name || 'document.pdf';
        const lowerName = fileName.toLowerCase();

        // Extract text from buffer (fast PDF stream inflate or warm OCR)
        const arrayBuf = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);

        const isImage = IMAGE_EXTENSIONS.some(ext => lowerName.endsWith(ext)) || file.type.startsWith('image/');
        if (isImage) {
          // Reuses persistent warm Tesseract worker (<800ms) with 3.5s timeout safety
          contentSnippet = await extractTextFromImage(buffer, 8000);
          ocrUsed = true;
        } else if (lowerName.endsWith('.pdf') || file.type.includes('pdf')) {
          contentSnippet = await extractTextFromPdfBuffer(buffer);
        } else {
          contentSnippet = buffer.toString('utf-8');
        }
      }
    } else {
      const body = await request.json();
      fileName = body.fileName || body.name || 'document.pdf';
      contentSnippet = body.contentSnippet || body.text || '';
      audience = parseAudience(body.audience);
    }

    const activeFramework = await getActiveFramework();
    let engine = activeFramework.source === 'cloud' 
      ? `NAAC Cloud Taxonomy (${activeFramework.version})` 
      : 'NAAC QIF Taxonomy (Autonomous Manual Dec 2022)';

    // Semantic evidence (offline embeddings, ~30 ms) fused with the weighted-entity keyword score
    const semantic = await scoreDocumentSemantically(fileName, contentSnippet, activeFramework.taxonomy);
    if (semantic) engine += ' + Embeddings (MiniLM-L6)';

    // Run regulatory taxonomy classification with evidence audit
    const ruleClassification = classifyDocument(fileName, contentSnippet, activeFramework.taxonomy, semantic, audience);
    let classification: ClassificationResult = ruleClassification;

    // Tier 3: only when the keyword + embedding engines could not settle it (needs review), ask Ollama if it is running
    if (ruleClassification.needsReview && (contentSnippet.length > 20 || fileName.length > 5)) {
      const ollamaActive = await isOllamaAvailable(400);
      if (ollamaActive) {
        try {
          const ollamaRes = await classifyDocumentWithOllama(contentSnippet, fileName, 6000);
          if (ollamaRes && ollamaRes.criterion && ollamaRes.department) {
            const critSlug = ollamaRes.criterion.replace(' ', '_');
            const metricShort = (ollamaRes.subCriterion || '1.1.1').split(' ')[0];
            const canonicalBucketPath = `${ollamaRes.academicYear || '2025-26'}/${ollamaRes.department}/${critSlug}/${metricShort}`;

            const meta = METRIC_METADATA_MAP[metricShort] || {
              keyIndicator: `${ollamaRes.criterion} Standards`,
              requiredEvidence: [
                'Institutional documentation and circulars',
                'Sign-off by Head of Department / Principal',
                'Supporting registers, logs, or invoices'
              ]
            };

            classification = {
              criterion: ollamaRes.criterion,
              subCriterion: ollamaRes.subCriterion,
              department: ollamaRes.department,
              academicYear: ollamaRes.academicYear || '2025-26',
              docCategory: ollamaRes.docCategory || 'Academic Quality Record',
              confidence: Math.max(90, ollamaRes.confidence || 95),
              canonicalBucketPath,
              detectedKeywords: ['Ollama llama3.1 Zero-Shot', ...(ocrUsed ? ['Tesseract.js OCR'] : [])],
              explanation: ollamaRes.explanation || 'Classified using local Ollama llama3.1 LLM reasoning.',
              keyIndicator: meta.keyIndicator,
              requiredEvidence: meta.requiredEvidence,
              evidenceAudit: auditEvidence(`${fileName} ${contentSnippet}`, metricShort),
              extractedMetadata: {
                candidateName: ollamaRes.candidateName || undefined,
                issuingBody: ollamaRes.issuingBody || undefined,
                rollNumber: ollamaRes.rollNumber || undefined,
                courseOrTitle: fileName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')
              }
            };
            engine = 'Ollama (llama3.1:latest)';
          }
        } catch {
          classification = ruleClassification;
        }
      }
    }

    // keep the audience info and the analysed text on whichever engine produced the final answer
    classification.audience = ruleClassification.audience;
    classification.audienceGuess = ruleClassification.audienceGuess;
    classification.analysedText = contentSnippet.slice(0, 8000);

    if (ocrUsed && !classification.detectedKeywords.includes('Tesseract.js OCR')) {
      classification.detectedKeywords.unshift('Tesseract.js OCR');
    }

    return NextResponse.json({
      success: true,
      classification,
      engine,
      ocrUsed
    });
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json(
      { success: false, error: 'Document classification failed' },
      { status: 400 }
    );
  }
}
