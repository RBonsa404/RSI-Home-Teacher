import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { ModuleResume } from '../core/types';
import { jourCourt } from '../core/format';
import { Anneau } from '../shared/anneau';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-modules',
  imports: [RouterLink, Anneau, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head"><div><h2>Mes modules</h2><p>Un module par matière, découpé en niveaux courts : fiche, cartes, quiz.</p></div></div>
  <div class="grid g-auto">
    @for (m of liste(); track m.id) {
      <a class="card module-card" [routerLink]="['/modules', m.id]" [style.--c]="m.couleur">
        <div class="band"><div class="row between" style="width:100%">
          <span class="chip" style="background:rgba(255,255,255,.2);color:#fff">{{ m.prochainDevoir ? 'Devoir le ' + jourCourt(m.prochainDevoir) : 'Pas de devoir prévu' }}</span>
          <ht-icone nom="book" [taille]="26" /></div></div>
        <div class="body">
          <div class="row" style="align-items:flex-start;gap:14px">
            <div style="flex:1;min-width:0">@if (m.matiere !== m.titre) { <div class="eyebrow" [style.color]="m.couleur">{{ m.matiere }}</div> }<h3>{{ m.titre }}</h3>
              <p class="muted" style="font-size:13px;margin:0">{{ m.nbNiveaux }} niveaux · {{ m.nbCartes }} cartes · {{ m.nbQuestions }} questions</p></div>
            <ht-anneau [valeur]="m.preparation" [taille]="64" [couleur]="m.couleur" piste="var(--canvas)" legende="" />
          </div>
          <div class="row" style="gap:10px;margin-top:16px"><div class="bar" style="flex:1"><i [style.width.%]="m.nbNiveaux ? m.niveauxSolides / m.nbNiveaux * 100 : 0" [style.background]="m.couleur"></i></div>
            <small class="muted" style="font-weight:600">{{ m.niveauxSolides }}/{{ m.nbNiveaux }}</small></div>
        </div>
      </a>
    } @empty { <div class="card empty" style="grid-column:1/-1">{{ charge() ? 'Aucun module publié pour ta promo pour le moment.' : 'Chargement' }}</div> }
  </div>`,
})
export class Modules implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  readonly liste = signal<ModuleResume[]>([]);
  readonly charge = signal(false);
  readonly jourCourt = jourCourt;
  async ngOnInit() {
    try { this.liste.set(await this.api.modules()); this.charge.set(true); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
