import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';

interface Toast { id: number; texte: string; type: 'ok' | 'erreur' | 'info'; }

@Injectable({ providedIn: 'root' })
export class Notifier {
  readonly liste = signal<Toast[]>([]);
  private n = 0;
  ok(texte: string) { this.pousser(texte, 'ok'); }
  erreur(texte: string) { this.pousser(texte, 'erreur'); }
  info(texte: string) { this.pousser(texte, 'info'); }
  private pousser(texte: string, type: Toast['type']) {
    const id = ++this.n;
    this.liste.update(l => [...l, { id, texte, type }]);
    setTimeout(() => this.liste.update(l => l.filter(t => t.id !== id)), 4200);
  }
}

@Component({
  selector: 'ht-toasts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="toasts" aria-live="polite">
    @for (t of n.liste(); track t.id) { <div class="toast" [class.err]="t.type === 'erreur'" [class.okt]="t.type === 'ok'">{{ t.texte }}</div> }
  </div>`,
})
export class Toasts {
  readonly n = inject(Notifier);
}
