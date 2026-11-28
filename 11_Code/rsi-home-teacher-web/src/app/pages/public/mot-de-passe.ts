import { BoutonTheme } from '../../shared/bouton-theme';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Api, messageErreur } from '../../core/api';

@Component({
  selector: 'ht-mdp',
  imports: [BoutonTheme, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="auth"><div class="auth-outils"><ht-bouton-theme [libelle]="true" /></div><div class="art"><div class="row" style="gap:12px"><img src="img/icone.svg" alt="" style="width:52px;height:52px;border-radius:16px;box-shadow:0 10px 24px rgba(0,0,0,.25)"><div><b style="font-family:Poppins;font-size:22px;display:block;line-height:1.1">RSI Home Teacher</b><small style="opacity:.85">Un projet du Club Informatique de l'IST</small></div></div><div></div><div></div></div>
    <div class="form"><form class="box" (ngSubmit)="valider()">
      @if (jeton()) {
        <h2>Nouveau mot de passe</h2>
        <div class="field"><label for="m">Mot de passe</label><input id="m" class="input" type="password" name="m" [(ngModel)]="motDePasse" required></div>
      } @else {
        <h2>Mot de passe oublié</h2><p class="muted">Indique ton adresse : tu recevras un lien valable une heure.</p>
        <div class="field"><label for="e">Adresse e-mail</label><input id="e" class="input" type="email" name="e" [(ngModel)]="email" required></div>
      }
      @if (message()) { <p class="alerte">{{ message() }}</p> }
      <button class="btn btn-p btn-block" type="submit">Valider</button>
      <p style="text-align:center;margin-top:14px"><a class="lien" routerLink="/connexion">Retour à la connexion</a></p>
    </form></div></div>`,
})
export class MotDePasse {
  private api = inject(Api);
  readonly jeton = input<string>('');
  email = ''; motDePasse = '';
  readonly message = signal('');
  async valider() {
    try {
      if (this.jeton()) { await this.api.reinitialiser(this.jeton(), this.motDePasse); this.message.set('Mot de passe changé. Tu peux te connecter.'); }
      else { await this.api.oubli(this.email); this.message.set("Si un compte existe pour cette adresse, un lien vient d'être envoyé."); }
    } catch (e) { this.message.set(messageErreur(e)); }
  }
}
