import { FenetreDialogue } from './shared/dialogue';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toasts } from './shared/toasts';

@Component({
  selector: 'app-root',
  imports: [FenetreDialogue, RouterOutlet, Toasts],
  template: `<router-outlet /><ht-toasts /><ht-dialogue />`,
})
export class App {}
