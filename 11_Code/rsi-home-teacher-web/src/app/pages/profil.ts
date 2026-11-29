import { Dialogue } from '../shared/dialogue';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { Session } from '../core/session';
import { Creneau } from '../core/types';
import { NOMS_JOURS } from '../core/format';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';
import { Visite } from '../shared/visite';

@Component({
  selector: 'ht-profil',
  imports: [FormsModule, RouterLink, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (bienvenue()) { <div class="alerte" style="margin-bottom:16px;background:var(--accent-soft);color:var(--accent-text)"><ht-icone nom="spark" />Bienvenue camarade. Dis-nous quand tu es libre : ton plan de révision en dépend.</div> }
  <div class="page-head"><div><h2>Mon profil</h2><p>Tes disponibilités servent à construire ton plan de révision.</p></div></div>
  <div class="grid g-main">
    <div class="card"><h3><ht-icone nom="clock" [taille]="18" /> Quand es-tu libre pour réviser ?</h3>
      <p class="muted" style="margin-top:0;font-size:13.5px">Tes cours sont déjà connus grâce à l'emploi du temps de la promo. Indique seulement tes créneaux de révision.</p>
      <div class="field"><label>Jours où tu révises</label>
        <div class="days">@for (j of [1, 2, 3, 4, 5, 6, 7]; track j) { <span role="button" [class.on]="!repos().includes(j)" [class.off]="repos().includes(j)" (click)="basculerJour(j)">{{ noms[j][0] }}</span> }</div></div>
      @for (c of creneaux(); track $index; let i = $index) {
        <div class="row" style="gap:8px;margin-bottom:8px">
          <select class="input" style="width:140px" [ngModel]="c.jour" (ngModelChange)="maj(i, 'jour', +$event)">@for (j of [1, 2, 3, 4, 5, 6, 7]; track j) { <option [value]="j">{{ noms[j] }}</option> }</select>
          <input class="input" type="time" [ngModel]="c.heureDebut.slice(0, 5)" (ngModelChange)="maj(i, 'heureDebut', $event)">
          <input class="input" type="time" [ngModel]="c.heureFin.slice(0, 5)" (ngModelChange)="maj(i, 'heureFin', $event)">
          <button class="iconbtn" (click)="retirer(i)" title="Retirer"><ht-icone nom="trash" [taille]="16" /></button></div>
      }
      <button class="btn btn-g" (click)="ajouter()"><ht-icone nom="plus" [taille]="16" /> Ajouter un créneau</button>
      <div class="field" style="margin-top:18px"><label>Temps de révision par jour : <b class="mono">{{ minutes() }} min</b></label>
        <input type="range" min="15" max="180" step="5" [ngModel]="minutes()" (ngModelChange)="minutes.set(+$event)"></div>
      <div class="field"><label for="rappel">Heure du rappel quotidien</label><input id="rappel" class="input" type="time" style="max-width:160px" [ngModel]="rappel()" (ngModelChange)="rappel.set($event)"></div>
      <button class="btn btn-p" [disabled]="envoi()" (click)="enregistrer()">Enregistrer et recalculer mes plans</button>
    </div>
    <div class="grid" style="align-content:start">
      @if (session.profil(); as p) {
        <div class="card" style="text-align:center"><div class="avatar" style="width:72px;height:72px;font-size:24px;margin:0 auto 10px">{{ p.initiales }}</div>
          <h3 style="justify-content:center;margin-bottom:2px">{{ p.prenom }} {{ p.nom }}</h3>
          <div class="muted" style="font-size:13px">{{ p.promotion?.libelle }} · {{ p.xpTotal }} XP · {{ p.rang }}</div></div>
        <div class="card"><h3>Préférences</h3>
          <div class="list-row"><span style="flex:1;font-size:14px">Rappels de révision</span><span class="toggle" role="switch" [class.off]="!notif()" (click)="notif.set(!notif())"></span></div>
          <div class="list-row"><span style="flex:1;font-size:14px">Afficher mon nom au classement</span><span class="toggle" role="switch" [class.off]="p.masqueClassement" (click)="masquer(!p.masqueClassement)"></span></div>
        </div>
      }
      <div class="card"><h3>Mes espaces</h3>
        <a class="list-row lien-espace" routerLink="/carnet"><ht-icone nom="note" [taille]="18" /><span style="flex:1">Carnet d'erreurs</span><ht-icone nom="right" [taille]="16" /></a>
        <a class="list-row lien-espace" routerLink="/cartes"><ht-icone nom="layers" [taille]="18" /><span style="flex:1">Cartes à revoir</span><ht-icone nom="right" [taille]="16" /></a>
        <a class="list-row lien-espace" routerLink="/classement"><ht-icone nom="trophy" [taille]="18" /><span style="flex:1">Classement de la promo</span><ht-icone nom="right" [taille]="16" /></a>
        <a class="list-row lien-espace" routerLink="/notifications"><ht-icone nom="bell" [taille]="18" /><span style="flex:1">Notifications</span><ht-icone nom="right" [taille]="16" /></a>
        @if (session.a('DELEGUE') || session.a('ADMIN')) { <a class="list-row lien-espace" routerLink="/delegue"><ht-icone nom="users" [taille]="18" /><span style="flex:1">Espace délégué</span><ht-icone nom="right" [taille]="16" /></a> }
        @if (session.a('CONTRIBUTEUR')) { <a class="list-row lien-espace" routerLink="/atelier"><ht-icone nom="pen" [taille]="18" /><span style="flex:1">Atelier de contenu</span><ht-icone nom="right" [taille]="16" /></a> }
        @if (session.a('ADMIN')) { <a class="list-row lien-espace" routerLink="/admin"><ht-icone nom="chart" [taille]="18" /><span style="flex:1">Administration</span><ht-icone nom="right" [taille]="16" /></a> }
        <button class="list-row lien-espace" style="width:100%;background:none;border:0;text-align:left;cursor:pointer" (click)="visite.demarrer()"><ht-icone nom="spark" [taille]="18" /><span style="flex:1">Revoir la visite guidée</span><ht-icone nom="right" [taille]="16" /></button>
      </div>
      <a class="club-card" href="https://informatique.ist-club.bf" target="_blank" rel="noopener"><img src="img/club.png" alt="">
        <div style="flex:1"><b style="font-size:14px">Rejoindre le Club Informatique</b><div class="muted" style="font-size:12.5px">Formations, hackathons, projets</div></div><ht-icone nom="right" /></a>
      <button class="btn btn-o" (click)="session.deconnexion()"><ht-icone nom="logout" [taille]="16" /> Se déconnecter</button>
      <button class="lien" style="background:none;border:0;color:var(--ko-text)" (click)="supprimer()">Supprimer mon compte et mes données</button>
    </div>
  </div>`,
})
export class Profil implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  private notifier = inject(Notifier);
  readonly session = inject(Session);
  private dialogue = inject(Dialogue);
  readonly visite = inject(Visite);
  readonly bienvenue = input<string>('');
  readonly noms = NOMS_JOURS;
  readonly creneaux = signal<Creneau[]>([]);
  readonly repos = signal<number[]>([]);
  readonly minutes = signal(45);
  readonly rappel = signal('18:00');
  readonly notif = signal(true);
  readonly envoi = signal(false);

  async ngOnInit() {
    try {
      const [p, d] = await Promise.all([this.api.preferences(), this.api.disponibilites()]);
      this.repos.set(p.joursRepos); this.minutes.set(p.minutesParJour); this.rappel.set(p.heureRappel.slice(0, 5)); this.notif.set(p.notifications);
      this.creneaux.set(d);
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  basculerJour(j: number) { this.repos.update(r => (r.includes(j) ? r.filter(x => x !== j) : [...r, j])); }
  ajouter() { this.creneaux.update(c => [...c, { jour: 1, heureDebut: '18:00', heureFin: '20:00' }]); }
  retirer(i: number) { this.creneaux.update(c => c.filter((_, k) => k !== i)); }
  maj(i: number, champ: keyof Creneau, v: string | number) { this.creneaux.update(c => c.map((x, k) => (k === i ? { ...x, [champ]: v } : x))); }

  async enregistrer() {
    this.envoi.set(true);
    try {
      await this.api.ecrireDisponibilites(this.creneaux().map(c => ({ jour: c.jour, heureDebut: c.heureDebut.slice(0, 5), heureFin: c.heureFin.slice(0, 5) })));
      await this.api.ecrirePreferences({ minutesParJour: this.minutes(), heureRappel: this.rappel(), joursRepos: this.repos(), notifications: this.notif() });
      this.notifier.ok('Enregistré. Tes plans sont recalculés.');
      if (this.bienvenue()) this.router.navigateByUrl('/devoirs');
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
    finally { this.envoi.set(false); }
  }
  async masquer(v: boolean) {
    try { await this.api.modifierMoi({ masqueClassement: v }); await this.session.rechargerProfil(); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async supprimer() {
    if (!await this.dialogue.confirmer('Supprimer ton compte ?', 'Ton compte et toute ta progression seront effacés définitivement.', 'Supprimer mon compte')) return;
    try { await this.api.supprimerMoi(); await this.session.deconnexion(); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
