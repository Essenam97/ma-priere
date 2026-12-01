import realVerses from '../src/data/verses.json';
import type { Verse } from '../src/data/verse';
import {
  activeTimes,
  excerpt,
  MAX_SCHEDULED,
  notificationContent,
  planNotifications,
  settleDelivered,
  upcomingSlots,
  WINDOW_DAYS,
} from '../src/domain/notificationPlanner';
import { DEFAULT_STATE, DEFAULT_TIMES, type NotificationSettings } from '../src/domain/types';

const verses = realVerses as Verse[];

function settings(perDay: 1 | 2 | 3, enabled = true): NotificationSettings {
  return { enabled, perDay, times: DEFAULT_TIMES };
}

// Lundi 1er décembre 2025, 10 h 30, heure locale.
const NOW = new Date(2025, 11, 1, 10, 30);

describe('activeTimes', () => {
  it('garde les perDay premières heures, triées et sans doublon', () => {
    const custom: NotificationSettings = {
      enabled: true,
      perDay: 3,
      times: [{ hour: 21, minute: 0 }, { hour: 8, minute: 0 }, { hour: 21, minute: 0 }],
    };
    expect(activeTimes(custom)).toEqual([{ hour: 8, minute: 0 }, { hour: 21, minute: 0 }]);
    expect(activeTimes(settings(1))).toEqual([{ hour: 8, minute: 0 }]);
  });
});

describe('upcomingSlots', () => {
  it('ne programme rien dans le passé et commence au prochain créneau', () => {
    const slots = upcomingSlots(settings(3), NOW);
    expect(slots[0]).toEqual(new Date(2025, 11, 1, 13, 0));
    expect(slots[1]).toEqual(new Date(2025, 11, 1, 21, 0));
    expect(slots[2]).toEqual(new Date(2025, 11, 2, 8, 0));
    for (const slot of slots) expect(slot.getTime()).toBeGreaterThan(NOW.getTime());
  });

  it('couvre 14 jours au plus', () => {
    const slots = upcomingSlots(settings(1), NOW);
    expect(slots).toHaveLength(WINDOW_DAYS);
    const last = slots[slots.length - 1];
    expect(last.getTime() - NOW.getTime()).toBeLessThanOrEqual(WINDOW_DAYS * 86_400_000);
  });

  it('reste sous la limite iOS de 64 notifications même à 3 par jour', () => {
    const slots = upcomingSlots(settings(3), NOW);
    expect(slots.length).toBe(42);
    expect(slots.length).toBeLessThanOrEqual(MAX_SCHEDULED);
    expect(MAX_SCHEDULED).toBeLessThan(64);
  });

  it('respecte le plafond demandé', () => {
    expect(upcomingSlots(settings(3), NOW, 30, 10)).toHaveLength(10);
  });

  it('ignore un créneau qui tombe dans la minute', () => {
    const almost = new Date(2025, 11, 1, 12, 59, 30);
    expect(upcomingSlots(settings(2), almost)[0]).toEqual(new Date(2025, 11, 2, 8, 0));
  });
});

describe('planNotifications', () => {
  it('ne planifie rien en pause ou sans sujet', () => {
    expect(planNotifications(verses, ['paix'], settings(2, false), DEFAULT_STATE.rotation, NOW)).toEqual([]);
    expect(planNotifications(verses, [], settings(2), DEFAULT_STATE.rotation, NOW)).toEqual([]);
  });

  it('alterne les sujets et ne répète pas de verset dans la fenêtre', () => {
    const plan = planNotifications(verses, ['paix', 'sante'], settings(2), DEFAULT_STATE.rotation, NOW);
    expect(plan).toHaveLength(28);
    plan.forEach((item, index) => expect(item.subjectId).toBe(index % 2 === 0 ? 'paix' : 'sante'));
    expect(new Set(plan.map((item) => item.verse.id)).size).toBe(plan.length);
  });
});

describe('settleDelivered', () => {
  it('verse les notifications passées dans l’historique et la rotation', () => {
    const state = {
      ...DEFAULT_STATE,
      subjects: ['paix' as const],
      scheduled: [
        { notificationId: '1', fireAt: new Date(2025, 11, 1, 8).toISOString(), verseId: verses[0].id, subjectId: 'paix' as const },
        { notificationId: '2', fireAt: new Date(2025, 11, 1, 21).toISOString(), verseId: verses[1].id, subjectId: 'paix' as const },
      ],
    };
    const settled = settleDelivered(state, verses, NOW);
    expect(settled.history.map((entry) => entry.verseId)).toEqual([verses[0].id]);
    expect(settled.rotation.usedInCycle.paix).toContain(verses[0].id);
    expect(settled.rotation.usedInCycle.paix).not.toContain(verses[1].id);
    expect(settled.scheduled.map((entry) => entry.notificationId)).toEqual(['2']);
  });

  it('ne change rien quand aucune notification n’est passée', () => {
    expect(settleDelivered(DEFAULT_STATE, verses, NOW)).toBe(DEFAULT_STATE);
  });
});

describe('contenu de la notification', () => {
  it('a le nom du sujet en titre, le début du verset et la référence en corps', () => {
    const verse = verses.find((item) => item.reference === 'Philippiens 4:6-7')!;
    const content = notificationContent(verse, 'paix');
    expect(content.title).toBe('Paix');
    expect(content.body.endsWith('\nPhilippiens 4:6-7')).toBe(true);
    expect(content.body.startsWith('Ne vous inquiétez de rien')).toBe(true);
    expect(content.data).toEqual({ verseId: verse.id, subjectId: 'paix' });
  });

  it('coupe un texte long sur un mot', () => {
    const cut = excerpt('un deux trois quatre cinq six sept huit', 20);
    expect(cut).toBe('un deux trois quatre…');
    expect(excerpt('court')).toBe('court');
  });
});
