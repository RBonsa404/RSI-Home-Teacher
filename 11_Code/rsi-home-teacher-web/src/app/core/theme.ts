import { Injectable, effect, signal } from '@angular/core';

/** Thème clair ou sombre, mémorisé sur l'appareil. Clair par défaut. */
@Injectable({ providedIn: 'root' })
export class Theme {
  readonly sombre = signal(document.documentElement.dataset['theme'] === 'dark');

  constructor() {
    effect(() => {
      const t = this.sombre() ? 'dark' : 'light';
      document.documentElement.dataset['theme'] = t;
      localStorage.setItem('rht-theme', t);
    });
  }

  basculer() {
    this.sombre.update(v => !v);
  }
}
