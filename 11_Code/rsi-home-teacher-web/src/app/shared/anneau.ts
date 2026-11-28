import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Anneau de préparation (charte, composant « compte à rebours »). */
@Component({
  selector: 'ht-anneau',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ring-w" [style.--s.px]="taille()">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="44" fill="none" [attr.stroke]="piste()" stroke-width="9"/>
        <circle cx="50" cy="50" r="44" fill="none" [attr.stroke]="couleur()" stroke-width="9" stroke-linecap="round"
                [attr.stroke-dasharray]="c" [attr.stroke-dashoffset]="decalage()"/>
      </svg>
      <div class="v"><b>{{ valeur() }}%</b><small>{{ legende() }}</small></div>
    </div>`,
})
export class Anneau {
  readonly valeur = input(0);
  readonly taille = input(120);
  readonly couleur = input('#fff');
  readonly piste = input('rgba(255,255,255,.25)');
  readonly legende = input('prêt');
  readonly c = 2 * Math.PI * 44;
  readonly decalage = computed(() => this.c * (1 - Math.max(0, Math.min(100, this.valeur())) / 100));
}
