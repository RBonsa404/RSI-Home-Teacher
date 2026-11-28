import { BoutonTheme } from '../../shared/bouton-theme';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Session } from '../../core/session';
import { messageErreur } from '../../core/api';

@Component({
  selector: 'ht-connexion',
  imports: [BoutonTheme, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="auth"><div class="auth-outils"><ht-bouton-theme [libelle]="true" /></div>
    <div class="art"><div class="row" style="gap:12px"><img src="img/icone.svg" alt="" style="width:52px;height:52px;border-radius:16px;box-shadow:0 10px 24px rgba(0,0,0,.25)"><div><b style="font-family:Poppins;font-size:22px;display:block;line-height:1.1">RSI Home Teacher</b><small style="opacity:.85">Un projet du Club Informatique de l'IST</small></div></div>
      <div><h2 style="color:#fff;font-size:34px;line-height:1.2">Bon retour,<br>camarade.</h2>
        <p style="color:rgba(255,255,255,.92);max-width:400px;font-size:16px">Ton plan t'attend. Quelques minutes aujourd'hui valent mieux qu'une nuit blanche la veille.</p></div>
      <div style="display:flex;align-items:center;gap:12px;color:rgba(255,255,255,.9);font-size:13px"><img src="img/club.png" style="width:42px;border-radius:50%;background:#fff;padding:2px" alt="">Un projet du Club Informatique de l'IST</div></div>
    <div class="form"><form class="box" (ngSubmit)="valider()">
      <img class="show-m logo-clair" src="img/logo.svg" style="width:220px;margin:8px 0 28px -8px" alt="">
      <h2>Connexion</h2><p class="muted" style="margin-top:0">Avec l'adresse utilisée à l'inscription.</p>
      <div class="field"><label for="email">Adresse e-mail</label><input id="email" class="input" type="email" name="email" [(ngModel)]="email" autocomplete="email" required></div>
      <div class="field"><label for="mdp">Mot de passe</label><input id="mdp" class="input" type="password" name="mdp" [(ngModel)]="motDePasse" autocomplete="current-password" required>
        <a class="help lien" style="margin-left:auto" routerLink="/mot-de-passe">Mot de passe oublié ?</a></div>
      @if (erreur()) { <p class="alerte">{{ erreur() }}</p> }
      <button class="btn btn-p btn-block" type="submit" [disabled]="envoi()">{{ envoi() ? 'Connexion…' : 'Se connecter' }}</button>
      <div class="sep">Pas encore de compte ?</div>
      <a class="btn btn-o btn-block" routerLink="/inscription">S'inscrire avec le code de ma promo</a>
    </form></div>
  </div>`,
})
export class Connexion {
  private session = inject(Session);
  private router = inject(Router);
  email = '';
  motDePasse = '';
  readonly erreur = signal('');
  readonly envoi = signal(false);

  async valider() {
    this.erreur.set('');
    this.envoi.set(true);
    try {
      await this.session.connexion(this.email, this.motDePasse);
      this.router.navigateByUrl('/aujourdhui');
    } catch (e) {
      this.erreur.set(messageErreur(e));
    } finally {
      this.envoi.set(false);
    }
  }
}
