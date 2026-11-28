import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Session } from '../core/session';

/** Coordonnées du Club : mêmes valeurs que la plateforme du Club Informatique. */
export const CLUB = {
  nom: "Club Informatique de l'IST",
  institution: 'Institut Supérieur de Technologies',
  ville: 'Ouagadougou, Burkina Faso',
  site: 'https://informatique.ist-club.bf',
  email: 'contact@informatique.ist-club.bf',
  whatsapp: { libelle: '+226 64 93 15 57', lien: 'https://wa.me/22664931557' },
  reseaux: [
    { nom: 'whatsapp', libelle: 'WhatsApp', lien: 'https://wa.me/22664931557' },
    { nom: 'linkedin', libelle: 'LinkedIn', lien: 'https://www.linkedin.com/in/club-informatique-453a4043b/' },
    { nom: 'facebook', libelle: 'Facebook', lien: 'https://www.facebook.com/profile.php?id=61595555190991' },
    { nom: 'tiktok', libelle: 'TikTok', lien: 'https://www.tiktok.com/@istclubinformatique' },
  ],
  president: { nom: 'Abdoul Rachid BONSA', portfolio: 'https://rbonsa404.github.io/mon-portfolio/' },
};

/**
 * Pied de page. Version complète sur les pages publiques, version réduite dans l'espace connecté.
 * Aucun lien vers une page qui n'existe pas encore.
 */
@Component({
  selector: 'ht-pied-de-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (reduit()) {
    <footer class="pied pied-reduit">
      <div class="pied-bas">
        <span>© {{ annee }} {{ club.nom }} · RSI Home Teacher</span>
        <span>Projet porté par <a [href]="club.president.portfolio" target="_blank" rel="noopener">{{ club.president.nom }}</a>, président du Club</span>
        <nav class="pied-liens" aria-label="Liens du Club">
          <a [href]="club.site" target="_blank" rel="noopener">Site du Club</a>
          <a [href]="'mailto:' + club.email">Contact</a>
        </nav>
      </div>
    </footer>
  } @else {
    <footer class="pied">
      <div class="pied-haut">
        <div class="pied-identite">
          <div class="pied-marque"><img src="img/icone.svg" alt="" width="40" height="40"><div><b>RSI Home Teacher</b><small>L'assistant de révision des étudiants RSI</small></div></div>
          <p>Un plan de révision construit sur ton calendrier de devoirs, des niveaux courts et des quiz corrigés, pour ne plus réviser la veille.</p>
          <a class="pied-club" [href]="club.site" target="_blank" rel="noopener"><img src="img/club.png" alt="" width="34" height="34">Un projet du {{ club.nom }}</a>
        </div>
        <div>
          <div class="pied-titre">Application</div>
          <ul class="pied-colonne">
            @if (session.connecte()) {
              <li><a routerLink="/aujourdhui">Ma journée</a></li><li><a routerLink="/plan">Mon plan de révision</a></li><li><a routerLink="/modules">Modules</a></li>
            } @else {
              <li><a routerLink="/connexion">Se connecter</a></li><li><a routerLink="/inscription">Créer un compte</a></li><li><a routerLink="/mot-de-passe">Mot de passe oublié</a></li>
            }
          </ul>
        </div>
        <div>
          <div class="pied-titre">Le Club</div>
          <ul class="pied-colonne">
            <li><a [href]="club.site" target="_blank" rel="noopener">Site du Club</a></li>
            <li><a [href]="club.site + '/formations'" target="_blank" rel="noopener">Formations</a></li>
            <li><a [href]="club.site + '/actualites'" target="_blank" rel="noopener">Actualités</a></li>
          </ul>
        </div>
        <div>
          <div class="pied-titre">Contact</div>
          <ul class="pied-colonne">
            <li><a [href]="'mailto:' + club.email">{{ club.email }}</a></li>
            <li><a [href]="club.whatsapp.lien" target="_blank" rel="noopener">WhatsApp {{ club.whatsapp.libelle }}</a></li>
            <li class="muted">{{ club.institution }}<br>{{ club.ville }}</li>
          </ul>
          <div class="pied-reseaux">
            @for (r of club.reseaux; track r.nom) {
              <a [href]="r.lien" target="_blank" rel="noopener" [attr.aria-label]="r.libelle + ' (nouvel onglet)'" [title]="r.libelle">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use [attr.href]="'icons/sprite-club.svg#b-' + r.nom" /></svg></a>
            }
          </div>
        </div>
      </div>
      <div class="pied-bas">
        <span>© {{ annee }} {{ club.nom }}. Tous droits réservés.</span>
        <span>Conçu et porté par <a [href]="club.president.portfolio" target="_blank" rel="noopener">{{ club.president.nom }}</a>, président du Club Informatique</span>
      </div>
    </footer>
  }`,
})
export class PiedDePage {
  readonly session = inject(Session);
  readonly reduit = input(false);
  readonly club = CLUB;
  readonly annee = new Date().getFullYear();
}
