import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LIEN_APK, estApplication } from '../../core/mobile';
import { BoutonTheme } from '../../shared/bouton-theme';
import { Icone } from '../../shared/icone';
import { PiedDePage } from '../../shared/pied-de-page';

@Component({
  selector: 'ht-accueil',
  imports: [RouterLink, Icone, BoutonTheme, PiedDePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="public">
    <nav class="pub-nav">
      <a routerLink="/"><img class="logo-clair" src="img/logo.svg" alt="RSI Home Teacher"><img class="logo-sombre" src="img/logo-sombre.svg" alt="RSI Home Teacher"></a>
      <div class="sp"></div>
      <a class="hide-m lien" style="font-size:14px;color:var(--fg-2)" href="https://informatique.ist-club.bf" target="_blank" rel="noopener">Le Club</a>
      <ht-bouton-theme />
      <a class="btn btn-o btn-sm" routerLink="/connexion">Se connecter</a>
    </nav>

    <section class="pub-hero">
      <div>
        <span class="chip" style="background:rgba(255,255,255,.14);color:#dbeafe">Réservé aux étudiants RSI de l'IST</span>
        <h1 style="margin:18px 0 16px">Fini les révisions <em>la veille</em> du devoir.</h1>
        <p>RSI Home Teacher connaît le calendrier de tes devoirs, découpe chaque cours en niveaux courts et te dit quoi réviser chaque jour.
          Fiches, flashcards, quiz, examens blancs : tout est prêt, tu n'as plus qu'à suivre ton plan.</p>
        <div style="display:flex;gap:12px;margin-top:26px;flex-wrap:wrap">
          <a class="btn btn-w" routerLink="/inscription">Créer mon compte</a>
          <a class="btn btn-ghost-w" routerLink="/connexion">J'ai déjà un compte</a></div>
        <a class="apk" [href]="apk" download><ht-icone nom="download" [taille]="18" /><span><b>Application Android</b><small>Télécharger le fichier APK</small></span></a>
        <p style="font-size:13px;margin-top:20px;opacity:.8">Gratuit · Pensé pour le téléphone · Code de promo demandé à l'inscription</p>
      </div>
      <div class="hero-visual">
        <div class="apercu" aria-hidden="true">
          <div class="ap-tete"><img src="img/icone.svg" alt=""><div><b>Aujourd'hui</b><br><small class="muted">jeudi 3 décembre</small></div></div>
          <div class="ap-bandeau"><small>Devoir de POO Java · J-5</small><b>Niveau 5 : Héritage, 35 min</b></div>
          <div class="ap-ligne"><span class="h-ico"><ht-icone nom="book" [taille]="16" /></span><div style="flex:1"><b>Fiche du niveau</b><small>10 min</small></div><span class="chip c-ok">Faite</span></div>
          <div class="ap-ligne"><span class="h-ico"><ht-icone nom="layers" [taille]="16" /></span><div style="flex:1"><b>12 flashcards</b><small>10 min</small></div></div>
          <div class="ap-ligne"><span class="h-ico"><ht-icone nom="quiz" [taille]="16" /></span><div style="flex:1"><b>Quiz de lecture de code</b><small>15 min</small></div></div>
        </div>
      </div>
    </section>

    <section class="feat">
      @for (f of atouts; track f.t) {
        <div class="card"><div class="fi"><ht-icone [nom]="f.i" [taille]="22" /></div><h4>{{ f.t }}</h4><p>{{ f.d }}</p></div>
      }
    </section>

    <ht-pied-de-page />
  </div>`,
})
export class Accueil {
  readonly apk = LIEN_APK;
  constructor() {
    // Dans l'application Android, la page de présentation est inutile : on ouvre directement la connexion.
    if (estApplication()) inject(Router).navigateByUrl('/connexion', { replaceUrl: true });
  }
  readonly atouts = [
    { i: 'cal', t: 'Un plan qui se recale', d: 'Selon tes devoirs, ton emploi du temps et tes soirs libres. Une séance manquée ? Le plan se réorganise tout seul.' },
    { i: 'layers', t: 'Des niveaux courts', d: 'Chaque cours devient un parcours : fiche, flashcards en répétition espacée, quiz. On débloque la suite à 70 %.' },
    { i: 'term', t: 'Pensé pour la filière', d: 'Lecture de code Java, code à compléter, questions de cours : on révise une matière technique en pratiquant.' },
    { i: 'trophy', t: 'Ensemble, en promo', d: "Séries de jours, badges et classement de la promo pour garder le rythme jusqu'au devoir." },
  ];
}
