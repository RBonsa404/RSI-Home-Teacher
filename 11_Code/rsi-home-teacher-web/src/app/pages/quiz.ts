import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { Lancement, QuestionDto, Reponse, Resultat } from '../core/types';
import { codeNumerote } from '../core/rendu';
import { Anneau } from '../shared/anneau';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

const LETTRES = 'ABCDEFGH';

@Component({
  selector: 'ht-quiz',
  imports: [FormsModule, RouterLink, Anneau, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="quiz" style="max-width:860px">
    @if (resultat(); as r) {
      <div class="grid g-main">
        <div class="card" style="text-align:center;padding:32px">
          <div style="display:flex;justify-content:center">
            <ht-anneau [valeur]="r.score" [taille]="150" [couleur]="r.reussie ? '#10b981' : '#f59e0b'" piste="var(--canvas)" [legende]="r.noteSur20 !== null ? r.noteSur20 + ' / 20' : (total() - r.erreurs) + ' / ' + total()" /></div>
          <h2 style="font-size:23px;margin:16px 0 6px">{{ titreResultat(r) }}</h2>
          <p class="muted" style="margin:0">{{ sousTitre(r) }}</p>
          @if (r.xpGagne) { <div class="row" style="justify-content:center;margin-top:18px"><span class="btn btn-a" style="height:36px">+ {{ r.xpGagne }} XP</span></div> }
          <div class="row" style="justify-content:center;gap:10px;margin-top:22px;flex-wrap:wrap">
            @if (r.erreurs) { <a class="btn btn-o" routerLink="/carnet">Revoir mes erreurs</a> }
            @if (mode === 'niveau' && !r.reussie) { <a class="btn btn-o" [routerLink]="['/niveaux', id(), 'fiche']">Relire la fiche</a> }
            <a class="btn btn-p" routerLink="/aujourdhui">Retour à ma journée</a></div>
        </div>
        <div class="card"><h3>Corrections</h3>
          @for (c of r.corrections; track c.questionId) {
            <div class="opt" [class.good]="c.correcte" [class.bad]="!c.correcte" style="cursor:default">
              <span class="l"><ht-icone [nom]="c.correcte ? 'check' : 'x'" [taille]="15" /></span>
              <div><b style="font-size:14px">{{ c.enonce }}</b>
                @if (!c.correcte) { <div style="font-size:13px;margin-top:3px">Réponse : <b>{{ c.bonneReponse }}</b></div> }
                @if (c.explication) { <div class="muted" style="font-size:13px;white-space:pre-line">{{ c.explication }}</div> }</div></div>
          }
        </div>
      </div>
    } @else if (l(); as l) {
      <div class="q-top"><b>{{ examen() ? 'Question' : 'Question' }} {{ index() + 1 }} / {{ l.questions.length }}</b>
        <div class="bar"><i [style.width.%]="(index() + 1) / l.questions.length * 100"></i></div>
        @if (examen()) { <span class="timer"><ht-icone nom="clock" [taille]="16" /> {{ chrono() }}</span> }
        @else { <span class="chip c-mid">{{ libelleType(q()!.type) }}</span> }</div>
      @if (q(); as q) {
        <div class="card">
          <div class="eyebrow muted" style="margin-bottom:6px">{{ l.titre }}</div>
          <h3 style="font-size:18px;display:block;white-space:pre-line">{{ q.enonce }}</h3>
          @if (q.extraitCode) { <div class="code" [innerHTML]="code(q.extraitCode)"></div> }
          <div style="margin-top:16px">
            @switch (genre(q)) {
              @case ('choix') {
                @if (q.plusieursReponses) { <p class="muted" style="font-size:13px;margin:0 0 8px">Plusieurs réponses possibles.</p> }
                @for (c of q.choix; track c.id; let i = $index) {
                  <button class="opt" [class.sel]="choisi(q.id, c.id)" (click)="basculer(q, c.id)">
                    <span class="l">{{ lettres[i] }}</span><span [class.mono]="q.type === 'LECTURE_CODE'">{{ c.libelle }}</span></button>
                }
              }
              @case ('ordre') {
                <p class="muted" style="font-size:13px;margin:0 0 8px">Remets les éléments dans le bon ordre.</p>
                @for (c of ordre(q); track c.id; let i = $index; let dernier = $last) {
                  <div class="ordre-item"><b class="mono">{{ i + 1 }}</b><span class="sp">{{ c.libelle }}</span>
                    <button class="iconbtn" style="width:34px;height:34px" [disabled]="i === 0" (click)="monter(q, i)"><ht-icone nom="up" [taille]="16" /></button>
                    <button class="iconbtn" style="width:34px;height:34px" [disabled]="dernier" (click)="monter(q, i + 1)"><ht-icone nom="down" [taille]="16" /></button></div>
                }
              }
              @case ('texte') {
                <input class="input" [class.mono]="q.type === 'CODE_A_COMPLETER'" [ngModel]="texte(q.id)" (ngModelChange)="ecrire(q.id, $event)"
                       [attr.inputmode]="q.type === 'CALCUL' ? 'decimal' : null"
                       [placeholder]="q.type === 'CALCUL' ? 'Ton résultat (virgule ou point, unité facultative)' : 'Ta réponse'" autocomplete="off" autocapitalize="off" spellcheck="false">
              }
              @case ('redaction') {
                <textarea class="input" [ngModel]="texte(q.id)" (ngModelChange)="ecrire(q.id, $event)" placeholder="Rédige ta réponse comme sur la copie"></textarea>
                @if (compare().has(q.id)) {
                  <p style="font-size:13.5px;margin:12px 0 6px"><b>Idées attendues</b> (en vert, celles qu'on retrouve dans ta réponse) :</p>
                  <div class="chips">@for (m of q.motsCles; track m) { <span class="mot" [class.ok]="contient(q.id, m)">{{ m }}</span> }</div>
                  <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">
                    <button class="btn" [class.btn-p]="auto(q.id) === true" [class.btn-o]="auto(q.id) !== true" (click)="evaluer(q.id, true)">J'ai donné ces idées</button>
                    <button class="btn" [class.btn-p]="auto(q.id) === false" [class.btn-o]="auto(q.id) !== false" (click)="evaluer(q.id, false)">Pas toutes</button></div>
                } @else { <button class="btn btn-g" style="margin-top:10px" (click)="comparer(q.id)">Comparer avec le corrigé</button> }
              }
            }
          </div>
          <div class="row between" style="margin-top:18px;gap:10px">
            <button class="btn btn-o" [disabled]="index() === 0" (click)="index.set(index() - 1)">Précédente</button>
            @if (index() + 1 < l.questions.length) { <button class="btn btn-p" (click)="index.set(index() + 1)">Suivante</button> }
            @else { <button class="btn btn-p" [disabled]="envoi()" (click)="rendre()">{{ envoi() ? 'Correction…' : (examen() ? 'Rendre la copie' : 'Valider le quiz') }}</button> }
          </div>
        </div>
        @if (examen()) {
          <div class="card" style="margin-top:16px"><h3>Navigation</h3>
            <div class="grid" style="grid-template-columns:repeat(10,1fr);gap:6px">
              @for (x of l.questions; track x.id; let i = $index) {
                <button class="chip" style="justify-content:center;height:32px;border:0" [class.c-mid]="repondu(x.id)" [class.c-near]="i === index()" [class.c-neutral]="!repondu(x.id) && i !== index()" (click)="index.set(i)">{{ i + 1 }}</button>
              }</div></div>
        }
      }
    } @else if (erreur()) { <div class="card empty">{{ erreur() }}<br><a class="lien" routerLink="/modules">Retour aux modules</a></div> }
    @else { <div class="chargement">Préparation des questions</div> }
  </div>`,
})
export class QuizPage implements OnInit, OnDestroy {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notifier = inject(Notifier);
  readonly id = input<string>('');
  readonly lettres = LETTRES;
  mode = 'niveau';
  readonly l = signal<Lancement | null>(null);
  readonly index = signal(0);
  readonly reponses = signal<Record<string, Reponse>>({});
  readonly ordres = signal<Record<string, { id: string; libelle: string }[]>>({});
  readonly compare = signal<Set<string>>(new Set());
  readonly resultat = signal<Resultat | null>(null);
  readonly erreur = signal('');
  readonly envoi = signal(false);
  readonly restant = signal(0);
  private minuteur: ReturnType<typeof setInterval> | null = null;

  readonly q = computed<QuestionDto | null>(() => this.l()?.questions[this.index()] ?? null);
  readonly examen = computed(() => this.l()?.type === 'EXAMEN_BLANC');
  readonly total = computed(() => this.l()?.questions.length ?? 0);
  readonly chrono = computed(() => {
    const s = Math.max(0, this.restant());
    return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  });

  async ngOnInit() {
    this.mode = this.route.snapshot.data['mode'];
    try {
      const l = this.mode === 'examen' ? await this.api.examen(this.id()) : this.mode === 'carnet' ? await this.api.quizCarnet() : await this.api.quizNiveau(this.id());
      this.l.set(l);
      const o: Record<string, { id: string; libelle: string }[]> = {};
      l.questions.filter(q => q.type === 'REMISE_EN_ORDRE').forEach(q => (o[q.id] = [...q.choix]));
      this.ordres.set(o);
      if (l.dureeMaxMin) {
        const fin = new Date(l.debut).getTime() + l.dureeMaxMin * 60000;
        const tic = () => { this.restant.set(Math.round((fin - Date.now()) / 1000)); if (this.restant() <= 0) this.rendre(); };
        tic();
        this.minuteur = setInterval(tic, 1000);
      }
    } catch (e) { this.erreur.set(messageErreur(e)); }
  }
  ngOnDestroy() { if (this.minuteur) clearInterval(this.minuteur); }

  code(c: string) { return codeNumerote(c); }
  genre(q: QuestionDto) {
    if (q.type === 'REMISE_EN_ORDRE') return 'ordre';
    if (q.type === 'REDACTION') return 'redaction';
    if (q.choix.length) return 'choix';
    return 'texte';
  }
  libelleType(t: string) {
    return ({ QCM: 'QCM', VRAI_FAUX: 'Vrai ou faux', LECTURE_CODE: 'Lecture de code', TEXTE_A_TROUS: 'Texte à trous', CODE_A_COMPLETER: 'Code à compléter',
      REDACTION: 'Question de cours', REMISE_EN_ORDRE: 'Remise en ordre', CALCUL: 'Calcul' } as Record<string, string>)[t] ?? t;
  }
  choisi(q: string, c: string) { return this.reponses()[q]?.choix?.includes(c) ?? false; }
  repondu(q: string) { const r = this.reponses()[q]; return !!r && (!!r.choix?.length || !!r.texte?.trim() || r.autoEvaluation !== undefined); }
  basculer(q: QuestionDto, c: string) {
    this.reponses.update(rs => {
      const actuel = rs[q.id]?.choix ?? [];
      const choix = q.plusieursReponses ? (actuel.includes(c) ? actuel.filter(x => x !== c) : [...actuel, c]) : [c];
      return { ...rs, [q.id]: { questionId: q.id, choix } };
    });
  }
  ordre(q: QuestionDto) { return this.ordres()[q.id] ?? q.choix; }
  monter(q: QuestionDto, i: number) {
    this.ordres.update(o => { const l = [...(o[q.id] ?? q.choix)]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; return { ...o, [q.id]: l }; });
    this.reponses.update(rs => ({ ...rs, [q.id]: { questionId: q.id, choix: this.ordres()[q.id].map(c => c.id) } }));
  }
  texte(q: string) { return this.reponses()[q]?.texte ?? ''; }
  ecrire(q: string, t: string) { this.reponses.update(rs => ({ ...rs, [q]: { ...rs[q], questionId: q, texte: t } })); }
  comparer(q: string) { this.compare.update(s => new Set(s).add(q)); }
  contient(q: string, mot: string) {
    const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    return norm(this.texte(q)).includes(norm(mot));
  }
  auto(q: string) { return this.reponses()[q]?.autoEvaluation; }
  evaluer(q: string, v: boolean) { this.reponses.update(rs => ({ ...rs, [q]: { ...rs[q], questionId: q, autoEvaluation: v } })); }

  async rendre() {
    const l = this.l();
    if (!l || this.envoi() || this.resultat()) return;
    if (this.minuteur) clearInterval(this.minuteur);
    this.envoi.set(true);
    const rs = { ...this.reponses() };
    for (const [id, o] of Object.entries(this.ordres())) if (!rs[id]) rs[id] = { questionId: id, choix: o.map(c => c.id) };
    try { this.resultat.set(await this.api.terminer(l.tentativeId, Object.values(rs))); }
    catch (e) { this.notifier.erreur(messageErreur(e)); }
    finally { this.envoi.set(false); }
  }

  titreResultat(r: Resultat) {
    if (r.noteSur20 !== null) return r.noteSur20 >= 15 ? 'Prêt pour le jour J.' : r.noteSur20 >= 10 ? 'Examen blanc réussi.' : 'Pas encore, mais tu sais où travailler.';
    if (this.mode === 'carnet') return r.reussie ? 'Tes erreurs reculent, bien joué.' : 'Encore un passage et ça rentre.';
    return r.reussie ? (r.niveauSuivantDebloque ? 'Niveau validé, bien joué camarade.' : 'Quiz réussi.') : `Quiz à ${r.score} %. Il te faut ${r.seuil} %.`;
  }
  sousTitre(r: Resultat) {
    if (r.noteSur20 !== null) return `Note de ${r.noteSur20} sur 20. Tes erreurs sont dans le carnet pour la veille d'examen.`;
    if (this.mode === 'carnet') return `${this.total() - r.erreurs} bonnes réponses sur ${this.total()}.`;
    return r.reussie ? (r.niveauSuivantDebloque ? 'Le niveau suivant est débloqué et ton plan est à jour.' : 'Ta maîtrise du niveau progresse.')
      : 'Relis la fiche, puis retente : une reprise est ajoutée à ton plan.';
  }
}
