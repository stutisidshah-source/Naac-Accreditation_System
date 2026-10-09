/**
 * Compares the classifier modes on the labelled set in data/eval_set.json:
 *   keyword        - weighted-entity formula only
 *   embedding      - cosine similarity only
 *   hybrid (auto)  - both fused, audience (faculty / student / institution) GUESSED from the text
 *   hybrid (user)  - both fused, audience CONFIRMED by the user (what the upload dialog does)
 *
 *   npm run eval:classifier
 */
import fs from 'fs';
import path from 'path';
import { classifyDocument, Audience } from '../src/lib/documentClassifier';
import { scoreDocumentSemantically } from '../src/lib/semanticClassifier';

interface EvalDoc {
  name: string;
  source: string;
  expected: string;
  text: string;
  audience?: Audience;
}

const code = (metric: string) => metric.split(' ')[0];
const pad = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s.padEnd(n));

async function main() {
  const root = process.cwd();
  const taxonomy = JSON.parse(fs.readFileSync(path.join(root, 'data', 'naac_taxonomy.json'), 'utf8'));
  const docs: EvalDoc[] = JSON.parse(fs.readFileSync(path.join(root, 'data', 'eval_set.json'), 'utf8'));

  const rows: string[] = [];
  const hits = { keyword: 0, embedding: 0, auto: 0, user: 0 };
  let scored = 0;
  let wrongAuto = 0;
  let wrongAutoFlagged = 0;
  let audKnown = 0;
  let audRight = 0;
  let audGuessed = 0;
  let semMs = 0;

  for (const d of docs) {
    const keyword = classifyDocument(d.name, d.text, taxonomy);
    const sem = await scoreDocumentSemantically(d.name, d.text, taxonomy);
    if (sem?.ms) semMs += sem.ms;
    const auto = classifyDocument(d.name, d.text, taxonomy, sem);
    const user = classifyDocument(d.name, d.text, taxonomy, sem, d.audience ?? null);

    const embTop = sem ? Object.entries(sem.sims).sort((a, b) => b[1] - a[1])[0] : undefined;
    const kwCode = keyword.lexicalScore && keyword.lexicalScore > 0 ? code(keyword.subCriterion) : '—';
    const embCode = embTop && embTop[1] >= 0.2 ? embTop[0] : '—';
    const autoCode = code(auto.subCriterion);
    const userCode = code(user.subCriterion);

    const reviewCase = d.expected === 'REVIEW';
    if (!reviewCase) {
      scored++;
      if (kwCode === d.expected) hits.keyword++;
      if (embCode === d.expected) hits.embedding++;
      if (autoCode === d.expected) hits.auto++;
      if (userCode === d.expected) hits.user++;
      if (autoCode !== d.expected) {
        wrongAuto++;
        if (auto.needsReview) wrongAutoFlagged++;
      }
    }
    if (d.audience) {
      audKnown++;
      const g = auto.audienceGuess?.value;
      if (g) audGuessed++;
      if (g === d.audience) audRight++;
    }

    const autoOk = reviewCase ? auto.needsReview : autoCode === d.expected;
    const userOk = reviewCase ? user.needsReview : userCode === d.expected;
    rows.push(
      `${pad(d.name, 33)} want ${pad(d.expected, 6)} | audience: guess ${pad(auto.audienceGuess?.value ?? '?', 11)} real ${pad(d.audience ?? '-', 11)}` +
        ` | auto ${autoOk ? '✓' : '✗'} ${pad(autoCode, 6)}${auto.needsReview ? '⚑' : ' '} | user-confirmed ${userOk ? '✓' : '✗'} ${pad(userCode, 6)}${user.needsReview ? '⚑' : ' '}`
    );
  }

  console.log('\n' + rows.join('\n'));
  const pct = (n: number, d = scored) => `${n}/${d} (${((100 * n) / d).toFixed(0)}%)`;
  console.log('\nTop-1 metric accuracy over ' + scored + ' labelled documents');
  console.log('  keyword formula only        : ' + pct(hits.keyword));
  console.log('  embeddings only             : ' + pct(hits.embedding));
  console.log('  hybrid, audience guessed    : ' + pct(hits.auto));
  console.log('  hybrid, audience confirmed  : ' + pct(hits.user) + '   <- what the upload dialog does');
  console.log(`  audience guess: right on ${audRight}/${audKnown} documents, stayed silent on ${audKnown - audGuessed} (the user is asked)`);
  console.log(`  of the guessed-mode wrong answers, ${wrongAutoFlagged}/${wrongAuto} were flagged ⚑ for review`);
  console.log(`  embedding time: ${(semMs / docs.length).toFixed(0)} ms per document (avg, warm)`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
