import { Share } from 'react-native';

import type { Verse } from '../data/verse';

export async function shareVerse(verse: Verse) {
  await Share.share({ message: `« ${verse.texte} »\n${verse.reference} (Louis Segond 1910)` });
}
