export type SubjectId = 'paix' | 'amour' | 'finances' | 'famille' | 'sante' | 'force';

export type Subject = {
  id: SubjectId;
  name: string;
  description: string;
};

export const SUBJECTS: Subject[] = [
  { id: 'paix', name: 'Paix', description: 'Anxiété, peur, inquiétude' },
  { id: 'amour', name: 'Amour', description: 'Aimer, être aimé, pardon' },
  { id: 'finances', name: 'Finances', description: 'Provision, travail, dettes' },
  { id: 'famille', name: 'Famille', description: 'Couple, enfants, parents' },
  { id: 'sante', name: 'Santé', description: 'Guérison, maladie, fatigue' },
  { id: 'force', name: 'Force dans l’épreuve', description: 'Deuil, découragement, persévérance' },
];

export const SUBJECT_IDS: SubjectId[] = SUBJECTS.map((subject) => subject.id);

export function getSubject(id: SubjectId): Subject {
  const subject = SUBJECTS.find((item) => item.id === id);
  if (!subject) throw new Error(`Sujet inconnu : ${id}`);
  return subject;
}
