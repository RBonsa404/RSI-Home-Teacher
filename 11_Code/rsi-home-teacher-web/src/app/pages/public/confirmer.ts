import { BoutonTheme } from '../../shared/bouton-theme';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api, messageErreur } from '../../core/api';
import { Session } from '../../core/session';

@Component({
  selector: 'ht-confirmer',
  imports: [BoutonTheme, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="auth"><div class="auth-outils"><ht-bouton-theme [libelle]="true" /></div><div class="art"><div class="row" style="gap:12px"><img src="img/icone.svg" alt="" style="width:52px;height:52px;border-radius:16px;box-shadow:0 10px 24px rgba(0,0,0,.25)"><div><b style="font-family:Poppins;font-size:22px;display:block;line-height:1.1">RSI Home Teacher</b><small style="opacity:.85">Un projet du Club Informatique de l'IST</small></div></div><div></div><div></div></div>
    <div class="form"><div class="box"><h2>Confirmation</h2><p class="muted">{{ message() }}</p><a class="btn btn-o btn-block" routerLink="/connexion">Connexion</a></div></div></div>`,
})
export class Confirmer implements OnInit {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);
  readonly jeton = input<string>('');
  readonly message = signal('Vérification du lien…');
  async ngOnInit() {
    try { this.session.ouvrir(await this.api.confirmer(this.jeton())); this.router.navigateByUrl('/profil?bienvenue=1'); }
    catch (e) { this.message.set(messageErreur(e)); }
  }
}
