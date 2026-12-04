import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { ParcoursDto } from '../core/types';
import { Anneau } from '../shared/anneau';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-parcours',
  imports: [RouterLink, Anneau, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (p(); as p) {
    <section class="banner" [style.--c]="p.module.couleur">
      <div style="flex:1;min-width:260px">
        <a routerLink="/modules" class="row" style="gap:6px;font-size:13px;font-weight:600;opacity:.9"><ht-icone nom="left" [taille]="16" /> Mes modules</a>
        <h2>{{ p.module.titre }}</h2><p>{{ p.module.description }}</p>
        <div class="row" style="gap:10px;margin-top:18px;flex-wrap:wrap">
          @if (courant(); as c) { <a class="btn btn-w" [routerLink]="['/niveaux', c.id, c.ficheLue ? 'quiz' : 'fiche']"><ht-icone nom="play" [taille]="16" /> Continuer · niveau {{ c.ordre }}</a> }
          <a class="btn btn-ghost-w" [routerLink]="['/modules', p.module.id, 'examen']"><ht-icone nom="award" [taille]="16" /> Examen blanc</a>
          @if (outils()) { <a class="btn btn-ghost-w" [routerLink]="['/modules', p.module.id, 'outils']"><ht-icone nom="term" [taille]="16" /> Labo et atelier TD</a> }
          @if (ccna3()) { <a class="btn btn-ghost-w" [routerLink]="['/modules', p.module.id, 'ccna3']"><ht-icone nom="term" [taille]="16" /> Labo et commandes IOS</a> }</div>
      </div>
      <div class="jauge" style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px;border-radius:20px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22)">
        <ht-anneau [valeur]="p.module.preparation" [taille]="112" /><small style="font-weight:600">{{ p.module.niveauxSolides }}/{{ p.module.nbNiveaux }} niveaux solides</small></div>
    </section>

    <div class="grid g-main">
      <div class="path">
        @for (n of p.niveaux; track n.id) {
          <div class="lvl" [class.cur]="n.id === courant()?.id" [class.locked]="n.verrouille">
            <div class="node" [class.n-done]="n.maitrise === 4" [class.n-solid]="n.maitrise === 3" [class.n-cur]="n.maitrise < 3 && !n.verrouille" [class.n-lock]="n.verrouille">
              @if (n.maitrise >= 3) { <ht-icone nom="check" /> } @else if (n.verrouille) { <ht-icone nom="lock" [taille]="18" /> } @else { {{ n.ordre }} }</div>
            <div class="info"><h4>Niveau {{ n.ordre }} · {{ n.titre }}</h4>
              <p>{{ n.dureeEstimeeMin }} min · {{ etat(n.maitrise, n.verrouille) }}@if (n.meilleurScore) { · meilleur score {{ n.meilleurScore }} %}</p>
              @if (!n.verrouille) {
                <div class="steps"><a [routerLink]="['/niveaux', n.id, 'fiche']" [class.ok]="n.ficheLue">Fiche</a>
                  <a [routerLink]="['/niveaux', n.id, 'cartes']" [class.ok]="n.maitrise >= 3">{{ n.nbCartes }} cartes</a>
                  <a [routerLink]="['/niveaux', n.id, 'quiz']" [class.ok]="n.maitrise >= 3">Quiz · {{ n.nbQuestions }} questions</a></div>
              }</div>
            @if (n.id === courant()?.id) { <a class="btn btn-p btn-sm hide-m" [routerLink]="['/niveaux', n.id, n.ficheLue ? 'quiz' : 'fiche']">Continuer</a> }
          </div>
        }
      </div>
      <div class="stack">
        <div class="card"><h3><span class="h-ico" style="background:var(--ko-soft);color:var(--ko-text)"><ht-icone nom="target" [taille]="18" /></span> Points faibles <a class="more" routerLink="/carnet">Carnet</a></h3>
          @for (f of p.pointsFaibles; track f.questionId) { <div class="list-row"><span class="chip c-now">{{ f.nbErreurs }}×</span><span style="font-size:14px">{{ f.enonce }}</span></div> }
          @empty { <p class="muted" style="margin:0;font-size:14px">Rien pour l'instant. Les questions ratées apparaîtront ici.</p> }</div>
        <div class="card"><h3><span class="h-ico"><ht-icone nom="spark" [taille]="18" /></span> Comment ça marche</h3>
          <p class="muted" style="margin:0;font-size:14px;line-height:1.6">Lis la fiche, révise les cartes, puis réussis le quiz à 70 % pour débloquer le niveau suivant. À 90 % avec toutes les cartes bien sues, le niveau est maîtrisé.</p></div>
      </div>
    </div>
  } @else { <div class="chargement">Chargement du parcours</div> }`,
})
export class Parcours implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  readonly id = input.required<string>();
  readonly p = signal<ParcoursDto | null>(null);
  readonly courant = signal<{ id: string; ordre: number; ficheLue: boolean } | null>(null);
  // Boîte à outils (labo de calcul, atelier TD) disponible pour le module Intranet et Extranet
  readonly outils = computed(() => { const m = this.p()?.module; return !!m && /intranet/i.test(m.titre + ' ' + m.matiere); });
  // Labo d'exercices et commandes IOS du module CCNA 3
  readonly ccna3 = computed(() => { const m = this.p()?.module; return !!m && /ccna\s*3/i.test(m.titre + ' ' + m.matiere); });
  async ngOnInit() {
    try {
      const p = await this.api.parcours(this.id());
      this.p.set(p);
      this.courant.set(p.niveaux.find(n => !n.verrouille && n.maitrise < 3) ?? null);
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  etat(m: number, v: boolean) { return v ? 'se débloque à 70 % au niveau précédent' : ['à découvrir', 'fiche lue', 'en cours', 'solide', 'maîtrisé'][m]; }
}
