import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { filter } from 'rxjs';
import { Session } from '../core/session';
import { Api } from '../core/api';
import { Icone } from '../shared/icone';
import { BoutonTheme } from '../shared/bouton-theme';
import { PiedDePage } from '../shared/pied-de-page';
import { Visite, VisiteGuidee } from '../shared/visite';

interface Lien { chemin: string; icone: string; libelle: string; }

@Component({
  selector: 'ht-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icone, BoutonTheme, PiedDePage, VisiteGuidee],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="shell">
    <aside class="side">
      <a class="brand" routerLink="/aujourdhui"><img src="img/icone.svg" alt="RSI Home Teacher"><div><b>RSI Home Teacher</b><small>{{ promo() }}</small></div></a>
      @for (l of liens; track l.chemin) {
        <a class="nav" [routerLink]="l.chemin" routerLinkActive="on" [title]="l.libelle"><span class="ni"><ht-icone [nom]="l.icone" /></span><span class="lbl">{{ l.libelle }}</span></a>
      }
      @if (roles().length) {
        <div class="nav-sec">Mes rôles</div>
        @for (l of roles(); track l.chemin) {
          <a class="nav" [routerLink]="l.chemin" routerLinkActive="on" [title]="l.libelle"><span class="ni"><ht-icone [nom]="l.icone" /></span><span class="lbl">{{ l.libelle }}</span></a>
        }
      }
      <a class="club" href="https://informatique.ist-club.bf" target="_blank" rel="noopener" title="Club Informatique de l'IST">
        <img src="img/club.png" alt=""><div>Un projet du<br><b>Club Informatique de l'IST</b></div></a>
    </aside>
    <div class="main">
      <header class="top"><h1>{{ titre() }}</h1><div class="sp"></div>
        <span class="stat-pill streak" title="Jours de révision d'affilée"><ht-icone nom="flame" [taille]="16" /> {{ serie() }} {{ serie() > 1 ? 'jours' : 'jour' }}</span>
        <span class="stat-pill xp-pill" title="Points d'expérience"><ht-icone nom="spark" [taille]="16" /> {{ xp() }} XP</span>
        <ht-bouton-theme [libelle]="true" />
        <a class="iconbtn" routerLink="/notifications" title="Notifications"><ht-icone nom="bell" />@if (nonLues() > 0) {<span class="badge"></span>}</a>
        <a class="avatar" routerLink="/profil" title="Mon profil">{{ session.profil()?.initiales }}</a>
      </header>
      <header class="mtop">
        <img src="img/icone.svg" alt=""><h1>{{ titre() }}</h1>
        <ht-bouton-theme />
        <a class="iconbtn" style="width:38px;height:38px" routerLink="/notifications"><ht-icone nom="bell" [taille]="18" />@if (nonLues() > 0) {<span class="badge"></span>}</a>
      </header>
      <main class="content"><router-outlet /></main>
      <ht-pied-de-page [reduit]="true" />
      <nav class="bottom">
        @for (l of bas; track l.chemin) {
          <a [routerLink]="l.chemin" routerLinkActive="on"><ht-icone [nom]="l.icone" [taille]="21" />{{ l.libelle }}</a>
        }
      </nav>
    </div>
  </div>
  <ht-visite />`,
})
export class Shell {
  readonly session = inject(Session);
  private visite = inject(Visite);
  private api = inject(Api);
  private router = inject(Router);
  private titleService = inject(Title);
  readonly titre = signal("Aujourd'hui");
  readonly nonLues = signal(0);

  readonly liens: Lien[] = [
    { chemin: '/aujourdhui', icone: 'sun', libelle: "Aujourd'hui" }, { chemin: '/plan', icone: 'cal', libelle: 'Plan de révision' },
    { chemin: '/devoirs', icone: 'alarm', libelle: 'Devoirs' }, { chemin: '/modules', icone: 'book', libelle: 'Modules' },
    { chemin: '/carnet', icone: 'note', libelle: "Carnet d'erreurs" }, { chemin: '/classement', icone: 'trophy', libelle: 'Classement' },
    { chemin: '/profil', icone: 'user', libelle: 'Mon profil' },
  ];
  readonly bas: Lien[] = [
    { chemin: '/aujourdhui', icone: 'sun', libelle: 'Jour' }, { chemin: '/plan', icone: 'cal', libelle: 'Plan' },
    { chemin: '/modules', icone: 'book', libelle: 'Modules' }, { chemin: '/devoirs', icone: 'alarm', libelle: 'Devoirs' },
    { chemin: '/profil', icone: 'user', libelle: 'Moi' },
  ];
  readonly roles = computed<Lien[]>(() => {
    const l: Lien[] = [];
    if (this.session.a('DELEGUE') || this.session.a('ADMIN')) l.push({ chemin: '/delegue', icone: 'users', libelle: 'Espace délégué' });
    if (this.session.a('CONTRIBUTEUR')) l.push({ chemin: '/atelier', icone: 'pen', libelle: 'Atelier de contenu' });
    if (this.session.a('ADMIN')) l.push({ chemin: '/admin', icone: 'chart', libelle: 'Administration' });
    return l;
  });
  readonly promo = computed(() => { const p = this.session.profil()?.promotion; return p ? `${p.libelle} · ${p.anneeAcademique}` : 'Club Informatique IST'; });
  readonly serie = computed(() => this.session.profil()?.serieJours ?? 0);
  readonly xp = computed(() => this.session.profil()?.xpTotal ?? 0);

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.majTitre());
    queueMicrotask(() => this.majTitre());
    // Visite guidée au premier passage de chaque compte (web et application).
    setTimeout(() => this.visite.proposer(), 300);
  }

  private majTitre() {
    let r = this.router.routerState.snapshot.root;
    while (r.firstChild) r = r.firstChild;
    const t = r.title ?? 'RSI Home Teacher';
    this.titre.set(t);
    this.titleService.setTitle(`${t} · RSI Home Teacher`);
    this.api.nonLues().then(n => this.nonLues.set(n.nombre)).catch(() => {});
    this.session.rechargerProfil().catch(() => {});
  }
}
