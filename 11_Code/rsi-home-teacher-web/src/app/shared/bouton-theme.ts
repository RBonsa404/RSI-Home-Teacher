import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Theme } from '../core/theme';
import { Icone } from './icone';

/** Bouton de bascule entre thème clair et thème sombre, avec libellé facultatif. */
@Component({
  selector: 'ht-bouton-theme',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="theme-btn" [class.avec-libelle]="libelle()" (click)="theme.basculer()"
            [attr.aria-label]="theme.sombre() ? 'Passer au thème clair' : 'Passer au thème sombre'"
            [title]="theme.sombre() ? 'Passer au thème clair' : 'Passer au thème sombre'">
      <ht-icone [nom]="theme.sombre() ? 'sun' : 'moon'" [taille]="18" />
      @if (libelle()) { <span>{{ theme.sombre() ? 'Thème clair' : 'Thème sombre' }}</span> }
    </button>`,
})
export class BoutonTheme {
  readonly theme = inject(Theme);
  readonly libelle = input(false);
}
