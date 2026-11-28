import { Seance } from './types';

/** Écran à ouvrir pour une séance du plan. */
export function lienSeance(s: Seance): string {
  switch (s.type) {
    case 'FICHE': return `/niveaux/${s.niveauId}/fiche`;
    case 'FLASHCARDS': return `/niveaux/${s.niveauId}/cartes`;
    case 'QUIZ': return `/niveaux/${s.niveauId}/quiz`;
    case 'REPRISE': return `/niveaux/${s.niveauId}/fiche`;
    case 'EXAMEN_BLANC': return `/modules/${s.moduleId}/examen`;
    case 'VEILLE': return `/carnet`;
    default: return '/cartes';
  }
}
