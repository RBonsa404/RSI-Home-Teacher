export type Role = 'ETUDIANT' | 'DELEGUE' | 'CONTRIBUTEUR' | 'ADMIN';

export interface Profil {
  id: string; prenom: string; nom: string; email: string; initiales: string; roles: Role[];
  promotion: { id: string; libelle: string; anneeAcademique: string } | null;
  xpTotal: number; serieJours: number; rang: string; membreClub: boolean; masqueClassement: boolean;
}
export interface SessionDto { jetonAcces: string; expireDans: number; profil: Profil; }
export interface MatiereResume { id: string; intitule: string; couleur: string; }
export interface Devoir {
  id: string; matiere: MatiereResume; type: string; debut: string; dureeMinutes: number; salle: string | null;
  coefficient: number; statut: string; joursRestants: number; moduleId: string | null; preparation: number; planId: string | null;
  commentaire: string | null;
}
export interface Seance {
  id: string; date: string; heureDebut: string | null; dureeMin: number; type: string; statut: string; niveauId: string | null;
  titre: string; detail: string; moduleId: string | null; matiere: MatiereResume; devoirId: string;
}
export interface Plan {
  id: string; devoir: Devoir; version: number; genereLe: string; preparationActuelle: number; preparationPrevue: number; coursJusquAu: string | null;
  alerte: string | null; seancesFaites: number; seancesAVenir: number; seancesManquees: number; seances: Seance[];
}
export interface Aujourdhui {
  date: string; prenom: string; message: string; seances: Seance[]; cartesDues: number; prochainsDevoirs: Devoir[];
  serieJours: number; xpSemaine: number; xpTotal: number; rang: string; devoirPrincipal: Devoir | null;
}
export interface Cours { jour: number; heureDebut: string; heureFin: string; matiere: string; couleur: string; type: string; salle: string | null; }
export interface Semaine { debut: string; seances: Seance[]; cours: Cours[]; devoirs: Devoir[]; }
export interface ModuleResume {
  id: string; titre: string; description: string | null; matiere: string; couleur: string; nbNiveaux: number; niveauxSolides: number;
  nbCartes: number; nbQuestions: number; prochainDevoir: string | null; preparation: number;
}
export interface NiveauEtat {
  id: string; ordre: number; titre: string; objectifs: string | null; dureeEstimeeMin: number; maitrise: number; ficheLue: boolean;
  meilleurScore: number; verrouille: boolean; nbCartes: number; nbQuestions: number;
}
export interface ParcoursDto { module: ModuleResume; niveaux: NiveauEtat[]; pointsFaibles: { questionId: string; enonce: string; nbErreurs: number }[]; }
export interface Carte { id: string; niveauId: string; recto: string; verso: string; indice: string | null; boite: number; }
export interface NiveauDetail {
  id: string; moduleId: string; module: string; couleur: string; ordre: number; titre: string; objectifs: string | null; fiche: string;
  referencesPages: string | null; dureeEstimeeMin: number; seuilReussite: number; maitrise: number; ficheLue: boolean; meilleurScore: number;
  cartes: Carte[]; nbQuestions: number; niveauSuivantId: string | null; nbNiveaux: number;
}
export interface QuestionDto {
  id: string; type: string; enonce: string; extraitCode: string | null; langage: string | null;
  choix: { id: string; libelle: string }[]; plusieursReponses: boolean; motsCles: string[];
}
export interface Lancement { tentativeId: string; type: string; titre: string; dureeMaxMin: number | null; debut: string; questions: QuestionDto[]; }
export interface Reponse { questionId: string; choix?: string[]; texte?: string; autoEvaluation?: boolean; }
export interface Resultat {
  score: number; reussie: boolean; seuil: number; noteSur20: number | null; xpGagne: number; maitrise: number | null;
  niveauSuivantDebloque: boolean; erreurs: number;
  corrections: { questionId: string; enonce: string; correcte: boolean; bonneReponse: string; explication: string | null }[];
}
export interface NotificationDto { id: string; type: string; titre: string; corps: string; lien: string | null; creeLe: string; lue: boolean; }
export interface LigneClassement { rang: number; nom: string; initiales: string; xp: number; moi: boolean; }
export interface Badge { code: string; libelle: string; description: string; icone: string; obtenu: boolean; obtenuLe: string | null; }
export interface Matiere { id: string; code: string; intitule: string; couleur: string; enseignant: string | null; }
export interface Creneau { jour: number; heureDebut: string; heureFin: string; }
export interface Preferences { minutesParJour: number; heureRappel: string; joursRepos: number[]; notifications: boolean; }
