import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { NiveauDetail } from '../core/types';
import { markdown } from '../core/rendu';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-fiche',
  imports: [RouterLink, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (n(); as n) {
    <div class="row" style="gap:10px;margin-bottom:18px;flex-wrap:wrap">
      <a class="iconbtn" [routerLink]="['/modules', n.moduleId]" title="Retour au parcours"><ht-icone nom="left" /></a>
      <div class="tabs"><span class="on">1 · Fiche</span><a [routerLink]="['/niveaux', n.id, 'cartes']">2 · Cartes</a><a [routerLink]="['/niveaux', n.id, 'quiz']">3 · Quiz</a></div>
      @if (n.referencesPages) { <span class="muted hide-m" style="margin-left:auto;font-size:13px">{{ n.referencesPages }}</span> }</div>
    <article class="reader card" style="padding:34px">
      <div class="eyebrow" [style.color]="n.couleur">{{ n.module }} · niveau {{ n.ordre }} sur {{ n.nbNiveaux }}</div>
      <h2 style="font-size:24px;margin:6px 0 6px">{{ n.titre }}</h2>
      @if (n.objectifs) { <p class="muted" style="font-size:14px;margin-top:0">{{ n.objectifs }}</p> }
      <div [innerHTML]="html()"></div>
      <div class="row between" style="margin-top:22px;flex-wrap:wrap;gap:10px">
        <button class="lien" style="background:none;border:0" (click)="signaler(n.id)"><ht-icone nom="flag" [taille]="15" /> Signaler une erreur</button>
        <button class="btn btn-p" (click)="lue(n)">{{ n.ficheLue ? 'Passer aux cartes' : "J'ai lu, passer aux cartes" }} <ht-icone nom="right" [taille]="16" /></button>
      </div>
    </article>
  } @else { <div class="chargement">Chargement de la fiche</div> }`,
})
export class Fiche implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  private notifier = inject(Notifier);
  readonly id = input.required<string>();
  readonly n = signal<NiveauDetail | null>(null);
  readonly html = computed(() => markdown(this.n()?.fiche ?? ''));

  async ngOnInit() {
    try { this.n.set(await this.api.niveau(this.id())); } catch (e) { this.notifier.erreur(messageErreur(e)); this.router.navigateByUrl('/modules'); }
  }
  async lue(n: NiveauDetail) {
    try {
      const r = await this.api.ficheLue(n.id);
      if (r.xpGagne) this.notifier.ok(`Fiche lue, +${r.xpGagne} XP`);
      this.router.navigate(['/niveaux', n.id, 'cartes']);
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async signaler(id: string) {
    const motif = prompt("Décris l'erreur repérée dans cette fiche :");
    if (!motif?.trim()) return;
    try { await this.api.signaler('FICHE', id, motif); this.notifier.ok("Merci camarade, l'équipe de contenu va vérifier."); }
    catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
