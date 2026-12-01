import realVerses from '../src/data/verses.json';
import type { SubjectId } from '../src/data/subjects';
import type { Verse } from '../src/data/verse';
import type { RotationState } from '../src/domain/types';
import { applyServed, nextSubject, pickNextVerse, pickRandomVerse } from '../src/domain/verseSelector';

const EMPTY: RotationState = { lastSubject: null, usedInCycle: {} };

function verse(id: string, sujets: SubjectId[]): Verse {
  return { id, reference: id, texte: id, sujets, priere: '', priereBrouillon: true };
}

// Générateur pseudo-aléatoire reproductible pour les tests.
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function run(verses: Verse[], subjects: SubjectId[], count: number, random = seeded(42)) {
  let rotation = EMPTY;
  const picks = [];
  for (let i = 0; i < count; i += 1) {
    const pick = pickNextVerse(verses, subjects, rotation, random);
    rotation = pick.rotation;
    picks.push(pick);
  }
  return { picks, rotation };
}

describe('nextSubject', () => {
  it('tourne dans l’ordre canonique des sujets', () => {
    expect(nextSubject(['sante', 'paix', 'famille'], null)).toBe('paix');
    expect(nextSubject(['sante', 'paix', 'famille'], 'paix')).toBe('famille');
    expect(nextSubject(['sante', 'paix', 'famille'], 'famille')).toBe('sante');
    expect(nextSubject(['sante', 'paix', 'famille'], 'sante')).toBe('paix');
  });

  it('reprend correctement quand le dernier sujet servi a été retiré', () => {
    expect(nextSubject(['paix', 'force'], 'famille')).toBe('force');
    expect(nextSubject(['paix'], 'force')).toBe('paix');
  });

  it('refuse une sélection vide', () => {
    expect(() => nextSubject([], null)).toThrow();
  });
});

describe('pickNextVerse', () => {
  it('répartit équitablement les envois entre les sujets choisis', () => {
    const subjects: SubjectId[] = ['paix', 'finances', 'sante'];
    const { picks } = run(realVerses as Verse[], subjects, 300);
    const counts = subjects.map((id) => picks.filter((pick) => pick.subjectId === id).length);
    expect(counts).toEqual([100, 100, 100]);
  });

  it('ne répète aucun verset d’un sujet avant d’avoir épuisé son stock', () => {
    const verses = [verse('a', ['paix']), verse('b', ['paix']), verse('c', ['paix'])];
    const { picks } = run(verses, ['paix'], 3);
    expect(new Set(picks.map((pick) => pick.verse.id)).size).toBe(3);
  });

  it('recommence un cycle après épuisement sans redonner aussitôt le dernier verset', () => {
    const verses = [verse('a', ['paix']), verse('b', ['paix']), verse('c', ['paix'])];
    for (let seed = 1; seed < 50; seed += 1) {
      const { picks } = run(verses, ['paix'], 9, seeded(seed));
      for (let i = 1; i < picks.length; i += 1) {
        expect(picks[i].verse.id).not.toBe(picks[i - 1].verse.id);
      }
      for (const start of [0, 3, 6]) {
        const cycle = picks.slice(start, start + 3).map((pick) => pick.verse.id);
        expect(new Set(cycle).size).toBe(3);
      }
    }
  });

  it.each(['paix', 'amour', 'finances', 'famille', 'sante', 'force'] as SubjectId[])(
    'envoie tout le stock réel du sujet %s avant la première répétition',
    (id) => {
      const verses = realVerses as Verse[];
      const stock = verses.filter((item) => item.sujets.includes(id)).map((item) => item.id);
      const { picks } = run(verses, [id], stock.length);
      expect(picks.map((pick) => pick.verse.id).sort()).toEqual([...stock].sort());
    },
  );

  it('marque un verset partagé comme vu pour tous ses sujets', () => {
    const shared = verse('partage', ['paix', 'force']);
    const rotation = applyServed(EMPTY, shared, 'paix');
    expect(rotation.usedInCycle.paix).toEqual(['partage']);
    expect(rotation.usedInCycle.force).toEqual(['partage']);
    expect(rotation.lastSubject).toBe('paix');
  });

  it('ne choisit que des versets du sujet servi', () => {
    const { picks } = run(realVerses as Verse[], ['famille', 'amour'], 80);
    for (const pick of picks) expect(pick.verse.sujets).toContain(pick.subjectId);
  });

  it('ne modifie pas l’état de rotation reçu', () => {
    const verses = [verse('a', ['paix']), verse('b', ['paix'])];
    const before: RotationState = { lastSubject: null, usedInCycle: { paix: ['a'] } };
    const snapshot = JSON.stringify(before);
    pickNextVerse(verses, ['paix'], before);
    expect(JSON.stringify(before)).toBe(snapshot);
  });
});

describe('pickRandomVerse', () => {
  const verses = [verse('a', ['paix']), verse('b', ['famille']), verse('c', ['sante'])];

  it('reste dans les sujets choisis et respecte les exclusions', () => {
    for (let seed = 1; seed < 30; seed += 1) {
      const picked = pickRandomVerse(verses, ['paix', 'famille'], ['a'], seeded(seed));
      expect(picked?.id).toBe('b');
    }
  });

  it('retourne null quand rien n’est disponible', () => {
    expect(pickRandomVerse(verses, ['paix'], ['a'])).toBeNull();
  });
});
