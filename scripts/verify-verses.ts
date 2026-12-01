import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { SUBJECT_IDS } from '../src/data/subjects';
import type { Verse } from '../src/data/verse';
import { displayReference, extractText, loadSource, parseDisplayReference, verseId } from './lib/source';

const MIN_VERSES_PER_SUBJECT = 30;

const verses: Verse[] = JSON.parse(
  readFileSync(join(__dirname, '..', 'src', 'data', 'verses.json'), 'utf8'),
);
const index = loadSource();
const errors: string[] = [];
const ids = new Set<string>();

for (const verse of verses) {
  let parsed;
  try {
    parsed = parseDisplayReference(verse.reference);
  } catch (error) {
    errors.push((error as Error).message);
    continue;
  }
  if (displayReference(parsed) !== verse.reference) {
    errors.push(`${verse.id} : référence non canonique « ${verse.reference} »`);
  }
  if (verseId(parsed) !== verse.id) errors.push(`${verse.id} : identifiant incohérent avec la référence`);
  if (ids.has(verse.id)) errors.push(`${verse.id} : identifiant en double`);
  ids.add(verse.id);

  let expected: string;
  try {
    expected = extractText(index, parsed);
  } catch (error) {
    errors.push(`${verse.id} : ${(error as Error).message}`);
    continue;
  }
  if (verse.texte !== expected) {
    errors.push(`${verse.id} : texte différent de la source\n  json   : ${verse.texte}\n  source : ${expected}`);
  }
  if (verse.sujets.length === 0) errors.push(`${verse.id} : aucun sujet`);
  for (const subject of verse.sujets) {
    if (!SUBJECT_IDS.includes(subject)) errors.push(`${verse.id} : sujet inconnu ${subject}`);
  }
  if (!verse.priere.trim()) errors.push(`${verse.id} : phrase de prière vide`);
}

for (const subject of SUBJECT_IDS) {
  const count = verses.filter((verse) => verse.sujets.includes(subject)).length;
  if (count < MIN_VERSES_PER_SUBJECT) {
    errors.push(`Sujet ${subject} : ${count} versets, il en faut au moins ${MIN_VERSES_PER_SUBJECT}`);
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} erreur(s).`);
  process.exit(1);
}
console.log(`${verses.length} versets conformes au fichier source.`);
