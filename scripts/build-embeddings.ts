/**
 * Builds data/naac_embeddings.json - the JSON store of NAAC metric embeddings (+ labelled examples).
 * Run once, and again whenever data/naac_taxonomy.json or data/naac_examples.json changes:
 *
 *   npm run embed
 *
 * The first run downloads the ~23 MB embedding model into ./models; after that everything is offline.
 */
import fs from 'fs';
import path from 'path';
import { buildStore, EMBEDDING_MODEL } from '../src/lib/semanticClassifier';

async function main() {
  const taxonomy = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'naac_taxonomy.json'), 'utf8'));
  const started = Date.now();
  console.log(`Embedding NAAC taxonomy with ${EMBEDDING_MODEL} ...`);
  const store = await buildStore(taxonomy);
  const out = path.join(process.cwd(), 'data', 'naac_embeddings.json');
  fs.writeFileSync(out, JSON.stringify(store));
  const kb = Math.round(fs.statSync(out).size / 1024);
  console.log(
    `Done in ${((Date.now() - started) / 1000).toFixed(1)}s: ${store.entities.length} metrics x 2 vectors, ` +
      `${store.examples.length} examples, dim ${store.dim} -> data/naac_embeddings.json (${kb} KB)`
  );
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
