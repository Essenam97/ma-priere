import type { SubjectId } from './subjects';

// Les clés restent en français : c'est le format du fichier verses.json.
export type Verse = {
  id: string;
  reference: string;
  texte: string;
  sujets: SubjectId[];
  priere: string;
  priereBrouillon: boolean;
};
