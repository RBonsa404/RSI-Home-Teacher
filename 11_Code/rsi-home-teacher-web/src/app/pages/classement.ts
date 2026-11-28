import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Api, messageErreur } from '../core/api';
import { Badge, LigneClassement } from '../core/types';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-classement',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head"><div><h2>Classement de la promo</h2><p>Les points viennent des fiches lues, des cartes, des quiz et des séances tenues.</p></div>
  <div class="tabs">@for (p of periodes; track p.v) { <span [class.on]="periode() === p.v" (click)="changer(p.v)">{{ p.l }}</span> }</div></div>
  <div class="grid g-main">
    <div class="card">
      @if (podium().length === 3) {
        <div class="podium">
          @for (i of [1, 0, 2]; track i) {
            <div><div class="av" [style.background]="couleurs[i]">{{ podium()[i].initiales }}</div><b style="font-size:13px">{{ podium()[i].moi ? 'Toi' : podium()[i].nom }}</b>
              <div class="st" [style.height.px]="[100, 70, 50][i]" [style.background]="couleurs[i]">{{ i + 1 }}</div></div>
          }
        </div>
      }
      @for (l of lignes(); track l.rang) {
        <div class="rank" [class.me]="l.moi"><span class="pos">{{ l.rang }}</span><div class="avatar" style="width:32px;height:32px;font-size:12px">{{ l.initiales }}</div>
          <b style="flex:1;font-size:14px">{{ l.nom }}@if (l.moi) { (toi)}</b><span class="mono" style="font-weight:700">{{ l.xp }} XP</span></div>
      } @empty { <p class="muted">Personne n'a encore gagné de points sur cette période.</p> }
    </div>
    <div class="grid" style="align-content:start">
      <div class="card"><h3>Tes badges</h3>
        <div class="grid g3" style="gap:12px;text-align:center">
          @for (b of badges(); track b.code) {
            <div [style.opacity]="b.obtenu ? 1 : .4" [title]="b.description"><div class="fi" style="margin:0 auto 6px" [style.background]="b.obtenu ? '#fef3c7' : ''" [style.color]="b.obtenu ? '#92400e' : ''"><ht-icone [nom]="icone(b.icone)" /></div>
              <small style="font-size:12px;font-weight:600">{{ b.libelle }}</small></div>
          }</div></div>
      <p class="muted" style="font-size:12.5px">Seuls le prénom et l'initiale apparaissent. Tu peux te masquer depuis ton profil.</p>
    </div>
  </div>`,
})
export class Classement implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  readonly periodes = [{ v: 'SEMAINE', l: 'Semaine' }, { v: 'MOIS', l: 'Mois' }, { v: 'ANNEE', l: 'Année' }];
  readonly couleurs = ['linear-gradient(180deg,#fbbf24,#f59e0b)', '#94a3b8', '#1d4ed8'];
  readonly periode = signal('SEMAINE');
  readonly lignes = signal<LigneClassement[]>([]);
  readonly badges = signal<Badge[]>([]);
  readonly podium = computed(() => this.lignes().filter(l => l.xp > 0).slice(0, 3));

  async ngOnInit() { await this.charger(); this.badges.set(await this.api.badges().catch(() => [])); }
  async changer(p: string) { this.periode.set(p); await this.charger(); }
  private async charger() { try { this.lignes.set(await this.api.classement(this.periode())); } catch (e) { this.notifier.erreur(messageErreur(e)); } }
  icone(i: string) { return ({ flame: 'flame', target: 'target', award: 'award', footprints: 'spark', sunrise: 'sun', 'search-check': 'flag', 'graduation-cap': 'trophy' } as Record<string, string>)[i] ?? 'spark'; }
}
