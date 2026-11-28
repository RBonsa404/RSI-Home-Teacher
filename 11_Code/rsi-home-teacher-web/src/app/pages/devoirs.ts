import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api, messageErreur } from '../core/api';
import { Devoir } from '../core/types';
import { heureDe, jourNum, moisCourt, urgence } from '../core/format';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-devoirs',
  imports: [RouterLink, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head">
    <div><h2>Devoirs de la promo</h2><p>Saisis par tes délégués. Crée un plan pour chacun : il se met à jour tout seul.</p></div>
    <div class="tabs"><span [class.on]="!passes()" (click)="voir(false)">À venir</span><span [class.on]="passes()" (click)="voir(true)">Passés</span></div>
  </div>
  @for (d of liste(); track d.id) {
    <div class="exam" [style.--c]="d.matiere.couleur">
      <div class="datebox"><span>{{ moisCourt(d.debut) }}</span><b>{{ jourNum(d.debut) }}</b><small>{{ heureDe(d.debut) }}</small></div>
      <div style="flex:1;min-width:200px">
        <div class="row" style="gap:8px;flex-wrap:wrap"><h4 style="font-size:17px">{{ d.matiere.intitule }}</h4>
          @if (d.statut === 'DEPLACE') { <span class="chip c-near">Date modifiée</span> }</div>
        <div class="muted" style="font-size:13.5px;margin:3px 0 10px">{{ libelleType(d.type) }} · {{ d.dureeMinutes / 60 }} h@if (d.salle) { · salle {{ d.salle }}} · coefficient {{ d.coefficient }}</div>
        @if (d.moduleId) {
          <div class="row" style="gap:10px"><div class="bar" style="flex:1;max-width:320px"><i [style.width.%]="d.preparation"></i></div><b style="font-size:13px">prêt à {{ d.preparation }} %</b></div>
        } @else { <span class="chip c-neutral"><ht-icone nom="pen" [taille]="13" /> Module en préparation par le Club</span> }
      </div>
      @if (!passes()) {
        <div class="compte"><span class="chip" [class]="urgence(d.joursRestants)" style="font-size:15px;padding:6px 14px">J-{{ d.joursRestants }}</span></div>
        @if (d.moduleId) {
          @if (d.planId) { <a class="btn btn-g btn-sm" routerLink="/plan"><ht-icone nom="cal" [taille]="16" /> Mon plan</a> }
          @else { <button class="btn btn-p btn-sm" (click)="creerPlan(d)"><ht-icone nom="plus" [taille]="16" /> Créer mon plan</button> }
        }
      }
    </div>
  } @empty {
    <div class="card empty"><div class="h-ico"><ht-icone nom="alarm" [taille]="24" /></div>
      {{ charge() ? (passes() ? 'Aucun devoir passé.' : "Aucun devoir à venir. Tes délégués s'en occupent.") : 'Chargement' }}</div>
  }`,
})
export class Devoirs implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  readonly liste = signal<Devoir[]>([]);
  readonly passes = signal(false);
  readonly charge = signal(false);
  readonly moisCourt = moisCourt; readonly jourNum = jourNum; readonly heureDe = heureDe; readonly urgence = urgence;

  async ngOnInit() { await this.charger(); }
  async voir(p: boolean) { this.passes.set(p); await this.charger(); }
  private async charger() {
    try { this.liste.set(this.passes() ? await this.api.devoirsPasses() : await this.api.devoirs()); this.charge.set(true); }
    catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  libelleType(t: string) { return ({ DEVOIR: 'Devoir', EXAMEN: 'Examen', TP_NOTE: 'TP noté', RATTRAPAGE: 'Rattrapage' } as Record<string, string>)[t] ?? t; }
  async creerPlan(d: Devoir) {
    try {
      const p = await this.api.creerPlan(d.id);
      this.notifier.ok(p.alerte ?? `Ton plan pour ${d.matiere.intitule} est prêt.`);
      await this.charger();
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
}
