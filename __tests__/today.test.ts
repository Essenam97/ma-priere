import { VERSES } from '../src/data/verses';
import { getTodayVerse } from '../src/domain/today';

const NOW = new Date(2025, 11, 1, 15, 0);

describe('getTodayVerse', () => {
  it('reprend le dernier verset envoyé aujourd’hui', () => {
    const history = [
      { verseId: VERSES[0].id, subjectId: VERSES[0].sujets[0], date: new Date(2025, 11, 1, 8).toISOString() },
      { verseId: VERSES[5].id, subjectId: VERSES[5].sujets[0], date: new Date(2025, 11, 1, 13).toISOString() },
    ];
    const today = getTodayVerse(VERSES, ['paix'], history, NOW);
    expect(today?.verse.id).toBe(VERSES[5].id);
    expect(today?.fromNotification).toBe(true);
  });

  it('tire un verset stable pour la journée quand rien n’a été envoyé', () => {
    const yesterday = [{ verseId: VERSES[0].id, subjectId: VERSES[0].sujets[0], date: new Date(2025, 10, 30, 21).toISOString() }];
    const first = getTodayVerse(VERSES, ['famille'], yesterday, NOW);
    const again = getTodayVerse(VERSES, ['famille'], yesterday, new Date(2025, 11, 1, 22, 0));
    expect(first?.fromNotification).toBe(false);
    expect(first?.verse.id).toBe(again?.verse.id);
    expect(first?.verse.sujets).toContain('famille');
    expect(first?.subjectId).toBe('famille');
  });

  it('retourne null sans sujet', () => {
    expect(getTodayVerse(VERSES, [], [], NOW)).toBeNull();
  });
});
