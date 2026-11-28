import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Api, messageErreur } from '../core/api';
import { Session } from '../core/session';
import { ilYA } from '../core/format';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

type ModuleAtelier = { id: string; titre: string; matiere: string; couleur: string; statut: string; version: number; niveaux: number; cartes: number; questions: number; creeLe: string; auteur: boolean };

@Component({
  selector: 'ht-atelier',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head"><div><h2>Atelier de contenu</h2><p>Chaque module passe par une relecture avant publication.</p></div>
    <label class="btn btn-p"><ht-icone nom="upload" [taille]="16" /> Importer un module (JSON)<input type="file" accept=".json,application/json" hidden (change)="importer($event)"></label></div>
  <div class="card"><h3>Modules</h3>
    @for (m of modules(); track m.id) {
      <div class="list-row" style="flex-wrap:wrap">
        <span class="dot" [style.background]="m.couleur"></span>
        <div style="flex:1;min-width:220px"><b style="font-size:14px">{{ m.titre }}</b> <span class="pill-xs">v{{ m.version }}</span>
          <div class="muted" style="font-size:12.5px">{{ m.matiere }} · {{ m.niveaux }} niveaux · {{ m.cartes }} cartes · {{ m.questions }} questions · {{ ilYA(m.creeLe) }}</div></div>
        <span class="chip" [class]="classe(m.statut)">{{ libelle(m.statut) }}</span>
        <div class="row" style="gap:6px">
          @if (m.statut === 'BROUILLON') { <button class="btn btn-g" style="height:34px" (click)="action(m, 'soumettre')">Envoyer en relecture</button> }
          @if (m.statut === 'EN_RELECTURE' && !m.auteur) { <button class="btn btn-g" style="height:34px" (click)="relire(m, true)">Approuver</button>
            <button class="btn btn-o" style="height:34px" (click)="relire(m, false)">Corrections</button> }
          @if (m.statut === 'EN_RELECTURE' && session.a('ADMIN')) { <button class="btn btn-p" style="height:34px" (click)="action(m, 'publier')">Publier</button> }
          @if (m.statut === 'PUBLIE' && session.a('ADMIN')) { <button class="btn btn-o" style="height:34px" (click)="action(m, 'archiver')">Archiver</button> }
        </div>
      </div>
    } @empty { <p class="muted">Aucun module.</p> }
  </div>
  <div class="card" style="margin-top:18px"><h3><ht-icone nom="flag" [taille]="18" /> Signalements des étudiants</h3>
    @for (s of signalements(); track s.id) {
      <div class="list-row" style="flex-wrap:wrap"><div style="flex:1;min-width:220px"><span class="pill-xs">{{ s.cibleType }}</span> <b style="font-size:14px">{{ s.cible }}</b>
        <div style="font-size:13.5px;margin-top:3px">« {{ s.motif }} »</div><div class="muted" style="font-size:12px">{{ s.auteur }} · {{ ilYA(s.creeLe) }}</div></div>
        <button class="btn btn-g" style="height:34px" (click)="traiter(s.id, true)">Corrigé</button><button class="btn btn-o" style="height:34px" (click)="traiter(s.id, false)">Rejeter</button></div>
    } @empty { <p class="muted" style="margin:0">Aucun signalement ouvert.</p> }
  </div>`,
})
export class Atelier implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  readonly session = inject(Session);
  readonly ilYA = ilYA;
  readonly modules = signal<ModuleAtelier[]>([]);
  readonly signalements = signal<{ id: string; cibleType: string; cible: string; motif: string; auteur: string; creeLe: string }[]>([]);

  async ngOnInit() { await this.charger(); }
  private async charger() {
    try { const [m, s] = await Promise.all([this.api.modulesAtelier(), this.api.signalements()]); this.modules.set(m); this.signalements.set(s); }
    catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  libelle(s: string) { return ({ BROUILLON: 'Brouillon', EN_RELECTURE: 'En relecture', PUBLIE: 'Publié', ARCHIVE: 'Archivé' } as Record<string, string>)[s] ?? s; }
  classe(s: string) { return ({ BROUILLON: 'c-near', EN_RELECTURE: 'c-mid', PUBLIE: 'c-ok', ARCHIVE: 'c-neutral' } as Record<string, string>)[s] ?? ''; }
  async action(m: ModuleAtelier, a: 'soumettre' | 'publier' | 'archiver') {
    try { await this.api[a](m.id); this.notifier.ok("C'est fait."); await this.charger(); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async relire(m: ModuleAtelier, approuve: boolean) {
    const commentaire = approuve ? '' : prompt('Quelles corrections demandes-tu ?') ?? '';
    if (!approuve && !commentaire.trim()) return;
    try { await this.api.relire(m.id, approuve, commentaire); await this.charger(); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async importer(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (!f) return;
    try {
      const m = JSON.parse(await f.text());
      await this.api.importer(m);
      this.notifier.ok('Module importé en brouillon.');
      await this.charger();
    } catch (e) { this.notifier.erreur(e instanceof SyntaxError ? 'Ce fichier n\'est pas un JSON valide.' : messageErreur(e)); }
    (ev.target as HTMLInputElement).value = '';
  }
  async traiter(id: string, valide: boolean) {
    try { await this.api.traiterSignalement(id, valide); await this.charger(); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
