import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { ilYA } from '../core/format';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-carnet',
  imports: [RouterLink, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head"><div><h2>Mon carnet d'erreurs</h2><p>Chaque question ratée s'y range. Elle en sort après deux bonnes réponses de suite.</p></div>
    @if (liste().length) { <a class="btn btn-p" routerLink="/carnet/quiz"><ht-icone nom="play" [taille]="16" /> Rejouer mes erreurs</a> }</div>
  <div class="tiles" style="margin:0 0 22px">
    <div class="tile"><span class="ti ti-amber"><ht-icone nom="target" /></span><div><b>{{ liste().length }}</b><small>à revoir</small></div></div>
    <div class="tile"><span class="ti ti-green"><ht-icone nom="check" /></span><div><b>{{ resolues() }}</b><small>résolues</small></div></div></div>
  @for (e of liste(); track e.questionId) {
    <div class="session" [style.--c]="e.couleur"><div class="what"><div class="eyebrow">{{ e.module }} · {{ e.niveau }}</div><h4>{{ e.enonce }}</h4>
      <p>Ratée {{ e.nbErreurs }} fois · dernière fois {{ ilYA(e.derniereErreur) }}</p></div>
      <span class="chip" [class.c-now]="e.nbErreurs > 2" [class.c-near]="e.nbErreurs <= 2">{{ e.nbErreurs }}×</span></div>
  } @empty { <div class="card empty">{{ charge() ? "Ton carnet est vide. Les questions ratées s'y rangent automatiquement." : 'Chargement' }}</div> }
`,
})
export class Carnet implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  readonly ilYA = ilYA;
  readonly liste = signal<{ questionId: string; enonce: string; module: string; niveau: string; couleur: string; nbErreurs: number; derniereErreur: string }[]>([]);
  readonly resolues = signal(0);
  readonly charge = signal(false);
  async ngOnInit() {
    try { const c = await this.api.carnet(); this.liste.set(c.aRevoir); this.resolues.set(c.resolues); this.charge.set(true); }
    catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
