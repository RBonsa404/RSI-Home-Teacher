import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { ModuleResume } from '../core/types';
import { LABO, TD_DEFAUT, U, calculTD } from '../core/outils-intranet';
import { CONSEILS, FORMULAIRE, PIEGES, TD } from '../core/outils-intranet-donnees';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

type Onglet = 'labo' | 'td' | 'formulaire';
interface Champ { l: string; a: number; tol: number; u: string; }
interface Exercice { enonce: string; champs: Champ[]; etapes: string[]; }
interface Generateur { id: string; titre: string; slide: number; ic: string; desc: string; methode: string[]; gen(): Exercice; }

const CLE_TD = 'rht-td-wendpenga';
const GEN = LABO as Generateur[];
const N = (x: number, d = 2) => U.n(x, d) as string;
const F = (x: number) => U.fcfa(x) as string;
const esc = (s: unknown) => U.esc(s) as string;

@Component({
  selector: 'ht-outils',
  imports: [RouterLink, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="outils">
    <section class="banner" [style.--c]="module()?.couleur ?? '#22C55E'">
      <div style="flex:1;min-width:260px">
        <a [routerLink]="['/modules', id()]" class="row" style="gap:6px;font-size:13px;font-weight:600;opacity:.9"><ht-icone nom="left" [taille]="16" /> Retour au parcours</a>
        <h2>Labo et atelier TD</h2>
        <p>{{ module()?.titre ?? 'Conduite de projet Intranet et Extranet' }} : exercices chiffrés générés à l'infini, TD WENDPENGA résolu avec ses hypothèses, formulaire et pièges.</p>
      </div>
    </section>

    <nav class="o-tabs">
      <button [class.on]="onglet() === 'labo'" (click)="onglet.set('labo')"><ht-icone nom="term" [taille]="16" /> Labo de calcul</button>
      <button [class.on]="onglet() === 'td'" (click)="onglet.set('td')"><ht-icone nom="layers" [taille]="16" /> TD WENDPENGA</button>
      <button [class.on]="onglet() === 'formulaire'" (click)="onglet.set('formulaire')"><ht-icone nom="note" [taille]="16" /> Formulaire et pièges</button>
    </nav>

    @switch (onglet()) {
      @case ('labo') {
        @if (gen(); as g) {
          <button class="btn btn-o btn-sm" (click)="gen.set(null)"><ht-icone nom="left" [taille]="15" /> Tous les exercices</button>
          <div class="o-split">
            <div class="card">
              <div class="row" style="gap:8px;flex-wrap:wrap"><h3 style="margin:0">{{ g.titre }}</h3><span class="chip c-neutral">slide {{ g.slide }}</span>
                <span class="chip c-ok" style="margin-left:auto">{{ score().ok }}/{{ score().total }} justes</span></div>
              <div class="o-enonce" [innerHTML]="ex()?.enonce"></div>
              @for (c of ex()?.champs ?? []; track $index) {
                <label class="o-champ" [class.good]="etat()[$index] === true" [class.bad]="etat()[$index] === false">
                  <span>{{ c.l }}</span>
                  <input class="input" inputmode="decimal" autocomplete="off" [value]="saisies()[$index] ?? ''" (input)="saisir($index, $any($event.target).value)">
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
          <p class="muted">Chaque exercice reprend une formule du cours avec de nouveaux chiffres. Tu réponds, la plateforme vérifie, puis te montre la méthode et le calcul complet avec les unités.</p>
          <div class="grid g-auto">
            <button class="card o-carte" (click)="choisir(null)"><span class="o-ic">★</span><div><b>Mélange aléatoire</b><small class="muted">Un exercice au hasard parmi les {{ generateurs.length }}</small></div></button>
            @for (g of generateurs; track g.id) {
              <button class="card o-carte" (click)="choisir(g)"><span class="o-ic">{{ g.ic }}</span><div><b>{{ g.titre }}</b><small class="muted">{{ g.desc }}</small></div></button>
            }
          </div>
        }
      }
      @case ('td') {
        <div class="card"><h3>{{ td.titre }}</h3><p style="margin:6px 0 0">{{ td.contexte }}</p>
          <ul style="margin:10px 0 0;padding-left:18px">@for (x of td.pieces; track $index) { <li>{{ x }}</li> }</ul></div>
        <div class="card"><h3>Hypothèses (le TD ne donne ni effectifs ni prix : ce sont les tiennes)</h3>
          <div class="grid g-3">
            @for (e of cfg().etages; track e.nom; let i = $index) {
              <div><b>{{ e.nom }}</b>
                @for (p of e.pieces; track $index; let k = $index) {
                  <label class="o-param"><span>{{ p[0] }}</span><input class="input" inputmode="numeric" [value]="p[1]" (input)="piece(i, k, $any($event.target).value)"><small>postes</small></label>
                }
                @for (a of equipements; track a[0]) {
                  <label class="o-param"><span>{{ a[1] }}</span><input class="input" inputmode="numeric" [value]="$any(e)[a[0]]" (input)="equip(i, a[0], $any($event.target).value)"><small>u</small></label>
                }
              </div>
            }
          </div>
          <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Paramètres du chantier et prix unitaires</summary>
            <div class="grid g-3" style="margin-top:8px">
              @for (p of parametres; track p[0]) {
                <label class="o-param"><span>{{ p[1] }}</span><input class="input" inputmode="decimal" [value]="$any(cfg().p)[p[0]]" (input)="param(p[0], $any($event.target).value)"><small>{{ p[2] }}</small></label>
              }
            </div></details>
          <button class="btn btn-o btn-sm" style="margin-top:12px" (click)="reinitialiser()">Revenir aux hypothèses proposées</button>
        </div>
        @for (pt of td.parties; track pt.n) {
          <details class="card o-partie" [open]="pt.n === 3"><summary><b>Partie {{ pt.n }} : {{ pt.titre }}</b></summary>
            <p><b>Ce qu'on te demande</b> : {{ pt.attendu.join(' ; ') }}.</p>
            <div class="o-methode"><b>Comment réfléchir</b><ol>@for (m of pt.methode; track $index) { <li>{{ m }}</li> }</ol></div>
            <h4 style="margin:16px 0 8px">Réponse type</h4>
            @if (pt.reponse) { <ul>@for (x of pt.reponse; track $index) { <li>{{ x }}</li> }</ul> }
            @else { <div [innerHTML]="rapport()[pt.n]"></div> }
          </details>
        }
      }
      @case ('formulaire') {
        <div class="card"><h3>Toutes les formules du cours</h3>
          <div class="table-wrap"><table class="t"><tr><th>Notion</th><th>Formule</th><th>Exemple</th><th>Slide</th></tr>
            @for (f of formulaire; track f.titre) { <tr><td><b>{{ f.titre }}</b></td><td><span class="tag-code">{{ f.f }}</span></td><td>{{ f.ex }}</td><td>{{ f.slide }}</td></tr> }</table></div></div>
        <div class="card"><h3>Les pièges</h3>
          <div class="grid g-2">@for (p of pieges; track $index) { <div class="o-piege"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="chip c-mid">{{ p.a }}</span><span class="muted">ou</span><span class="chip c-near">{{ p.b }}</span></div><p>{{ p.diff }}</p></div> }</div></div>
        <div class="card"><h3>Le jour du devoir</h3><ol>@for (c of conseils; track $index) { <li style="margin:6px 0">{{ c }}</li> }</ol></div>
      }
    }
  </div>`,
})
export class Outils implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  private san = inject(DomSanitizer);
  readonly id = input.required<string>();
  readonly module = signal<ModuleResume | null>(null);
  readonly onglet = signal<Onglet>('labo');

  readonly generateurs = GEN;
  readonly td = TD;
  readonly formulaire = FORMULAIRE;
  readonly pieges = PIEGES;
  readonly conseils = CONSEILS;
  readonly equipements: [string, string][] = [['cam', 'Caméras IP'], ['ap', 'Bornes Wi-Fi'], ['imp', 'Imprimantes'], ['aut', 'Autres équipements']];
  readonly parametres: [string, string, string][] = [
    ['marge', "Marge d'évolution", '%'], ['longMoy', 'Longueur moyenne par point', 'm'], ['chutes', 'Chutes de câble', '%'],
    ['tech', 'Techniciens', 'pers.'], ['hProd', 'Heures productives par jour', 'h'], ['livraison', 'Délai de livraison', 'jours'],
    ['reserve', 'Réserve pour aléas', '%'], ['annees', 'Période du TCO', 'ans'], ['tauxH', 'Taux horaire technicien', 'F/h'],
    ['pxCable', 'Câble Cat 6A', 'F/m'], ['pxPrise', 'Prise RJ45 + plastron', 'F'], ['pxPanneau', 'Panneau 24 ports', 'F'],
    ['pxSwitch', 'Switch 48 ports PoE+', 'F'], ['pxCoeur', 'Switch cœur L3', 'F'], ['pxOnd3', 'Onduleur 3 kVA', 'F'],
    ['pxOnd2', 'Onduleur 2 kVA', 'F'], ['pxBaie42', 'Baie 42U', 'F'], ['pxKwh', 'Prix du kWh', 'F'],
  ];

  // ---------------------------------------------------------- labo
  readonly gen = signal<Generateur | null>(null);
  private melange = false;
  readonly ex = signal<Exercice | null>(null);
  readonly saisies = signal<string[]>([]);
  readonly etat = signal<(boolean | null)[]>([]);
  readonly verdict = signal<{ ok: boolean; texte: string } | null>(null);
  readonly montrer = signal(false);
  readonly score = signal<{ ok: number; total: number }>(JSON.parse(localStorage.getItem('rht-labo') ?? '{"ok":0,"total":0}'));
  private compte = false;

  // ---------------------------------------------------------- TD
  readonly cfg = signal<typeof TD_DEFAUT>(this.lireTd());
  readonly rapport = computed<Record<number, SafeHtml>>(() => {
    const h = rapportTd(calculTD(this.cfg()), this.cfg().p);
    const out: Record<number, SafeHtml> = {};
    for (const k of Object.keys(h)) out[+k] = this.san.bypassSecurityTrustHtml(h[+k]); // HTML construit ici, nombres et textes échappés
    return out;
  });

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
  private compter(juste: boolean) {
    if (this.compte) return;
    this.compte = true;
    const s = { ok: this.score().ok + (juste ? 1 : 0), total: this.score().total + 1 };
    this.score.set(s); localStorage.setItem('rht-labo', JSON.stringify(s));
  }
  verifier() {
    const ex = this.ex()!;
    const e = ex.champs.map((c, i) => U.proche(this.saisies()[i], c.a, c.tol) as boolean);
    this.etat.set(e);
    const ok = e.filter(Boolean).length, tout = ok === e.length;
    this.compter(tout);
    this.verdict.set({ ok: tout, texte: tout ? `${ok}/${e.length} : parfait.` : `${ok}/${e.length} résultats justes. Corrige les cases rouges ou ouvre la correction.` });
    if (tout) this.montrer.set(true);
  }
  corriger() {
    this.compter(false);
    const ex = this.ex()!;
    this.saisies.set(ex.champs.map((c, i) => this.saisies()[i] || N(c.a)));
    this.montrer.set(true);
  }

  private lireTd(): typeof TD_DEFAUT {
    try { const s = localStorage.getItem(CLE_TD); if (s) return JSON.parse(s); } catch { /* valeur par défaut */ }
    return JSON.parse(JSON.stringify(TD_DEFAUT));
  }
  private majTd(f: (c: typeof TD_DEFAUT) => void) {
    const c = JSON.parse(JSON.stringify(this.cfg()));
    f(c);
    this.cfg.set(c);
    localStorage.setItem(CLE_TD, JSON.stringify(c));
  }
  piece(i: number, k: number, v: string) { const n = U.parse(v); if (!isNaN(n)) this.majTd(c => c.etages[i].pieces[k][1] = n); }
  equip(i: number, cle: string, v: string) { const n = U.parse(v); if (!isNaN(n)) this.majTd(c => (c.etages[i] as Record<string, unknown>)[cle] = n); }
  param(cle: string, v: string) { const n = U.parse(v); if (!isNaN(n)) this.majTd(c => (c.p as Record<string, number>)[cle] = n); }
  reinitialiser() { localStorage.removeItem(CLE_TD); this.cfg.set(JSON.parse(JSON.stringify(TD_DEFAUT))); }
}

/* ---------------------------------------------------------- réponses types des parties 3 à 6, calculées */
function rapportTd(r: any, p: any): Record<number, string> {
  const tab = (h: string[], rows: (string | number)[][], tot?: (string | number)[]) =>
    `<div class="table-wrap"><table class="t"><tr>${h.map((x, i) => `<th class="${i ? 'n' : ''}">${x}</th>`).join('')}</tr>${rows.map(rw => `<tr>${rw.map((x, i) => `<td class="${i ? 'n' : ''}">${x}</td>`).join('')}</tr>`).join('')}${tot ? `<tr class="tot">${tot.map((x, i) => `<td class="${i ? 'n' : ''}">${x}</td>`).join('')}</tr>` : ''}</table></div>`;
  const rep: Record<number, string> = {};
  rep[3] = `<p><b>Hypothèses</b> : effectifs par pièce saisis ci-dessus ; 2 prises par poste ; marge d'évolution de ${N(p.marge)} % sur les panneaux et les switches ; ${N(p.longMoy)} m en moyenne par point + ${N(p.chutes)} % de chutes.</p>`
    + tab(['Niveau', 'Postes', 'Prises postes', 'Caméras', 'Wi-Fi', 'Imprimantes', 'Autres', 'Points', 'Avec marge', 'Panneaux', 'Switches', 'Baie'],
      r.et.map((e: any) => [e.nom, e.postes, e.pp, e.cam, e.ap, e.imp, e.aut, '<b>' + e.points + '</b>', e.cap, e.panneaux, e.switches, e.baie + 'U']),
      ['Total', r.tot.postes, r.tot.pp, r.tot.cam, r.tot.ap, r.tot.imp, r.tot.aut, r.tot.points, r.tot.cap, r.tot.panneaux, r.tot.switches, ''])
    + `<ol class="etapes"><li>Prises postes = ${r.tot.postes} × 2 = <b>${r.tot.pp}</b></li><li>Autres points = ${r.tot.cam} + ${r.tot.ap} + ${r.tot.imp} + ${r.tot.aut} = <b>${r.tot.points - r.tot.pp}</b></li><li>Total = <b>${r.tot.points} points</b> ; avec marge : <b>${r.tot.cap} ports</b></li><li>Panneaux 24 ports : <b>${r.tot.panneaux}</b> ; switches 48 ports : <b>${r.tot.switches}</b> + 1 switch cœur</li><li>Câble = ${r.tot.points} × ${N(p.longMoy)} × ${N(1 + p.chutes / 100)} = <b>${N(r.L, 0)} m</b>, soit <b>${r.boites} boîtes de 305 m</b></li><li>Rocades : <b>${r.liaisons} liaisons fibre OM4</b> ; chemins de câbles ${r.chemin} m ; goulottes ${r.goulotte} m</li><li>Règle des 90 m : bureau le plus éloigné à moins de 40 m du local d'étage, conforme.</li></ol>`;
  rep[4] = tab(['Désignation', 'Qté', 'Unité', 'Prix unitaire', 'Montant'], r.lignes.filter((l: any) => l.q > 0).map((l: any) => [esc(l.des), N(l.q, 0), l.u, N(l.pu, 0), N(l.m, 0)]), ['Coût de base', '', '', '', N(r.base, 0)])
    + tab(['Synthèse', 'FCFA'], [['Matériel passif', N(r.passif, 0)], ['Équipements actifs', N(r.actif, 0)], ["Main-d'œuvre, études, certification", N(r.moM, 0)], ['Coût de base', N(r.base, 0)], [`Réserve (${N(p.reserve)} %)`, N(r.reserve, 0)]], ['Budget prévisionnel', '<b>' + F(r.budget) + '</b>'])
    + `<p><b>Contrôle</b> : câblage horizontal, sa main-d'œuvre et la certification ramenés au point ≈ <b>${F(r.ratio)}</b>, à comparer aux 50 000 à 60 000 FCFA du cours. ${r.ratio < 45000 ? 'Un peu bas : vérifie tes prix.' : r.ratio > 70000 ? 'Un peu haut : vérifie tes prix.' : 'Cohérent.'}</p>`;
  rep[5] = tab(['Activité', 'Charge (h-p)', 'Durée (j)', 'Dépend de', 'Début', 'Fin', 'Marge'], r.pl.map((t: any) => [`${t.id}. ${esc(t.nom)}`, N(t.charge, 1), t.dur, t.dep.join(' + ') || 'aucune', 'J' + t.deb, 'J' + t.fin, t.crit ? '<span class="chip c-now">critique</span>' : t.marge + ' j']), ['Total', N(r.chargeTot, 1) + ' h-p', '', '', '', 'J' + r.delai, ''])
    + `<div class="o-gantt">${r.pl.map((t: any) => `<div class="gl"><span>${t.id}. ${esc(t.nom)}</span><div class="gb"><i class="${t.att ? 'att' : t.crit ? 'crit' : ''}" style="left:${100 * t.deb / r.delai}%;width:${100 * t.dur / r.delai}%">${t.dur} j</i></div></div>`).join('')}<p class="muted" style="font-size:12.5px;margin:8px 0 0">Rouge : chemin critique. Hachuré : attente de livraison. Équipe de ${p.tech} techniciens à ${N(p.hProd)} h productives.</p></div>`
    + `<p><b>Délai prévisionnel : ${r.delai} jours ouvrés</b>. Charge totale ${N(r.chargeTot, 0)} h-p = ${N(r.chargeTot / 8, 1)} j-p.</p>`
    + '<h4>Risques et mesures préventives</h4>' + tab(['Risque', 'Mesure préventive'], (TD.parties[4] as any).risques.map((x: string[]) => [esc(x[0]), esc(x[1])]))
    + '<h4>Critères de réception</h4><ul><li>100 % des liens certifiés Classe EA, rapports remis.</li><li>Étiquetage et plans de récolement.</li><li>Rocades fibre testées, liens 10G opérationnels.</li><li>VLAN, PoE, ToIP, caméras et Wi-Fi testés.</li><li>Onduleurs testés, baies fermées et ventilées.</li><li>Documentation, configurations et formation remises.</li></ul>';
  rep[6] = tab(['Nature', 'Contenu', 'FCFA'], [['<b>CAPEX</b>', 'Matériel, actifs, installation, études, certification, réserve', N(r.budget, 0)], ['<b>OPEX annuel</b>', r.opex.map((o: any) => esc(o[0])).join('<br>'), r.opex.map((o: any) => N(o[1], 0)).join('<br>') + '<br><b>' + N(r.opexAn, 0) + '</b>']])
    + `<div class="formule">TCO ${p.annees} ans = ${N(r.budget, 0)} + ${p.annees} × ${N(r.opexAn, 0)} = ${N(r.tco, 0)} FCFA</div>`
    + '<h4>Optimiser sans sacrifier la qualité</h4><ul>' + (TD.parties[5] as any).optimisations.map((x: string) => `<li>${esc(x)}</li>`).join('') + '</ul>'
    + `<h4>Recommandation finale</h4><div class="callout">Nous recommandons un <b>câblage structuré Cat 6A certifié</b> de <b>${r.tot.points} points</b> (capacité ${r.tot.cap} ports), avec un répartiteur général au RDC et un sous-répartiteur par étage reliés en fibre 10G, des switches PoE+ et des VLAN séparés (informatique, ToIP, vidéo). Budget : <b>${F(r.budget)}</b> réserve incluse ; TCO sur ${p.annees} ans : <b>${F(r.tco)}</b> ; réalisation en <b>${r.delai} jours ouvrés</b>. Condition de réussite : certification de 100 % des liens avant réception.</div>`;
  return rep;
}
