import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Profil, Role, SessionDto } from './types';

export const API = environment.api;

/** Session de l'étudiant : jeton d'accès en mémoire, cookie de rafraîchissement géré par le navigateur. */
@Injectable({ providedIn: 'root' })
export class Session {
  private http = inject(HttpClient);
  private router = inject(Router);
  jeton: string | null = null;
  readonly profil = signal<Profil | null>(null);
  readonly connecte = computed(() => this.profil() !== null);
  private enCours: Promise<boolean> | null = null;

  async demarrer(): Promise<void> {
    await this.rafraichir();
  }

  async connexion(email: string, motDePasse: string): Promise<void> {
    const s = await firstValueFrom(this.http.post<SessionDto>(`${API}/auth/connexion`, { email, motDePasse }, { withCredentials: true }));
    this.ouvrir(s);
  }

  ouvrir(s: SessionDto): void {
    this.jeton = s.jetonAcces;
    this.profil.set(s.profil);
  }

  /** Un seul rafraîchissement à la fois, partagé par les requêtes qui en ont besoin. */
  rafraichir(): Promise<boolean> {
    if (!this.enCours) {
      this.enCours = firstValueFrom(this.http.post<SessionDto>(`${API}/auth/rafraichir`, {}, { withCredentials: true }))
        .then(s => { this.ouvrir(s); return true; })
        .catch(() => { this.jeton = null; this.profil.set(null); return false; })
        .finally(() => setTimeout(() => (this.enCours = null), 0));
    }
    return this.enCours;
  }

  async rechargerProfil(): Promise<void> {
    const p = await firstValueFrom(this.http.get<Profil>(`${API}/moi`));
    this.profil.set(p);
  }

  async deconnexion(): Promise<void> {
    try { await firstValueFrom(this.http.post(`${API}/auth/deconnexion`, {}, { withCredentials: true })); } catch { /* sans importance */ }
    this.jeton = null;
    this.profil.set(null);
    this.router.navigateByUrl('/connexion');
  }

  a(role: Role): boolean {
    const r = this.profil()?.roles ?? [];
    return r.includes(role) || (role === 'CONTRIBUTEUR' && r.includes('ADMIN'));
  }
}
