import { BoutonTheme } from '../../shared/bouton-theme';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api, messageErreur } from '../../core/api';
import { Session } from '../../core/session';

@Component({
  selector: 'ht-inscription',
  imports: [BoutonTheme, FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="auth"><div class="auth-outils"><ht-bouton-theme [libelle]="true" /></div>
    <div class="art"><div class="row" style="gap:12px"><img src="img/icone.svg" alt="" style="width:52px;height:52px;border-radius:16px;box-shadow:0 10px 24px rgba(0,0,0,.25)"><div><b style="font-family:Poppins;font-size:22px;display:block;line-height:1.1">RSI Home Teacher</b><small style="opacity:.85">Un projet du Club Informatique de l'IST</small></div></div>
      <div><h2 style="color:#fff;font-size:34px;line-height:1.2">Ta promo est<br>déjà là.</h2>
        <p style="color:rgba(255,255,255,.92);max-width:400px;font-size:16px">Le calendrier des devoirs et l'emploi du temps sont saisis par tes délégués. Il te reste à dire quand tu es libre.</p></div>
      <div style="display:flex;align-items:center;gap:12px;color:rgba(255,255,255,.9);font-size:13px"><img src="img/club.png" style="width:42px;border-radius:50%;background:#fff;padding:2px" alt="">Un projet du Club Informatique de l'IST</div></div>
    <div class="form">
      @if (envoyee()) {
        <div class="box"><h2>Vérifie ta boîte mail</h2><p class="muted">Un lien de confirmation t'a été envoyé à {{ email }}. Il est valable 24 heures.</p>
          <a class="btn btn-o btn-block" routerLink="/connexion">Retour à la connexion</a></div>
      } @else {
      <form class="box" (ngSubmit)="valider()">
        <h2>Créer mon compte</h2><p class="muted" style="margin-top:0">Avec le code d'invitation donné par tes délégués.</p>
        <div class="field"><label for="code">Code d'invitation de ta promo</label>
          <input id="code" class="input mono" name="code" [(ngModel)]="code" (blur)="verifier()" placeholder="RSI-L3-2026" required>
          @if (promo()) { <span class="help" style="color:var(--ok-text);font-weight:600">✓ {{ promo() }}</span> }
          @if (codeInconnu()) { <span class="help" style="color:var(--ko-text);font-weight:600">Code inconnu. Vérifie-le auprès de ton délégué.</span> }</div>
        <div class="grid g2" style="gap:12px">
          <div class="field"><label for="prenom">Prénom</label><input id="prenom" class="input" name="prenom" [(ngModel)]="prenom" autocomplete="given-name" required></div>
          <div class="field"><label for="nom">Nom</label><input id="nom" class="input" name="nom" [(ngModel)]="nom" autocomplete="family-name" required></div></div>
        <div class="field"><label for="email">Adresse e-mail</label><input id="email" class="input" type="email" name="email" [(ngModel)]="email" autocomplete="email" required></div>
        <div class="field"><label for="mdp">Mot de passe</label><input id="mdp" class="input" type="password" name="mdp" [(ngModel)]="motDePasse" autocomplete="new-password" required>
          <span class="help">8 caractères au moins, dont un chiffre</span></div>
        @if (erreur()) { <p class="alerte">{{ erreur() }}</p> }
        <button class="btn btn-p btn-block" type="submit" [disabled]="envoi()">{{ envoi() ? 'Création…' : 'Créer mon compte' }}</button>
        <p class="help" style="text-align:center;margin-top:14px">Tes données restent au Club : nom, e-mail, promo et progression. Rien d'autre.</p>
        <p style="text-align:center;margin-top:6px"><a class="lien" routerLink="/connexion">J'ai déjà un compte</a></p>
      </form>
      }
    </div>
  </div>`,
})
export class Inscription {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);
  code = ''; prenom = ''; nom = ''; email = ''; motDePasse = '';
  readonly promo = signal('');
  readonly codeInconnu = signal(false);
  readonly erreur = signal('');
  readonly envoi = signal(false);
  readonly envoyee = signal(false);

  async verifier() {
    this.promo.set(''); this.codeInconnu.set(false);
    if (!this.code.trim()) return;
    try {
      const p = await this.api.verifierCode(this.code.trim());
      this.promo.set(`${p.libelle} · ${p.anneeAcademique}`);
    } catch { this.codeInconnu.set(true); }
  }

  async valider() {
    this.erreur.set(''); this.envoi.set(true);
    try {
      const r = await this.api.inscription({ prenom: this.prenom, nom: this.nom, email: this.email, motDePasse: this.motDePasse, codeInvitation: this.code });
      if (r.session) {
        this.session.ouvrir(r.session);
        this.router.navigateByUrl('/profil?bienvenue=1');
      } else this.envoyee.set(true);
    } catch (e) { this.erreur.set(messageErreur(e)); }
    finally { this.envoi.set(false); }
  }
}
