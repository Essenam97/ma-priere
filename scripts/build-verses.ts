import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Verse } from '../src/data/verse';
import { displayReference, extractText, loadSource, parseReference, verseId } from './lib/source';
import { REFERENCES } from './references';

const OUTPUT_PATH = join(__dirname, '..', 'src', 'data', 'verses.json');

const index = loadSource();
const seen = new Set<string>();
const verses: Verse[] = REFERENCES.map((entry) => {
  const parsed = parseReference(entry.ref);
  const id = verseId(parsed);
  if (seen.has(id)) throw new Error(`Référence en double : ${entry.ref}`);
  seen.add(id);
  return {
    id,
    reference: displayReference(parsed),
    texte: extractText(index, parsed),
    sujets: entry.subjects,
    priere: entry.prayer,
    priereBrouillon: !entry.reviewed,
  };
});

writeFileSync(OUTPUT_PATH, `${JSON.stringify(verses, null, 2)}\n`);
console.log(`${verses.length} versets écrits dans src/data/verses.json`);
