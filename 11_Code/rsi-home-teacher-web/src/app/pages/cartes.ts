import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { Carte } from '../core/types';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-cartes',
  imports: [RouterLink, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="fc-wrap">
    @if (!charge()) { <div class="chargement">Préparation des cartes</div> }
    @else if (fini()) {
      <div class="card" style="text-align:center;padding:36px">
        <div class="h-ico" style="margin:0 auto 14px;width:56px;height:56px;border-radius:18px;background:var(--ok-soft);color:var(--ok-text)"><ht-icone nom="check" [taille]="28" /></div>
        <h2 style="font-size:22px">Série terminée</h2>
        <p class="muted">{{ bilan().su }} sues, {{ bilan().hesite }} hésitées, {{ bilan().rate }} ratées. Les ratées reviennent demain.</p>
        <div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap;margin-top:16px">
          @if (niveauId) { <a class="btn btn-p" [routerLink]="['/niveaux', niveauId, 'quiz']">Passer au quiz</a> }
          <a class="btn btn-o" routerLink="/aujourdhui">Retour à ma journée</a></div>
      </div>
    } @else if (carte(); as c) {
      <div class="q-top"><b style="font-size:14px">Carte {{ index() + 1 }} / {{ cartes().length }}</b><div class="bar"><i [style.width.%]="(index() / cartes().length) * 100"></i></div>
        <span class="chip c-mid">{{ c.boite ? 'Boîte ' + c.boite : 'Nouvelle' }}</span></div>
      <div class="fc-scene">
        <div class="fc" [class.flip]="retournee()" (click)="retournee.set(true)" role="button" tabindex="0" (keydown.space)="retournee.set(true)" (keydown.enter)="retournee.set(true)">
          <div class="face recto"><span class="eyebrow">Question</span><div class="txt">{{ c.recto }}</div>
            @if (c.indice) { <div class="hint">Indice : {{ c.indice }}</div> }
            <div class="hint"><ht-icone nom="refresh" [taille]="14" /> Touche la carte pour voir la réponse</div></div>
          <div class="face verso"><span class="eyebrow">Réponse</span><div class="txt">{{ c.verso }}</div></div>
        </div>
      </div>
      @if (retournee()) {
        <p class="muted" style="text-align:center;margin:18px 0 0;font-size:14px">Tu la savais ?</p>
        <div class="grade" style="margin-top:10px"><button class="r" (click)="noter('RATE')">Raté<small>revient demain</small></button>
          <button class="h" (click)="noter('HESITE')">Hésité<small>revient demain</small></button>
          <button class="s" (click)="noter('SU')">Su<small>revient plus tard</small></button></div>
      }
    } @else {
      <div class="card empty">Aucune carte à revoir pour l'instant. Reviens demain.<br><a class="lien" routerLink="/aujourdhui">Retour</a></div>
    }
  </div>`,
})
export class CartesPage implements OnInit {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private notifier = inject(Notifier);
  readonly id = input<string>('');
  niveauId: string | null = null;
  readonly cartes = signal<Carte[]>([]);
  readonly index = signal(0);
  readonly retournee = signal(false);
  readonly charge = signal(false);
  readonly fini = signal(false);
  readonly bilan = signal({ su: 0, hesite: 0, rate: 0 });
  readonly carte = computed(() => this.cartes()[this.index()] ?? null);

  async ngOnInit() {
    try {
      if (this.route.snapshot.data['mode'] === 'niveau') {
        this.niveauId = this.id();
        this.cartes.set((await this.api.niveau(this.id())).cartes);
      } else this.cartes.set(await this.api.cartesARevoir());
      this.charge.set(true);
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }

  async noter(r: 'SU' | 'HESITE' | 'RATE') {
    const c = this.carte();
    if (!c) return;
    this.api.reviser(c.id, r).catch(e => this.notifier.erreur(messageErreur(e)));
    this.bilan.update(b => ({ su: b.su + (r === 'SU' ? 1 : 0), hesite: b.hesite + (r === 'HESITE' ? 1 : 0), rate: b.rate + (r === 'RATE' ? 1 : 0) }));
    this.retournee.set(false);
    if (this.index() + 1 >= this.cartes().length) {
      this.fini.set(true);
      try { if (this.niveauId) await this.api.cartesTerminees(this.niveauId); else await this.api.sessionCartesTerminee(); } catch { /* non bloquant */ }
    } else this.index.update(i => i + 1);
  }
}
