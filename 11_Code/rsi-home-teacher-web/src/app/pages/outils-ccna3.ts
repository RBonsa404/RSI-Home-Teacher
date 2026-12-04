import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { ModuleResume } from '../core/types';
import { LABO, U } from '../core/outils-ccna3';
import { CHAPITRES, CHIFFRES, COMMANDES, CONSEILS, FORMULAIRE, PIEGES } from '../core/outils-ccna3-donnees';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

type Onglet = 'labo' | 'commandes' | 'valeurs';
/** Champ numérique { l, a, tol, u }, à choix { l, o, a } ou texte { l, txt }. */
interface Champ { l: string; a?: number | string; tol?: number; u?: string; o?: string[]; txt?: string[]; }
interface Exercice { enonce: string; champs: Champ[]; etapes: string[]; }
interface Generateur { id: string; titre: string; ch: string; ic: string; desc: string; methode: string[]; gen(): Exercice; }

const GEN = LABO as Generateur[];
const CLE_CMD = 'rht-ccna3-commandes';
const CLE_SCORE = 'rht-ccna3-labo';
const norm = (s: string) => (U.norm(s ?? '') as string).replace(/\s+/g, ' ').replace(/^.*?#\s*/, '');
const lireJson = <T,>(cle: string, defaut: T): T => { try { const s = localStorage.getItem(cle); return s ? JSON.parse(s) : defaut; } catch { return defaut; } };

@Component({
  selector: 'ht-outils-ccna3',
  imports: [RouterLink, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="outils">
    <section class="banner" [style.--c]="module()?.couleur ?? '#14B8A6'">
      <div style="flex:1;min-width:260px">
        <a [routerLink]="['/modules', id()]" class="row" style="gap:6px;font-size:13px;font-weight:600;opacity:.9"><ht-icone nom="left" [taille]="16" /> Retour au parcours</a>
        <h2>Labo et commandes IOS</h2>
        <p>{{ module()?.titre ?? 'CCNA 3' }} : élections STP, HSRP et OSPF, métriques EIGRP et OSPF générées à l'infini, les commandes à savoir écrire et les pièges du cours.</p>
      </div>
    </section>

    <nav class="o-tabs">
      <button [class.on]="onglet() === 'labo'" (click)="onglet.set('labo')"><ht-icone nom="term" [taille]="16" /> Labo d'exercices</button>
      <button [class.on]="onglet() === 'commandes'" (click)="onglet.set('commandes')"><ht-icone nom="layers" [taille]="16" /> Commandes IOS · {{ nbCoches() }}/{{ commandes.length }}</button>
      <button [class.on]="onglet() === 'valeurs'" (click)="onglet.set('valeurs')"><ht-icone nom="note" [taille]="16" /> Valeurs clés et pièges</button>
    </nav>

    @switch (onglet()) {
      @case ('labo') {
        @if (gen(); as g) {
          <button class="btn btn-o btn-sm" (click)="gen.set(null)"><ht-icone nom="left" [taille]="15" /> Tous les exercices</button>
          <div class="o-split">
            <div class="card">
              <div class="row" style="gap:8px;flex-wrap:wrap"><h3 style="margin:0">{{ g.titre }}</h3><span class="chip c-neutral">{{ g.ch }}</span>
                <span class="chip c-ok" style="margin-left:auto">{{ score().ok }}/{{ score().total }} justes</span></div>
              <div class="o-enonce" [innerHTML]="enonce()"></div>
              @for (c of ex()?.champs ?? []; track $index) {
                <label class="o-champ" [class.good]="etat()[$index] === true" [class.bad]="etat()[$index] === false" [class.large]="!!c.txt">
                  <span>{{ c.l }}</span>
                  @if (c.o) {
                    <select class="input" [value]="saisies()[$index] ?? ''" (change)="saisir($index, $any($event.target).value)">
                      <option value="">Choisir...</option>
                      @for (o of c.o; track o) { <option [value]="o">{{ o }}</option> }
                    </select>
                  } @else {
                    <input class="input" [attr.inputmode]="c.txt ? null : 'decimal'" autocomplete="off" spellcheck="false" [value]="saisies()[$index] ?? ''" (input)="saisir($index, $any($event.target).value)">
                  }
                  <span class="muted" style="font-size:13px">{{ c.u }}</span></label>
              }
              <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">
                <button class="btn btn-p" (click)="verifier()">Vérifier</button>
                <button class="btn btn-o" (click)="corriger()">Voir la correction</button>
                <button class="btn btn-o" style="margin-left:auto" (click)="nouveau()">Nouvel exercice <ht-icone nom="right" [taille]="15" /></button></div>
              @if (verdict(); as v) { <div class="o-fb" [class.ok]="v.ok"><b>{{ v.texte }}</b></div> }
              @if (montrer()) {
                <div class="o-fb neutre"><b>Correction pas à pas</b>
                  <ol class="etapes">@for (s of ex()?.etapes ?? []; track $index) { <li>{{ s }}</li> }</ol></div>
              }
            </div>
            <div class="o-methode"><b>Comment réfléchir</b><ol>@for (m of g.methode; track $index) { <li>{{ m }}</li> }</ol></div>
          </div>
        } @else {
          <p class="muted">Chaque exercice reprend une règle du cours avec de nouvelles valeurs. Tu réponds, la plateforme vérifie, puis te montre le raisonnement complet.</p>
          <div class="grid g-auto">
            <button class="card o-carte" (click)="choisir(null)"><span class="o-ic">★</span><div><b>Mélange aléatoire</b><small class="muted">Un exercice au hasard parmi les {{ generateurs.length }}</small></div></button>
            @for (g of generateurs; track g.id) {
              <button class="card o-carte" (click)="choisir(g)"><span class="o-ic">{{ g.ic }}</span><div><b>{{ g.titre }}</b><small class="muted">{{ g.ch }} · {{ g.desc }}</small></div></button>
            }
          </div>
        }
      }
      @case ('commandes') {
        <div class="card">
          <h3>Les commandes à savoir écrire</h3>
          <p class="muted" style="margin:4px 0 12px">Coche une commande quand tu peux l'écrire sans regarder, avec le bon mode. Entraîne-toi aussi avec l'exercice « Quelle commande ? » du labo.</p>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            <input class="input" style="flex:1;min-width:220px" placeholder="Chercher une commande ou un mot (trunk, ospf, priority...)" [value]="recherche()" (input)="recherche.set($any($event.target).value)">
            <select class="input" style="width:auto" [value]="chapitre()" (change)="chapitre.set($any($event.target).value)">
              <option value="">Tous les chapitres</option>
              @for (c of chapitresAvecCommandes; track c.id) { <option [value]="c.id">{{ c.court }}</option> }
            </select>
          </div>
        </div>
        @for (grp of groupes(); track grp.id) {
          <div class="card"><h3>{{ grp.titre }}</h3>
            @for (c of grp.cmds; track c[0]) {
              <label class="o-cmd" [class.ok]="coches()[c[0]]">
                <input type="checkbox" [checked]="!!coches()[c[0]]" (change)="cocher(c[0])">
                <span class="chip c-neutral">{{ c[2] }}</span><code>{{ c[0] }}</code><small class="muted">{{ c[1] }}</small>
              </label>
            }
          </div>
        } @empty { <p class="muted">Aucune commande ne correspond.</p> }
      }
      @case ('valeurs') {
        <div class="card"><h3>Formules et règles de calcul</h3>
          <div class="table-wrap"><table class="t"><tr><th>Notion</th><th>Formule ou règle</th><th>Exemple</th><th>Chapitre</th></tr>
            @for (f of formulaire; track f.titre) { <tr><td><b>{{ f.titre }}</b></td><td><span class="tag-code">{{ f.f }}</span></td><td>{{ f.ex }}</td><td>{{ f.ch }}</td></tr> }</table></div></div>
        <div class="card"><h3>Les valeurs à connaître par cœur</h3>
          <div class="grid g-3">@for (c of chiffres; track $index) { <div class="o-piege"><b>{{ c[0] }}</b><p>{{ c[1] }}</p></div> }</div></div>
        <div class="card"><h3>Les pièges</h3>
          <div class="grid g-2">@for (p of pieges; track $index) { <div class="o-piege"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="chip c-mid">{{ p.a }}</span><span class="muted">ou</span><span class="chip c-near">{{ p.b }}</span></div><p>{{ p.diff }}</p></div> }</div></div>
        <div class="card"><h3>Le jour du devoir</h3><ol>@for (c of conseils; track $index) { <li style="margin:6px 0">{{ c }}</li> }</ol></div>
      }
    }
  </div>`,
})
export class OutilsCcna3 implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  private san = inject(DomSanitizer);
  readonly id = input.required<string>();
  readonly module = signal<ModuleResume | null>(null);
  readonly onglet = signal<Onglet>('labo');

  readonly generateurs = GEN;
  readonly commandes = COMMANDES;
  readonly formulaire = FORMULAIRE;
  readonly chiffres = CHIFFRES;
  readonly pieges = PIEGES;
  readonly conseils = CONSEILS;
  readonly chapitresAvecCommandes = CHAPITRES.filter(c => COMMANDES.some(x => x[3] === c.id));

  // ---------------------------------------------------------- commandes
  readonly recherche = signal('');
  readonly chapitre = signal('');
  readonly coches = signal<Record<string, boolean>>(lireJson(CLE_CMD, {}));
  readonly nbCoches = computed(() => COMMANDES.filter(c => this.coches()[c[0]]).length);
  readonly groupes = computed(() => {
    const q = U.norm(this.recherche()) as string, ch = this.chapitre();
    return this.chapitresAvecCommandes.filter(c => !ch || c.id === ch).map(c => ({
      id: c.id, titre: c.titre,
      cmds: COMMANDES.filter(x => x[3] === c.id && (!q || (U.norm(x[0] + ' ' + x[1] + ' ' + x[2]) as string).includes(q))),
    })).filter(g => g.cmds.length);
  });
  cocher(cmd: string) {
    const c = { ...this.coches() };
    if (c[cmd]) delete c[cmd]; else c[cmd] = true;
    this.coches.set(c);
    try { localStorage.setItem(CLE_CMD, JSON.stringify(c)); } catch { /* stockage indisponible */ }
  }

  // ---------------------------------------------------------- labo
  readonly gen = signal<Generateur | null>(null);
  private melange = false;
  readonly ex = signal<Exercice | null>(null);
  // Énoncé construit par le générateur du labo à partir de valeurs tirées au hasard (aucune saisie utilisateur)
  readonly enonce = computed<SafeHtml>(() => this.san.bypassSecurityTrustHtml(this.ex()?.enonce ?? ''));
  readonly saisies = signal<string[]>([]);
  readonly etat = signal<(boolean | null)[]>([]);
  readonly verdict = signal<{ ok: boolean; texte: string } | null>(null);
  readonly montrer = signal(false);
  readonly score = signal<{ ok: number; total: number }>(lireJson(CLE_SCORE, { ok: 0, total: 0 }));
  private compte = false;

  async ngOnInit() {
    try { this.module.set((await this.api.parcours(this.id())).module); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }

  choisir(g: Generateur | null) { this.melange = !g; this.gen.set(g ?? U.pick(GEN)); this.nouveau(); }
  nouveau() {
    if (this.melange) this.gen.set(U.pick(GEN));
    const ex = this.gen()!.gen();
    this.ex.set(ex); this.saisies.set(ex.champs.map(() => '')); this.etat.set(ex.champs.map(() => null));
    this.verdict.set(null); this.montrer.set(false); this.compte = false;
  }
  saisir(i: number, v: string) { const s = [...this.saisies()]; s[i] = v; this.saisies.set(s); }
  private juste(c: Champ, v: string): boolean {
    if (c.o) return v === String(c.a);
    if (c.txt) return c.txt.some(x => norm(x) === norm(v));
    return U.proche(v, c.a, c.tol) as boolean;
  }
  private compter(juste: boolean) {
    if (this.compte) return;
    this.compte = true;
    const s = { ok: this.score().ok + (juste ? 1 : 0), total: this.score().total + 1 };
    this.score.set(s);
    try { localStorage.setItem(CLE_SCORE, JSON.stringify(s)); } catch { /* stockage indisponible */ }
  }
  verifier() {
    const ex = this.ex()!;
    const e = ex.champs.map((c, i) => this.juste(c, this.saisies()[i] ?? ''));
    this.etat.set(e);
    const ok = e.filter(Boolean).length, tout = ok === e.length;
    this.compter(tout);
    this.verdict.set({ ok: tout, texte: tout ? `${ok}/${e.length} : parfait.` : `${ok}/${e.length} réponses justes. Corrige les cases rouges ou ouvre la correction.` });
    if (tout) this.montrer.set(true);
  }
  corriger() {
    this.compter(false);
    const ex = this.ex()!;
    this.saisies.set(ex.champs.map((c, i) => this.saisies()[i] || (c.txt ? c.txt[0] : c.o ? String(c.a) : U.n(c.a as number) as string)));
    this.montrer.set(true);
  }
}
