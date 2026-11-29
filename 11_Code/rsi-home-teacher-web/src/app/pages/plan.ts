import { Dialogue } from '../shared/dialogue';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { Plan as PlanDto, Seance, Semaine } from '../core/types';
import { dateLocale, heure, isoJour, jourLong } from '../core/format';
import { lienSeance } from '../core/routes-seance';
import { Anneau } from '../shared/anneau';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';
import { ICONE_SEANCE } from './aujourdhui';

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

@Component({
  selector: 'ht-plan',
  imports: [RouterLink, Anneau, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head">
    <div><h2>Mon plan de révision</h2><p>Il se recale tout seul quand tu prends du retard ou qu'un devoir bouge.</p></div>
    @if (plans().length) {
      <div class="row" style="gap:8px"><button class="btn btn-o btn-sm" (click)="exporter()"><ht-icone nom="download" [taille]="16" /> Agenda du téléphone</button>
        <button class="btn btn-g btn-sm" (click)="recalculer()"><ht-icone nom="refresh" [taille]="16" /> Recalculer</button></div>
    }
  </div>

  @for (p of plans(); track p.id) {
    <div class="card" style="margin-bottom:18px;display:flex;gap:22px;align-items:center;flex-wrap:wrap" [style.border-left]="'5px solid ' + p.devoir.matiere.couleur">
      <ht-anneau [valeur]="p.preparationActuelle" [taille]="96" couleur="#2563eb" piste="var(--canvas)" legende="aujourd'hui" />
      <div style="flex:1;min-width:240px"><div class="eyebrow" [style.color]="p.devoir.matiere.couleur">{{ p.devoir.matiere.intitule }}</div>
        <h3 style="margin:4px 0 4px;font-size:18px">Prêt à {{ p.preparationActuelle }} % aujourd'hui, {{ p.preparationPrevue }} % prévu la veille</h3>
        <div class="muted" style="font-size:13.5px">Devoir {{ jourLong(p.devoir.debut) }} · J-{{ p.devoir.joursRestants }}</div>
        <button type="button" class="choix-date" (click)="finCours(p)"><ht-icone nom="cal" [taille]="16" /> Cours jusqu'au {{ jourLong(p.coursJusquAu ?? veille(p.devoir.debut)) }} · Modifier</button>
        @if (p.alerte) { <div class="alerte" style="margin-top:12px"><ht-icone nom="alarm" [taille]="18" /><span>{{ p.alerte }}</span></div> }</div>
      <div class="row" style="gap:22px;text-align:center">
        <div class="kpi"><b>{{ p.seancesFaites }}</b><small>faites</small></div>
        <div class="kpi"><b>{{ p.seancesAVenir }}</b><small>à venir</small></div></div>
    </div>
  } @empty {
    @if (charge()) {
      <div class="card empty"><div class="h-ico"><ht-icone nom="cal" [taille]="24" /></div><b style="color:var(--fg)">Pas encore de plan</b><br>
        Ouvre tes devoirs et crée le plan du prochain.<div style="margin-top:14px"><a class="btn btn-p btn-sm" routerLink="/devoirs">Voir mes devoirs</a></div></div>
    }
  }

  @if (s(); as s) {
    <div class="row between" style="margin:26px 0 14px">
      <h3 style="font-size:18px">Semaine du {{ titreSemaine() }}</h3>
      <div class="row" style="gap:8px"><button class="iconbtn" (click)="decaler(-7)" title="Semaine précédente"><ht-icone nom="left" /></button>
        <button class="btn btn-o btn-sm" (click)="cetteSemaine()">Aujourd'hui</button>
        <button class="iconbtn" (click)="decaler(7)" title="Semaine suivante"><ht-icone nom="right" /></button></div>
    </div>
    <div class="week-strip">
      @for (j of jours(); track j.iso) {
        <button class="wday" [class.today]="j.aujourdhui" [class.sel]="j.iso === choisi()" (click)="choisi.set(j.iso)">
          <small>{{ j.nom }}</small><b>{{ j.num }}</b>
          <span class="pts">@for (x of j.points; track $index) { <i [style.--c]="x"></i> }</span>
        </button>
      }
    </div>
    @if (jourChoisi(); as j) {
      <div class="card">
        <h3 style="text-transform:none"><span class="h-ico"><ht-icone nom="cal" [taille]="18" /></span>{{ majuscule(jourLong(j.iso)) }}
          <span class="more">{{ j.minutes }} min de révision</span></h3>
        @for (dv of j.devoirs; track dv.id) {
          <div class="agenda-item devoir"><span class="heure" style="color:var(--ko-text)">Devoir</span><div style="flex:1"><h4>{{ dv.matiere.intitule }}</h4><p>{{ dv.dureeMinutes / 60 }} h · salle {{ dv.salle || 'à préciser' }}</p></div></div>
        }
        @for (c of j.cours; track $index) {
          <div class="agenda-item cours"><span class="heure">{{ heure(c.heureDebut) }}</span><div style="flex:1"><h4>{{ c.type }} · {{ c.matiere }}</h4><p>Jusqu'à {{ heure(c.heureFin) }}@if (c.salle) { · {{ c.salle }}}</p></div></div>
        }
        @for (x of j.seances; track x.id) {
          <a class="agenda-item" [class.faite]="x.statut === 'FAITE'" [class.miss]="x.statut === 'MANQUEE'" [style.--c]="x.matiere.couleur" (click)="ouvrir(x)">
            <span class="heure">{{ heure(x.heureDebut) }}</span>
            <span class="h-ico tint" [style.--c]="x.matiere.couleur"><ht-icone [nom]="icone(x.type)" [taille]="18" /></span>
            <div style="flex:1;min-width:0"><h4>{{ x.titre }}</h4><p>{{ x.dureeMin }} min · {{ x.detail }}</p></div>
            @if (x.statut === 'FAITE') { <span class="chip c-ok"><ht-icone nom="check" [taille]="14" /> Faite</span> }
            @else if (x.statut === 'MANQUEE') { <span class="chip c-near">Reprise prévue</span> }
            @if (x.statut === 'PLANIFIEE') { <button type="button" class="deplacer" (click)="$event.stopPropagation(); deplacer(x)">Déplacer</button> }
            @if (x.statut !== 'FAITE') { <button type="button" class="retirer" (click)="$event.stopPropagation(); supprimer(x.id, x.titre)">Supprimer</button> }
          </a>
        }
        @if (!j.seances.length && !j.cours.length && !j.devoirs.length) { <p class="muted" style="margin:0">Jour de repos. Rien n'est prévu.</p> }
      </div>
    }
  } @else { <div class="chargement">Chargement du plan</div> }`,
})
export class Plan implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  private notifier = inject(Notifier);
  private dialogue = inject(Dialogue);
  readonly heure = heure; readonly jourLong = jourLong;
  readonly s = signal<Semaine | null>(null);
  readonly plans = signal<PlanDto[]>([]);
  readonly charge = signal(false);
  readonly choisi = signal(isoJour(new Date()));
  private debut = new Date();

  readonly titreSemaine = computed(() => { const s = this.s(); return s ? jourLong(s.debut).replace(/^\S+ /, '') : ''; });
  readonly jours = computed(() => {
    const s = this.s();
    if (!s) return [];
    const auj = isoJour(new Date());
    return JOURS.map((nom, i) => {
      const d = dateLocale(s.debut); d.setDate(d.getDate() + i);
      const iso = isoJour(d);
      const seances = s.seances.filter(x => x.date === iso);
      return {
        nom, iso, num: d.getDate(), aujourdhui: iso === auj, seances,
        cours: s.cours.filter(c => c.jour === i + 1),
        devoirs: s.devoirs.filter(v => v.debut.slice(0, 10) === iso),
        minutes: seances.reduce((t, x) => t + x.dureeMin, 0),
        points: seances.slice(0, 4).map(x => x.matiere.couleur),
      };
    });
  });
  readonly jourChoisi = computed(() => this.jours().find(j => j.iso === this.choisi()) ?? this.jours()[0]);

  async ngOnInit() { await this.charger(); }
  private async charger() {
    try {
      const [s, p] = await Promise.all([this.api.semaine(isoJour(this.debut)), this.api.plans()]);
      this.s.set(s); this.plans.set(p); this.charge.set(true);
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async decaler(n: number) {
    this.debut.setDate(this.debut.getDate() + n);
    await this.charger();
    const premier = this.jours()[0];
    if (premier) this.choisi.set(premier.iso);
  }
  async cetteSemaine() { this.debut = new Date(); this.choisi.set(isoJour(new Date())); await this.charger(); }
  readonly aujourdhui = isoJour(new Date());
  veille(debut: string) { const d = new Date(debut); d.setDate(d.getDate() - 1); return isoJour(d); }
  async finCours(p: PlanDto) {
    const date = await this.dialogue.choisirDate('Réviser le cours jusqu\'au', 'Après ce jour, il ne reste que l\'examen blanc et la veille.',
      this.aujourdhui, this.veille(p.devoir.debut), p.coursJusquAu ?? this.veille(p.devoir.debut));
    if (date) await this.appliquer(() => this.api.choisirFinCours(p.id, date));
  }
  async supprimer(id: string, titre: string) {
    if (!await this.dialogue.confirmer('Retirer cette séance ?', `« ${titre} » quitte ton plan et ne sera pas reproposée.`, 'Retirer')) return;
    await this.appliquer(() => this.api.supprimerSeance(id));
  }
  async deplacer(x: Seance) {
    const p = this.plans().find(p => p.devoir.id === x.devoirId);
    if (!p) return;
    const date = await this.dialogue.choisirDate('Déplacer la séance', x.titre, this.aujourdhui, this.veille(p.devoir.debut), x.date);
    if (date && date !== x.date) await this.appliquer(() => this.api.deplacerSeance(x.id, date));
  }
  private async appliquer(action: () => Promise<unknown>) {
    try { await action(); } catch (e) { this.notifier.erreur(messageErreur(e)); }
    await this.charger();
  }
  icone(t: string) { return ICONE_SEANCE[t] ?? 'spark'; }
  majuscule(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }
  async ouvrir(x: Seance) {
    if (x.date !== isoJour(new Date()) || x.statut === 'FAITE') return;
    if (x.type === 'EXAMEN_BLANC') {
      try { await this.api.agirSeance(x.id, 'COMMENCER'); } catch (e) { this.notifier.erreur(messageErreur(e)); return; }
    }
    this.router.navigateByUrl(lienSeance(x));
  }
  async recalculer() {
    try { for (const p of this.plans()) await this.api.recalculer(p.id); this.notifier.ok('Plan recalculé.'); await this.charger(); }
    catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async exporter() {
    try {
      for (const p of this.plans()) {
        const ics = await this.api.ics(p.id);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        a.download = `plan-${p.devoir.matiere.intitule.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
        a.click();
        URL.revokeObjectURL(a.href);
      }
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
