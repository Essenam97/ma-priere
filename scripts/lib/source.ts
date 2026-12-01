import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const SOURCE_PATH = join(__dirname, '..', '..', 'sources', 'fraLSG_vpl.txt');
// Empreinte du fichier téléchargé sur eBible.org. Si elle change, je veux le savoir.
export const SOURCE_SHA256 = 'cfb948d3349cc4cc6e81c40d6e2fca7e09b9b8cf697864103e63a455880a1ea1';

const BOOK_NAMES: Record<string, string> = {
  GEN: 'Genèse', EXO: 'Exode', NUM: 'Nombres', DEU: 'Deutéronome', JOS: 'Josué',
  '1CH': '1 Chroniques', PSA: 'Psaume', PRO: 'Proverbes', ECC: 'Ecclésiaste',
  SOL: 'Cantique des cantiques', ISA: 'Ésaïe', JER: 'Jérémie', LAM: 'Lamentations',
  MIC: 'Michée', NAH: 'Nahum', ZEP: 'Sophonie', MAL: 'Malachie',
  MAT: 'Matthieu', MAR: 'Marc', LUK: 'Luc', JOH: 'Jean', ACT: 'Actes', ROM: 'Romains',
  '1CO': '1 Corinthiens', '2CO': '2 Corinthiens', GAL: 'Galates', EPH: 'Éphésiens',
  PHI: 'Philippiens', COL: 'Colossiens', '1TH': '1 Thessaloniciens', '2TH': '2 Thessaloniciens',
  '1TI': '1 Timothée', '2TI': '2 Timothée', HEB: 'Hébreux', JAM: 'Jacques', '1PE': '1 Pierre',
  '1JO': '1 Jean', '3JO': '3 Jean', REV: 'Apocalypse',
};

export type ParsedReference = {
  book: string;
  chapter: number;
  firstVerse: number;
  lastVerse: number;
};

export function parseReference(ref: string): ParsedReference {
  const match = /^([1-3]?[A-Z]{2,3}) (\d+):(\d+)(?:-(\d+))?$/.exec(ref);
  if (!match) throw new Error(`Référence mal formée : ${ref}`);
  const [, book, chapter, first, last] = match;
  if (!BOOK_NAMES[book]) throw new Error(`Livre sans nom français : ${book}`);
  const firstVerse = Number(first);
  const lastVerse = last ? Number(last) : firstVerse;
  if (lastVerse < firstVerse) throw new Error(`Plage inversée : ${ref}`);
  return { book, chapter: Number(chapter), firstVerse, lastVerse };
}

export function displayReference(parsed: ParsedReference): string {
  const verses = parsed.firstVerse === parsed.lastVerse
    ? `${parsed.firstVerse}`
    : `${parsed.firstVerse}-${parsed.lastVerse}`;
  return `${BOOK_NAMES[parsed.book]} ${parsed.chapter}:${verses}`;
}

export function verseId(parsed: ParsedReference): string {
  const slug = BOOK_NAMES[parsed.book]
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const verses = parsed.firstVerse === parsed.lastVerse
    ? `${parsed.firstVerse}`
    : `${parsed.firstVerse}-${parsed.lastVerse}`;
  return `${slug}-${parsed.chapter}-${verses}`;
}

// Je relis la référence affichée (« Philippiens 4:6-7 ») pour retrouver le code du livre.
// Ainsi la vérification ne dépend que de verses.json et du fichier source.
export function parseDisplayReference(reference: string): ParsedReference {
  const match = /^(.+) (\d+):(\d+)(?:-(\d+))?$/.exec(reference);
  if (!match) throw new Error(`Référence affichée mal formée : ${reference}`);
  const [, name, chapter, first, last] = match;
  const book = Object.keys(BOOK_NAMES).find((code) => BOOK_NAMES[code] === name);
  if (!book) throw new Error(`Livre inconnu : ${name}`);
  const firstVerse = Number(first);
  return { book, chapter: Number(chapter), firstVerse, lastVerse: last ? Number(last) : firstVerse };
}

export type SourceIndex = Map<string, string>;

export function loadSource(): SourceIndex {
  const raw = readFileSync(SOURCE_PATH);
  const hash = createHash('sha256').update(raw).digest('hex');
  if (hash !== SOURCE_SHA256) {
    throw new Error(`Le fichier source a changé (sha256 ${hash}).`);
  }
  const index: SourceIndex = new Map();
  for (const line of raw.toString('utf8').split('\n')) {
    const match = /^(\S+) (\d+):(\d+) (.*)$/.exec(line.replace(/\r$/, ''));
    if (match) index.set(`${match[1]} ${match[2]}:${match[3]}`, match[4]);
  }
  return index;
}

// Pour un passage, je joins les versets avec une espace, sans rien retoucher.
export function extractText(index: SourceIndex, parsed: ParsedReference): string {
  const parts: string[] = [];
  for (let verse = parsed.firstVerse; verse <= parsed.lastVerse; verse += 1) {
    const key = `${parsed.book} ${parsed.chapter}:${verse}`;
    const text = index.get(key);
    if (text === undefined) throw new Error(`Verset absent du fichier source : ${key}`);
    parts.push(text);
  }
  return parts.join(' ');
}
