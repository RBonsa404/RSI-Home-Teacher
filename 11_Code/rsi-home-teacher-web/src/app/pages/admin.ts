import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api, messageErreur } from '../core/api';
import { ilYA } from '../core/format';
import { Notifier } from '../shared/toasts';

type Compte = { id: string; prenom: string; nom: string; email: string; statut: string; roles: string[]; promotion: string | null; xpTotal: number; derniereActivite: string | null };
const ROLES = ['DELEGUE', 'CONTRIBUTEUR', 'ADMIN'];

@Component({
  selector: 'ht-admin',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head"><div><h2>Administration</h2><p>Indicateurs du cahier des charges, comptes et journal d'audit.</p></div></div>
  @if (stats(); as s) {
    <div class="grid g4" style="margin-bottom:20px">
      <div class="card kpi"><b>{{ s.inscrits }}</b><small>comptes actifs</small><div class="trend">{{ s.actifsSemaine }} actifs cette semaine</div></div>
      <div class="card kpi"><b>{{ s.tauxSeancesFaites }} %</b><small>séances faites</small><div class="trend">objectif 60 %</div></div>
      <div class="card kpi"><b>{{ s.modulesPublies }}</b><small>modules publiés</small><div class="trend">{{ s.modulesEnRelecture }} en relecture</div></div>
      <div class="card kpi"><b>{{ s.devoirsAVenir }}</b><small>devoirs à venir</small><div class="trend">{{ s.signalementsOuverts }} signalements ouverts</div></div>
    </div>
    <div class="card" style="margin-bottom:20px"><h3>Séances faites par jour · 4 dernières semaines</h3>
      <div class="spark">@for (v of s.seancesParJour; track $index) { <i [style.height.%]="max() ? 6 + v / max() * 94 : 4" [title]="v + ' séances'"></i> }</div></div>
  }
  <div class="card"><h3>Comptes et rôles</h3>
    <input class="input" style="max-width:320px;margin-bottom:12px" placeholder="Rechercher un nom ou une adresse" [(ngModel)]="q" (keyup.enter)="chercher()">
    <div class="table-wrap" style="margin:0"><table class="t"><tr><th>Nom</th><th class="hide-m">E-mail</th><th>Rôles</th><th class="hide-m">Activité</th></tr>
      @for (c of comptes(); track c.id) {
        <tr><td><b>{{ c.prenom }} {{ c.nom }}</b><div class="muted" style="font-size:12px">{{ c.xpTotal }} XP</div></td><td class="hide-m muted">{{ c.email }}</td>
          <td>@for (r of roles; track r) { <button class="chip" style="margin:2px;border:0;cursor:pointer" [class.c-mid]="c.roles.includes(r)" [class.c-neutral]="!c.roles.includes(r)" [style.opacity]="c.roles.includes(r) ? 1 : .45" (click)="basculer(c, r)">{{ r }}</button> }</td>
          <td class="hide-m">{{ c.derniereActivite ? ilYA(c.derniereActivite) : 'jamais' }}</td></tr>
      }</table></div></div>
  <div class="card" style="margin-top:20px"><h3>Journal d'audit</h3>
    @for (e of journal(); track $index) { <div class="list-row"><span class="pill-xs">{{ e.action }}</span><span style="flex:1;font-size:13.5px">{{ e.acteur }} · {{ e.details }}</span><small class="muted">{{ ilYA(e.creeLe) }}</small></div> }
  </div>`,
})
export class Admin implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  readonly ilYA = ilYA;
  readonly roles = ROLES;
  q = '';
  readonly stats = signal<Awaited<ReturnType<Api['statistiques']>> | null>(null);
  readonly comptes = signal<Compte[]>([]);
  readonly journal = signal<{ creeLe: string; acteur: string; action: string; details: string | null }[]>([]);
  readonly max = computed(() => Math.max(0, ...(this.stats()?.seancesParJour ?? [0])));

  async ngOnInit() {
    try { const [s, j] = await Promise.all([this.api.statistiques(), this.api.journal()]); this.stats.set(s); this.journal.set(j); await this.chercher(); }
    catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async chercher() { this.comptes.set(await this.api.comptes(this.q)); }
  async basculer(c: Compte, r: string) {
    const roles = c.roles.includes(r) ? c.roles.filter(x => x !== r) : [...c.roles, r];
    try { await this.api.roles(c.id, roles); await this.chercher(); this.notifier.ok('Rôles mis à jour.'); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
