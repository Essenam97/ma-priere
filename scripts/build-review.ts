import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { SUBJECTS } from '../src/data/subjects';
import type { Verse } from '../src/data/verse';

const root = join(__dirname, '..');
const verses: Verse[] = JSON.parse(readFileSync(join(root, 'src', 'data', 'verses.json'), 'utf8'));

const lines: string[] = [
  '# Versets à relire',
  '',
  `${verses.length} versets, texte Louis Segond 1910 extrait de sources/fraLSG_vpl.txt.`,
  'Les phrases de prière marquées « brouillon » sont à valider avant publication.',
  'Un verset rattaché à plusieurs sujets apparaît dans chacun.',
  '',
  'Ce fichier est généré par `npm run verses:review`. Je fais mes corrections dans scripts/references.ts.',
];

for (const subject of SUBJECTS) {
  const list = verses.filter((verse) => verse.sujets.includes(subject.id));
  lines.push('', `## ${subject.name} (${list.length})`, '', `_${subject.description}_`);
  for (const verse of list) {
    const others = verse.sujets.filter((id) => id !== subject.id);
    lines.push(
      '',
      `### ${verse.reference}${others.length ? ` (aussi : ${others.join(', ')})` : ''}`,
      '',
      `> ${verse.texte}`,
      '',
      `- [ ] Prière${verse.priereBrouillon ? ' (brouillon)' : ''} : ${verse.priere}`,
    );
  }
}

writeFileSync(join(root, 'versets-a-relire.md'), `${lines.join('\n')}\n`);
console.log('versets-a-relire.md généré.');
