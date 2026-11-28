import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { NotificationDto } from '../core/types';
import { ilYA } from '../core/format';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-notifications',
  imports: [Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head"><div><h2>Notifications</h2><p>Rappels de séance, devoirs qui approchent, badges et nouveautés du Club.</p></div></div>
  <div class="card" style="max-width:820px">
    <div class="row between" style="margin-bottom:6px"><h3 style="margin:0">Notifications</h3>
      @if (liste().length) { <button class="lien" style="background:none;border:0" (click)="toutLire()">Tout marquer comme lu</button> }</div>
    @for (n of liste(); track n.id) {
      <div class="list-row" style="cursor:pointer" [style.opacity]="n.lue ? .65 : 1" (click)="ouvrir(n)">
        <span class="chip" [class]="classe(n.type)" style="width:38px;height:38px;justify-content:center;padding:0;border-radius:12px"><ht-icone [nom]="icone(n.type)" [taille]="18" /></span>
        <div style="flex:1"><b style="font-size:14px">{{ n.titre }}</b><div class="muted" style="font-size:13px">{{ n.corps }}</div></div>
        <small class="muted">{{ ilYA(n.creeLe) }}</small></div>
    } @empty { <p class="muted">Aucune notification pour l'instant.</p> }
  </div>`,
})
export class Notifications implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  private notifier = inject(Notifier);
  readonly liste = signal<NotificationDto[]>([]);
  readonly ilYA = ilYA;
  async ngOnInit() { try { this.liste.set(await this.api.notifications()); } catch (e) { this.notifier.erreur(messageErreur(e)); } }
  icone(t: string) { return t.startsWith('DEVOIR') ? 'alarm' : t === 'BADGE' ? 'trophy' : t === 'MODULE_PUBLIE' ? 'book' : t === 'PLAN_RECALCULE' ? 'refresh' : 'sun'; }
  classe(t: string) { return t.startsWith('DEVOIR') ? 'c-near' : t === 'BADGE' ? 'c-near' : t === 'MODULE_PUBLIE' ? 'c-ok' : 'c-mid'; }
  async ouvrir(n: NotificationDto) {
    if (!n.lue) await this.api.lire(n.id).catch(() => {});
    if (n.lien) this.router.navigateByUrl(n.lien.split('#')[0]);
  }
  async toutLire() { await this.api.toutLire(); this.liste.update(l => l.map(n => ({ ...n, lue: true }))); }
}
