import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { Aujourdhui as Donnees, Seance } from '../core/types';
import { dateEtHeure, heure, jourLong, jourNum, moisCourt, urgence } from '../core/format';
import { lienSeance } from '../core/routes-seance';
import { Anneau } from '../shared/anneau';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

export const ICONE_SEANCE: Record<string, string> = {
  FICHE: 'book', FLASHCARDS: 'layers', QUIZ: 'quiz', REPRISE: 'refresh', EXAMEN_BLANC: 'award', VEILLE: 'moon', REVISION_CARTES: 'layers',
};

@Component({
  selector: 'ht-aujourdhui',
  imports: [RouterLink, Anneau, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (d(); as d) {
    <div class="page-head">
      <div><p style="margin:0 0 2px">{{ majuscule(jourLong(d.date)) }}</p><h2>{{ salut() }} {{ d.prenom }}</h2></div>
      @if (d.devoirPrincipal?.planId) { <span class="offline"><ht-icone nom="check" [taille]="15" /> Ton plan est à jour</span> }
    </div>

    <section class="hero">
      <div>
        @if (d.devoirPrincipal; as dv) {
          <span class="tag"><ht-icone nom="alarm" [taille]="15" /> {{ dv.matiere.intitule }} · {{ dateEtHeure(dv.debut) }}</span>
        }
        <h2>{{ d.message }}</h2>
        @if (prochaine(); as s) { <p>{{ s.detail }} · {{ s.dureeMin }} min</p> }
        @else if (d.devoirPrincipal && !d.devoirPrincipal.planId && d.devoirPrincipal.moduleId) { <p>Le module est prêt. Ton plan répartit tout le travail jusqu'au devoir, selon tes soirs libres.</p> }
        <div class="actions">
          @if (prochaine(); as s) { <button class="btn btn-w" (click)="commencer(s)"><ht-icone nom="play" [taille]="16" /> Commencer la séance</button> }
          @else if (d.devoirPrincipal && !d.devoirPrincipal.planId && d.devoirPrincipal.moduleId) { <button class="btn btn-w" (click)="creerPlan(d.devoirPrincipal.id)"><ht-icone nom="cal" [taille]="16" /> Créer mon plan</button> }
          @else if (d.cartesDues > 0) { <a class="btn btn-w" routerLink="/cartes"><ht-icone nom="layers" [taille]="16" /> Réviser {{ d.cartesDues }} cartes</a> }
          <a class="btn btn-ghost-w" routerLink="/plan">Voir mon plan</a>
        </div>
      </div>
      @if (d.devoirPrincipal; as dv) {
        <div class="jauge"><ht-anneau [valeur]="dv.preparation" [taille]="124" /><small>J-{{ dv.joursRestants }} avant le devoir</small></div>
      }
    </section>

    <div class="tiles">
      <div class="tile"><span class="ti ti-blue"><ht-icone nom="cal" /></span><div><b>{{ faites() }}/{{ d.seances.length }}</b><small>séances du jour</small></div></div>
      <a class="tile" routerLink="/cartes"><span class="ti ti-cyan"><ht-icone nom="layers" /></span><div><b>{{ d.cartesDues }}</b><small>cartes à revoir</small></div></a>
      <div class="tile"><span class="ti ti-amber"><ht-icone nom="flame" /></span><div><b>{{ d.serieJours }}</b><small>{{ d.serieJours > 1 ? "jours d'affilée" : "jour d'affilée" }}</small></div></div>
      <a class="tile" routerLink="/classement"><span class="ti ti-violet"><ht-icone nom="trophy" /></span><div><b>+{{ d.xpSemaine }}</b><small>XP cette semaine</small></div></a>
    </div>

    <div class="grid g-main" style="margin-top:8px">
      <div>
        <h3 class="section-t">Tes séances du jour @if (d.seances.length) { <span class="more">{{ restantes() ? restantes() + ' à faire' : 'Tout est fait' }}</span> }</h3>
        @for (s of d.seances; track s.id) {
          <a class="session" [class.done]="s.statut === 'FAITE'" [style.--c]="s.matiere.couleur" (click)="commencer(s)">
            <div class="when"><b>{{ heure(s.heureDebut) }}</b><small>{{ s.dureeMin }} min</small></div>
            <span class="type"><ht-icone [nom]="icone(s.type)" [taille]="22" /></span>
            <div class="what"><div class="eyebrow">{{ s.matiere.intitule }}</div><h4>{{ s.titre }}</h4><p>{{ s.detail }}</p></div>
            @if (s.statut === 'FAITE') { <div class="check on"><ht-icone nom="check" [taille]="16" /></div> }
            @else { <span class="go"><ht-icone nom="right" /></span> }
          </a>
        } @empty {
          <div class="card empty"><div class="h-ico"><ht-icone nom="sun" [taille]="24" /></div>
            <b style="color:var(--fg)">Rien de prévu aujourd'hui</b><br>Profite, ou prends de l'avance sur ton plan.
            @if (d.cartesDues > 0) { <div style="margin-top:14px"><a class="btn btn-g btn-sm" routerLink="/cartes">Revoir {{ d.cartesDues }} cartes</a></div> }</div>
        }
      </div>
      <div class="stack side-col">
        <div class="card"><h3><span class="h-ico"><ht-icone nom="alarm" [taille]="18" /></span> Prochains devoirs <a class="more" routerLink="/devoirs">Tout voir</a></h3>
          @for (v of d.prochainsDevoirs; track v.id) {
            <div class="devoir-mini" [style.--c]="v.matiere.couleur">
              <div class="cal"><span>{{ moisCourt(v.debut) }}</span><b>{{ jourNum(v.debut) }}</b></div>
              <div style="flex:1;min-width:0"><b style="font-size:14px;display:block">{{ v.matiere.intitule }}</b>
                @if (v.moduleId) { <div class="bar" style="margin-top:7px"><i [style.width.%]="v.preparation"></i></div><small class="muted">prêt à {{ v.preparation }} %</small> }
                @else { <small class="muted">module en préparation</small> }</div>
              <span class="chip" [class]="urgence(v.joursRestants)">J-{{ v.joursRestants }}</span>
            </div>
          } @empty { <p class="muted" style="margin:0;font-size:14px">Aucun devoir saisi pour l'instant. Tes délégués s'en occupent.</p> }
        </div>
        <a class="club-card" href="https://informatique.ist-club.bf" target="_blank" rel="noopener"><img src="img/club.png" alt="">
          <div style="flex:1"><div class="eyebrow" style="color:var(--accent-text)">Club Informatique</div><b style="font-size:14px">Formations, hackathons et projets</b>
            <div class="muted" style="font-size:12.5px">Découvre les activités du Club</div></div><ht-icone nom="right" /></a>
      </div>
    </div>
  } @else { <div class="chargement">Chargement de ta journée</div> }`,
})
export class Aujourdhui implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  private notifier = inject(Notifier);
  readonly d = signal<Donnees | null>(null);
  readonly heure = heure; readonly jourLong = jourLong; readonly dateEtHeure = dateEtHeure; readonly urgence = urgence;
  readonly moisCourt = moisCourt; readonly jourNum = jourNum;
  readonly prochaine = computed(() => this.d()?.seances.find(s => s.statut === 'PLANIFIEE' || s.statut === 'EN_COURS') ?? null);
  readonly restantes = computed(() => this.d()?.seances.filter(s => s.statut !== 'FAITE').length ?? 0);
  readonly faites = computed(() => this.d()?.seances.filter(s => s.statut === 'FAITE').length ?? 0);
  readonly salut = computed(() => (new Date().getHours() >= 17 ? 'Bonsoir' : 'Bonjour'));

  async ngOnInit() { await this.charger(); }
  private async charger() {
    try { this.d.set(await this.api.aujourdhui()); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  icone(t: string) { return ICONE_SEANCE[t] ?? 'spark'; }
  majuscule(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

  async commencer(s: Seance) {
    if (s.type === 'EXAMEN_BLANC') {
      try { await this.api.agirSeance(s.id, 'COMMENCER'); } catch (e) { this.notifier.erreur(messageErreur(e)); return; }
    } else if (s.statut === 'PLANIFIEE') this.api.agirSeance(s.id, 'COMMENCER').catch(() => {});
    this.router.navigateByUrl(lienSeance(s));
  }

  async creerPlan(devoirId: string) {
    try {
      const p = await this.api.creerPlan(devoirId);
      this.notifier.ok(p.alerte ? 'Plan créé, avec une alerte : regarde ton plan.' : 'Ton plan est prêt.');
      await this.charger();
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
