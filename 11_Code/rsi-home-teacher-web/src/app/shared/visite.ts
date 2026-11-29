import { ChangeDetectionStrategy, Component, HostListener, Injectable, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Session } from '../core/session';
import { Icone } from './icone';

/** Une étape de la visite : la zone à mettre en lumière (ordinateur, téléphone) et le texte. */
interface Etape {
  titre: string;
  texte: string;
  icone: string;
  bureau?: string;   // sélecteur sur grand écran (menu de gauche, barre du haut)
  mobile?: string;   // sélecteur sur téléphone (barre du bas, barre du haut)
  texteMobile?: string;
  role?: boolean;    // étape réservée aux délégués, contributeurs et administrateurs
}

const ETAPES: Etape[] = [
  { titre: 'Bienvenue sur RSI Home Teacher', icone: 'spark',
    texte: 'En une minute, voici ce que tu peux faire ici. Le principe : tu indiques quand tu es libre, la plateforme connaît tes devoirs et te prépare chaque jour des séances courtes pour arriver prêt.' },
  { titre: "Aujourd'hui", icone: 'sun', bureau: '.side a.nav[href="/aujourdhui"]', mobile: '.bottom a[href="/aujourdhui"]',
    texte: "Ta journée : les séances prévues pour toi aujourd'hui, les cartes à revoir, ta série de jours et tes prochains devoirs. Commence toujours par là." },
  { titre: 'Plan de révision', icone: 'cal', bureau: '.side a.nav[href="/plan"]', mobile: '.bottom a[href="/plan"]',
    texte: "Ton planning de la semaine, séance par séance, jusqu'au devoir. Il se recalcule tout seul si tu rates une séance ou si un devoir est déplacé." },
  { titre: 'Choisir ton dernier jour de cours', icone: 'cal', bureau: '.side a.nav[href="/plan"]', mobile: '.bottom a[href="/plan"]',
    texte: "Dans Plan, sur la carte d'un devoir, touche « Cours jusqu'au… · Modifier » puis le jour voulu : la veille si tu veux réviser jusqu'au bout, plus tôt pour garder du temps à la fin." },
  { titre: 'Arranger ton plan', icone: 'refresh', bureau: '.side a.nav[href="/plan"]', mobile: '.bottom a[href="/plan"]',
    texte: "Sur chaque séance : « Déplacer » pour la mettre un autre jour, « Supprimer » pour la retirer. Choisis le jour dans la semaine en haut pour voir ses séances." },
  { titre: "L'examen blanc vient à la fin", icone: 'check', bureau: '.side a.nav[href="/plan"]', mobile: '.bottom a[href="/plan"]',
    texte: "Il est placé après le cours prévu et ne s'ouvre depuis ton plan que lorsque les séances de cours qui le précèdent sont faites (ou retirées)." },
  { titre: 'Devoirs', icone: 'alarm', bureau: '.side a.nav[href="/devoirs"]', mobile: '.bottom a[href="/devoirs"]',
    texte: 'Les devoirs de ta promo, saisis par les délégués, avec le compte à rebours et ton niveau de préparation pour chacun.' },
  { titre: 'Modules', icone: 'book', bureau: '.side a.nav[href="/modules"]', mobile: '.bottom a[href="/modules"]',
    texte: "Un module par matière, découpé en niveaux : la fiche à lire, les cartes à mémoriser, puis le quiz. 70 % au quiz débloquent le niveau suivant. Chaque module a aussi un examen blanc chronométré." },
  { titre: "Carnet d'erreurs", icone: 'note', bureau: '.side a.nav[href="/carnet"]', mobile: '.bottom a[href="/profil"]',
    texte: "Chaque question ratée y est gardée. Rejoue-les jusqu'à les réussir deux fois de suite : c'est là que tu progresses le plus.",
    texteMobile: "Chaque question ratée y est gardée. Rejoue-les jusqu'à les réussir deux fois de suite. Sur téléphone, le carnet est dans « Moi », rubrique « Mes espaces »." },
  { titre: 'Classement', icone: 'trophy', bureau: '.side a.nav[href="/classement"]', mobile: '.bottom a[href="/profil"]',
    texte: "Les points d'expérience (XP) gagnés en révisant, et le classement de ta promo. Tu peux masquer ton nom dans ton profil.",
    texteMobile: "Les points d'expérience (XP) gagnés en révisant, et le classement de ta promo. Sur téléphone : « Moi », rubrique « Mes espaces »." },
  { titre: 'Ton profil', icone: 'user', bureau: '.side a.nav[href="/profil"]', mobile: '.bottom a[href="/profil"]',
    texte: "Le plus important pour démarrer : indique tes créneaux libres et ton temps de révision par jour. Ton plan en dépend. C'est aussi là que tu te déconnectes." },
  { titre: 'Notifications', icone: 'bell', bureau: '.top a[href="/notifications"]', mobile: '.mtop a[href="/notifications"]',
    texte: 'Un devoir déplacé, un nouveau module publié, un rappel de séance : tout arrive ici. Le point rouge signale du nouveau.' },
  { titre: 'Série et XP', icone: 'flame', bureau: '.top .stat-pill.streak',
    texte: 'Ta série de jours de révision d’affilée et tes points. Une séance par jour suffit pour garder la série.' },
  { titre: 'Thème clair ou sombre', icone: 'moon', bureau: '.top ht-bouton-theme', mobile: '.mtop ht-bouton-theme',
    texte: 'Pour réviser le soir sans te fatiguer les yeux. Ton choix est gardé.' },
  { titre: 'Tes espaces de responsable', icone: 'users', bureau: '.side .nav-sec', mobile: '.bottom a[href="/profil"]', role: true,
    texte: "Selon ton rôle : l'espace délégué (devoirs et emploi du temps de la promo), l'atelier de contenu (rédiger et relire les modules) et l'administration.",
    texteMobile: "Selon ton rôle : l'espace délégué, l'atelier de contenu et l'administration. Sur téléphone, ils sont dans « Moi », rubrique « Mes espaces »." },
  { titre: 'À toi de jouer', icone: 'check',
    texte: "Première chose à faire : remplir tes créneaux libres dans ton profil. Tu peux relancer cette visite à tout moment depuis « Moi » ou ton profil, bouton « Revoir la visite guidée »." },
];

const cle = (id: string) => `rht-visite-${id}`;

/** Visite guidée de la plateforme, lancée au premier passage de chaque compte, sur le web comme dans l'application. */
@Injectable({ providedIn: 'root' })
export class Visite {
  private session = inject(Session);
  readonly active = signal(false);
  readonly index = signal(0);
  readonly etapes = computed(() => {
    const r = this.session.profil()?.roles ?? [];
    const responsable = r.some(x => x === 'DELEGUE' || x === 'CONTRIBUTEUR' || x === 'ADMIN');
    return ETAPES.filter(e => !e.role || responsable);
  });

  /** Au premier passage d'un compte sur l'espace connecté. */
  proposer() {
    const id = this.session.profil()?.id;
    if (!id || localStorage.getItem(cle(id))) return;
    setTimeout(() => this.demarrer(), 700);
  }
  demarrer() { this.index.set(0); this.active.set(true); }
  terminer() {
    const id = this.session.profil()?.id;
    if (id) localStorage.setItem(cle(id), new Date().toISOString());
    this.active.set(false);
  }
}

@Component({
  selector: 'ht-visite',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (visite.active() && etape(); as e) {
    <div class="visite" role="dialog" aria-modal="true" [attr.aria-label]="'Visite guidée, étape ' + (visite.index() + 1)">
      @if (cadre(); as c) {
        <div class="visite-trou" [style.top.px]="c.top" [style.left.px]="c.left" [style.width.px]="c.width" [style.height.px]="c.height"></div>
      } @else { <div class="visite-voile"></div> }
      <div class="visite-carte" [class.centre]="!cadre()" [style.top.px]="carte()?.top" [style.left.px]="carte()?.left">
        <div class="visite-tete"><span class="visite-ic"><ht-icone [nom]="e.icone" [taille]="18" /></span>
          <small>Étape {{ visite.index() + 1 }} sur {{ total() }}</small>
          <button class="visite-x" (click)="visite.terminer()" aria-label="Fermer la visite"><ht-icone nom="x" [taille]="16" /></button></div>
        <h3>{{ e.titre }}</h3>
        <p>{{ texte() }}</p>
        <div class="visite-points">@for (x of points(); track $index) { <i [class.on]="$index === visite.index()"></i> }</div>
        <div class="visite-actions">
          @if (visite.index() === 0) { <button class="btn btn-o btn-sm" (click)="visite.terminer()">Passer</button> }
          @else { <button class="btn btn-o btn-sm" (click)="precedent()">Précédent</button> }
          @if (derniere()) { <button class="btn btn-p btn-sm" (click)="finir()">Remplir mon profil</button> }
          @else { <button class="btn btn-p btn-sm" (click)="suivant()">{{ visite.index() === 0 ? 'Commencer la visite' : 'Suivant' }}</button> }
        </div>
      </div>
    </div>
  }`,
})
export class VisiteGuidee {
  readonly visite = inject(Visite);
  private router = inject(Router);
  private largeur = signal(window.innerWidth);
  private hauteur = signal(window.innerHeight);
  private tic = signal(0);

  readonly mobile = computed(() => this.largeur() < 1024);
  readonly total = computed(() => this.visite.etapes().length);
  readonly etape = computed(() => this.visite.etapes()[this.visite.index()] ?? null);
  readonly derniere = computed(() => this.visite.index() === this.total() - 1);
  readonly points = computed(() => Array.from({ length: this.total() }));
  readonly texte = computed(() => { const e = this.etape(); return e ? (this.mobile() && e.texteMobile ? e.texteMobile : e.texte) : ''; });

  /** Zone mise en lumière : l'élément visé, s'il est visible à l'écran. */
  readonly cadre = computed(() => {
    this.tic(); this.largeur(); this.hauteur();
    const e = this.etape(); if (!e) return null;
    const sel = this.mobile() ? e.mobile : e.bureau;
    if (!sel) return null;
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return null;
    const m = 6;
    return { top: r.top - m, left: r.left - m, width: r.width + 2 * m, height: r.height + 2 * m };
  });

  /** Position de la carte : à côté de la zone (ordinateur), au-dessus ou au-dessous (téléphone). */
  readonly carte = computed(() => {
    const c = this.cadre(); if (!c) return null;
    const L = this.largeur(), H = this.hauteur(), lc = Math.min(340, L - 24), hc = 260;
    if (!this.mobile() && c.left + c.width + lc + 24 < L && c.width < 300) {
      return { top: Math.max(12, Math.min(c.top - 8, H - hc - 12)), left: c.left + c.width + 16 };
    }
    const dessous = c.top + c.height + 12;
    const top = dessous + hc < H ? dessous : Math.max(12, c.top - hc - 12);
    return { top, left: Math.max(12, Math.min(c.left + c.width / 2 - lc / 2, L - lc - 12)) };
  });

  constructor() {
    // Repositionne après le rendu de la page (menus chargés, défilement).
    effect(() => { this.visite.index(); this.visite.active(); setTimeout(() => this.tic.update(v => v + 1), 60); });
  }

  @HostListener('window:resize') redimension() { this.largeur.set(window.innerWidth); this.hauteur.set(window.innerHeight); }
  @HostListener('window:scroll') defilement() { this.tic.update(v => v + 1); }
  @HostListener('document:keydown', ['$event']) clavier(ev: KeyboardEvent) {
    if (!this.visite.active()) return;
    if (ev.key === 'Escape') this.visite.terminer();
    else if (ev.key === 'ArrowRight' && !this.derniere()) this.suivant();
    else if (ev.key === 'ArrowLeft' && this.visite.index() > 0) this.precedent();
  }

  suivant() { this.visite.index.update(i => Math.min(i + 1, this.total() - 1)); }
  precedent() { this.visite.index.update(i => Math.max(i - 1, 0)); }
  finir() { this.visite.terminer(); this.router.navigateByUrl('/profil'); }
}
