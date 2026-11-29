import { ChangeDetectionStrategy, Component, ElementRef, Injectable, effect, inject, signal, viewChild } from '@angular/core';
import { dateLocale, isoJour } from '../core/format';

interface Demande {
  titre: string;
  texte: string;
  bouton?: string;
  danger?: boolean;
  jours?: { iso: string; semaine: string; jour: string }[];
  choisi?: string;
  repondre: (r: string | null) => void;
}

/** Fenêtres aux couleurs du site, à la place de celles du navigateur. */
@Injectable({ providedIn: 'root' })
export class Dialogue {
  readonly demande = signal<Demande | null>(null);

  async confirmer(titre: string, texte: string, bouton = 'Confirmer', danger = true): Promise<boolean> {
    return (await this.ouvrir({ titre, texte, bouton, danger })) !== null;
  }

  /** Choix d'un jour entre deux dates incluses (format AAAA-MM-JJ). Null si l'utilisateur renonce. */
  choisirDate(titre: string, texte: string, min: string, max: string, choisi?: string): Promise<string | null> {
    const jours: NonNullable<Demande['jours']> = [];
    for (const d = dateLocale(min); isoJour(d) <= max; d.setDate(d.getDate() + 1)) {
      jours.push({
        iso: isoJour(d),
        semaine: d.toLocaleDateString('fr-FR', { weekday: 'short' }),
        jour: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
      });
    }
    return this.ouvrir({ titre, texte, jours, choisi });
  }

  repondre(r: string | null) {
    const d = this.demande();
    this.demande.set(null);
    d?.repondre(r);
  }

  private ouvrir(d: Omit<Demande, 'repondre'>): Promise<string | null> {
    this.repondre(null);
    return new Promise(repondre => this.demande.set({ ...d, repondre }));
  }
}

@Component({
  selector: 'ht-dialogue',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <dialog #boite class="dialogue" (cancel)="$event.preventDefault(); dialogue.repondre(null)">
    @if (dialogue.demande(); as d) {
      <h3>{{ d.titre }}</h3>
      <p>{{ d.texte }}</p>
      @if (d.jours) {
        <div class="dialogue-jours">
          @for (j of d.jours; track j.iso) {
            <button type="button" [class.sel]="j.iso === d.choisi" (click)="dialogue.repondre(j.iso)"><small>{{ j.semaine }}</small><b>{{ j.jour }}</b></button>
          }
        </div>
      }
      <div class="dialogue-actions">
        <button type="button" class="btn btn-o btn-sm" (click)="dialogue.repondre(null)">Annuler</button>
        @if (!d.jours) { <button type="button" class="btn btn-sm" [class.btn-danger]="d.danger" [class.btn-p]="!d.danger" (click)="dialogue.repondre('oui')">{{ d.bouton }}</button> }
      </div>
    }
  </dialog>`,
})
export class FenetreDialogue {
  readonly dialogue = inject(Dialogue);
  private boite = viewChild.required<ElementRef<HTMLDialogElement>>('boite');

  constructor() {
    effect(() => {
      const ouvert = !!this.dialogue.demande();
      const el = this.boite().nativeElement;
      if (ouvert && !el.open) el.showModal();
      else if (!ouvert && el.open) el.close();
    });
  }
}
