import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API } from './session';
import {
  Aujourdhui, Badge, Carte, Creneau, Devoir, LigneClassement, Lancement, Matiere, ModuleResume, NiveauDetail, NotificationDto,
  ParcoursDto, Plan, Preferences, Profil, Reponse, Resultat, Semaine, SessionDto,
} from './types';

/** Message lisible extrait d'une réponse Problem Details. */
export function messageErreur(e: unknown): string {
  if (e instanceof HttpErrorResponse) {
    const p = e.error as { detail?: string; title?: string; erreurs?: Record<string, string> } | null;
    if (p?.erreurs) return Object.values(p.erreurs).join(' ');
    if (p?.detail) return p.detail;
    if (e.status === 0) return 'Pas de connexion au serveur. Vérifie ton réseau.';
  }
  return 'Un problème est survenu. Réessaie dans un instant.';
}

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  private get = <T>(u: string, params?: Record<string, string>) => firstValueFrom(this.http.get<T>(API + u, { params }));
  private post = <T>(u: string, b: unknown = {}) => firstValueFrom(this.http.post<T>(API + u, b));
  private put = <T>(u: string, b: unknown) => firstValueFrom(this.http.put<T>(API + u, b));
  private patch = <T>(u: string, b: unknown) => firstValueFrom(this.http.patch<T>(API + u, b));
  private del = <T>(u: string) => firstValueFrom(this.http.delete<T>(API + u));

  // comptes
  inscription = (b: { prenom: string; nom: string; email: string; motDePasse: string; codeInvitation: string }) =>
    firstValueFrom(this.http.post<{ confirmationRequise: boolean; session?: SessionDto }>(`${API}/auth/inscription`, b, { withCredentials: true }));
  verifierCode = (code: string) => this.get<{ libelle: string; anneeAcademique: string }>(`/promotions/verifier/${encodeURIComponent(code)}`);
  oubli = (email: string) => this.post(`/auth/mot-de-passe/oubli`, { email });
  reinitialiser = (jeton: string, motDePasse: string) => this.post(`/auth/mot-de-passe/reinitialiser`, { jeton, motDePasse });
  confirmer = (jeton: string) => firstValueFrom(this.http.post<SessionDto>(`${API}/auth/confirmer`, { jeton }, { withCredentials: true }));
  modifierMoi = (b: Partial<{ prenom: string; nom: string; masqueClassement: boolean }>) => this.patch<Profil>('/moi', b);
  supprimerMoi = () => this.del('/moi');
  preferences = () => this.get<Preferences>('/moi/preferences');
  ecrirePreferences = (p: Preferences) => this.put<Preferences>('/moi/preferences', p);
  disponibilites = () => this.get<Creneau[]>('/moi/disponibilites');
  ecrireDisponibilites = (c: Creneau[]) => this.put<Creneau[]>('/moi/disponibilites', c);

  // planification
  aujourdhui = () => this.get<Aujourdhui>('/aujourdhui');
  devoirs = () => this.get<Devoir[]>('/devoirs');
  devoirsPasses = () => this.get<Devoir[]>('/devoirs/passes');
  creerPlan = (devoirId: string) => this.post<Plan>(`/devoirs/${devoirId}/plan`);
  plans = () => this.get<Plan[]>('/plans');
  plan = (id: string) => this.get<Plan>(`/plans/${id}`);
  recalculer = (id: string) => this.post<Plan>(`/plans/${id}/recalculer`);
  abandonner = (id: string) => this.del(`/plans/${id}`);
  semaine = (debut?: string) => this.get<Semaine>('/semaine', debut ? { debut } : undefined);
  choisirFinCours = (id: string, coursJusquAu: string) => this.patch(`/plans/${id}`, { coursJusquAu });
  deplacerSeance = (id: string, date: string) => this.patch(`/seances/${id}`, { action: 'DEPLACER', date });
  supprimerSeance = (id: string) => this.patch(`/seances/${id}`, { action: 'SUPPRIMER' });
  agirSeance = (id: string, action: 'COMMENCER' | 'TERMINER' | 'REPORTER') => this.patch(`/seances/${id}`, { action });
  ics = (id: string) => firstValueFrom(this.http.get(`${API}/plans/${id}/calendrier.ics`, { responseType: 'text' }));

  // apprentissage
  modules = () => this.get<ModuleResume[]>('/modules');
  parcours = (id: string) => this.get<ParcoursDto>(`/modules/${id}`);
  niveau = (id: string) => this.get<NiveauDetail>(`/niveaux/${id}`);
  ficheLue = (id: string) => this.post<{ xpGagne: number }>(`/niveaux/${id}/fiche-lue`);
  cartesTerminees = (id: string) => this.post(`/niveaux/${id}/cartes-terminees`);
  cartesARevoir = () => this.get<Carte[]>('/cartes/a-revoir');
  reviser = (id: string, resultat: 'SU' | 'HESITE' | 'RATE') => this.post<{ boite: number; prochaineRevision: string; xpGagne: number }>(`/cartes/${id}/revision`, { resultat });
  sessionCartesTerminee = () => this.post('/cartes/session-terminee');
  quizNiveau = (id: string) => this.post<Lancement>(`/niveaux/${id}/tentatives`);
  examen = (moduleId: string) => this.post<Lancement>(`/modules/${moduleId}/examens-blancs`);
  quizCarnet = () => this.post<Lancement>('/carnet-erreurs/quiz');
  terminer = (tentative: string, r: Reponse[]) => this.post<Resultat>(`/tentatives/${tentative}/terminer`, r);
  carnet = () => this.get<{ aRevoir: { questionId: string; enonce: string; module: string; niveau: string; couleur: string; nbErreurs: number; derniereErreur: string }[]; resolues: number }>('/carnet-erreurs');
  signaler = (cibleType: 'FICHE' | 'FLASHCARD' | 'QUESTION', cibleId: string, motif: string) => this.post('/signalements', { cibleType, cibleId, motif });

  // motivation et notifications
  classement = (periode: string) => this.get<LigneClassement[]>('/classement', { periode });
  badges = () => this.get<Badge[]>('/moi/badges');
  notifications = () => this.get<NotificationDto[]>('/notifications');
  nonLues = () => this.get<{ nombre: number }>('/notifications/non-lues');
  lire = (id: string) => this.post(`/notifications/${id}/lue`);
  toutLire = () => this.post('/notifications/tout-lire');

  // délégué
  matieres = () => this.get<Matiere[]>('/matieres');
  ajouterMatiere = (b: { code: string; intitule: string; couleur: string; enseignant?: string }) => this.post<Matiere>('/matieres', b);
  programmerDevoir = (b: unknown) => this.post<string>('/devoirs', b);
  modifierDevoir = (id: string, b: unknown) => this.put(`/devoirs/${id}`, b);
  annulerDevoir = (id: string) => this.del(`/devoirs/${id}`);
  emploiDuTemps = () => this.get<{ id: string; matiereId: string | null; matiere: string; couleur: string; jour: number; heureDebut: string; heureFin: string; type: string; salle: string | null }[]>('/emploi-du-temps');
  ajouterCreneau = (b: unknown) => this.post<string>('/emploi-du-temps/creneaux', b);
  supprimerCreneau = (id: string) => this.del(`/emploi-du-temps/creneaux/${id}`);

  // atelier
  modulesAtelier = () => this.get<{ id: string; titre: string; matiere: string; couleur: string; statut: string; version: number; niveaux: number; cartes: number; questions: number; creeLe: string; auteur: boolean }[]>('/atelier/modules');
  importer = (m: unknown) => this.post<{ id: string }>('/atelier/modules/import', m);
  soumettre = (id: string) => this.post(`/atelier/modules/${id}/soumettre`);
  relire = (id: string, approuve: boolean, commentaire: string) => this.post(`/atelier/modules/${id}/relectures`, { approuve, commentaire });
  publier = (id: string) => this.post(`/atelier/modules/${id}/publier`);
  archiver = (id: string) => this.post(`/atelier/modules/${id}/archiver`);
  signalements = () => this.get<{ id: string; cibleType: string; cible: string; motif: string; auteur: string; creeLe: string }[]>('/atelier/signalements');
  traiterSignalement = (id: string, valide: boolean) => this.post(`/atelier/signalements/${id}`, { valide });

  // administration
  statistiques = () => this.get<{ inscrits: number; actifsSemaine: number; seancesFaites: number; seancesManquees: number; tauxSeancesFaites: number; modulesPublies: number; modulesEnRelecture: number; devoirsAVenir: number; signalementsOuverts: number; seancesParJour: number[] }>('/admin/statistiques');
  comptes = (q: string) => this.get<{ id: string; prenom: string; nom: string; email: string; statut: string; roles: string[]; promotion: string | null; xpTotal: number; derniereActivite: string | null }[]>('/admin/utilisateurs', { q });
  roles = (id: string, roles: string[]) => this.put(`/admin/utilisateurs/${id}/roles`, { roles });
  journal = () => this.get<{ creeLe: string; acteur: string; action: string; entite: string; details: string | null }[]>('/admin/journal');
}
