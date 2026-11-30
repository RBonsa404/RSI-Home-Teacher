import { Dialogue } from '../shared/dialogue';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api, messageErreur } from '../core/api';
import { Devoir, Matiere } from '../core/types';
import { NOMS_JOURS, dateEtHeure, heure } from '../core/format';
import { Icone } from '../shared/icone';
import { Notifier } from '../shared/toasts';

@Component({
  selector: 'ht-delegue',
  imports: [FormsModule, Icone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="page-head"><div><h2>Espace délégué</h2><p>Le calendrier que tu saisis sert à planifier les révisions de toute la promo.</p></div></div>
  <div class="grid g-main">
    <div class="grid" style="align-content:start">
      <div class="card"><h3>Calendrier des devoirs</h3>
        <div class="table-wrap" style="margin:0"><table class="t"><tr><th>Matière</th><th>Date</th><th class="hide-m">Salle</th><th></th></tr>
          @for (d of devoirs(); track d.id) {
            <tr><td><span class="dot" [style.background]="d.matiere.couleur" style="margin-right:8px"></span><b>{{ d.matiere.intitule }}</b></td>
              <td>{{ dateEtHeure(d.debut) }}@if (d.statut === 'DEPLACE') { <span class="pill-xs">déplacé</span> }</td><td class="hide-m">{{ d.salle }}</td>
              <td style="text-align:right;white-space:nowrap"><button class="iconbtn" title="Modifier" (click)="editer(d)"><ht-icone nom="pen" [taille]="16" /></button>
                <button class="iconbtn" title="Annuler" (click)="annuler(d)"><ht-icone nom="trash" [taille]="16" /></button></td></tr>
          } @empty { <tr><td colspan="4" class="muted">Aucun devoir programmé.</td></tr> }
        </table></div></div>
      <div class="card"><h3>Nouvelle matière</h3>
        <p class="muted" style="margin:0 0 12px">Ajoute-la même sans cours en ligne : tu peux ensuite programmer ses devoirs et ses créneaux.</p>
        <div class="row" style="gap:8px;flex-wrap:wrap">
          <input class="input" style="width:240px" maxlength="120" placeholder="Intitulé de la matière" [(ngModel)]="matiere.intitule">
          <input class="input" style="width:180px" maxlength="120" placeholder="Enseignant (facultatif)" [(ngModel)]="matiere.enseignant">
          <input class="input" style="width:60px;padding:4px" type="color" title="Couleur" [(ngModel)]="matiere.couleur">
          <button class="btn btn-g" [disabled]="!matiere.intitule.trim()" (click)="ajouterMatiere()"><ht-icone nom="plus" [taille]="16" /> Ajouter</button></div>
      </div>
      <div class="card"><h3>Emploi du temps de la promo</h3>
        @for (c of edt(); track c.id) {
          <div class="list-row"><span class="dot" [style.background]="c.couleur"></span><b style="flex:1;font-size:14px">{{ noms[c.jour] }} · {{ heure(c.heureDebut) }} à {{ heure(c.heureFin) }}</b>
            <span class="muted" style="font-size:13px">{{ c.type }} · {{ c.matiere }}</span><button class="iconbtn" (click)="supprimerCreneau(c.id)"><ht-icone nom="trash" [taille]="16" /></button></div>
        } @empty { <p class="muted" style="margin:0">Aucun créneau saisi.</p> }
        <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">
          <select class="input" style="width:130px" [(ngModel)]="creneau.jour">@for (j of [1, 2, 3, 4, 5, 6]; track j) { <option [ngValue]="j">{{ noms[j] }}</option> }</select>
          <input class="input" style="width:120px" type="time" [(ngModel)]="creneau.heureDebut"><input class="input" style="width:120px" type="time" [(ngModel)]="creneau.heureFin">
          <select class="input" style="width:200px" [(ngModel)]="creneau.matiereId">@for (m of matieres(); track m.id) { <option [ngValue]="m.id">{{ m.intitule }}</option> }</select>
          <select class="input" style="width:110px" [(ngModel)]="creneau.type"><option>COURS</option><option>TD</option><option>TP</option></select>
          <button class="btn btn-g" (click)="ajouterCreneau()"><ht-icone nom="plus" [taille]="16" /> Ajouter</button></div>
      </div>
    </div>
    <div class="card" style="align-self:start"><h3>{{ edition() ? 'Modifier le devoir' : 'Programmer un devoir' }}</h3>
      <div class="field"><label>Matière</label><select class="input" [(ngModel)]="form.matiereId" [disabled]="!!edition()">@for (m of matieres(); track m.id) { <option [ngValue]="m.id">{{ m.intitule }}</option> }</select></div>
      <div class="grid g2" style="gap:12px"><div class="field"><label>Date</label><input class="input" type="date" [(ngModel)]="form.date"></div>
        <div class="field"><label>Heure</label><input class="input" type="time" [(ngModel)]="form.heure"></div></div>
      <div class="grid g2" style="gap:12px"><div class="field"><label>Durée (min)</label><input class="input" type="number" min="15" max="480" [(ngModel)]="form.dureeMinutes"></div>
        <div class="field"><label>Coefficient</label><input class="input" type="number" min="1" max="10" [(ngModel)]="form.coefficient"></div></div>
      <div class="grid g2" style="gap:12px"><div class="field"><label>Type</label><select class="input" [(ngModel)]="form.type"><option value="DEVOIR">Devoir</option><option value="EXAMEN">Examen</option><option value="TP_NOTE">TP noté</option><option value="RATTRAPAGE">Rattrapage</option></select></div>
        <div class="field"><label>Salle</label><input class="input" [(ngModel)]="form.salle"></div></div>
      <div class="list-row"><span style="flex:1;font-size:14px">Prévenir toute la promo</span><span class="toggle" role="switch" [class.off]="!form.prevenirLaPromo" (click)="form.prevenirLaPromo = !form.prevenirLaPromo"></span></div>
      <button class="btn btn-p btn-block" style="margin-top:12px" (click)="enregistrer()">Enregistrer</button>
      @if (edition()) { <button class="btn btn-o btn-block" style="margin-top:8px" (click)="reinitialiser()">Annuler la modification</button> }
      <p class="help" style="margin-top:10px">Les plans de toute la promo sont recalculés dans la foulée.</p>
    </div>
  </div>`,
})
export class Delegue implements OnInit {
  private api = inject(Api);
  private notifier = inject(Notifier);
  private dialogue = inject(Dialogue);
  readonly noms = NOMS_JOURS; readonly dateEtHeure = dateEtHeure; readonly heure = heure;
  readonly devoirs = signal<Devoir[]>([]);
  readonly matieres = signal<Matiere[]>([]);
  readonly edt = signal<{ id: string; matiere: string; couleur: string; jour: number; heureDebut: string; heureFin: string; type: string }[]>([]);
  readonly edition = signal<string | null>(null);
  form = this.vide();
  matiere = { intitule: '', enseignant: '', couleur: '#1D4ED8' };
  creneau = { jour: 1, heureDebut: '08:00', heureFin: '12:00', matiereId: '', type: 'COURS' };

  async ngOnInit() { await this.charger(); }
  private vide() { return { matiereId: '', date: '', heure: '08:00', dureeMinutes: 120, coefficient: 1, type: 'DEVOIR', salle: '', prevenirLaPromo: true }; }
  private async charger() {
    try {
      const [d, m, e] = await Promise.all([this.api.devoirs(), this.api.matieres(), this.api.emploiDuTemps()]);
      this.devoirs.set(d); this.matieres.set(m); this.edt.set(e);
      if (!this.form.matiereId && m.length) this.form.matiereId = m[0].id;
      if (!this.creneau.matiereId && m.length) this.creneau.matiereId = m[0].id;
    } catch (err) { this.notifier.erreur(messageErreur(err)); }
  }
  async ajouterMatiere() {
    const intitule = this.matiere.intitule.trim();
    // code court tiré de l'intitulé, sans accents (20 caractères au plus en base)
    const code = intitule.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20);
    if (!code) return;
    try {
      const m = await this.api.ajouterMatiere({ code, intitule, couleur: this.matiere.couleur, enseignant: this.matiere.enseignant.trim() || undefined });
      this.form.matiereId = this.creneau.matiereId = m.id;
      this.matiere = { intitule: '', enseignant: '', couleur: '#1D4ED8' };
      this.notifier.ok(`Matière ajoutée : ${m.intitule}.`);
      await this.charger();
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  editer(d: Devoir) {
    const dt = new Date(d.debut);
    this.edition.set(d.id);
    this.form = { matiereId: d.matiere.id, date: d.debut.slice(0, 10), heure: `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`,
      dureeMinutes: d.dureeMinutes, coefficient: d.coefficient, type: d.type, salle: d.salle ?? '', prevenirLaPromo: true };
  }
  reinitialiser() { this.edition.set(null); this.form = this.vide(); if (this.matieres().length) this.form.matiereId = this.matieres()[0].id; }
  async enregistrer() {
    if (!this.form.date) { this.notifier.erreur('Choisis une date.'); return; }
    const debut = new Date(`${this.form.date}T${this.form.heure}:00`).toISOString();
    const corps = { ...this.form, debut };
    try {
      if (this.edition()) await this.api.modifierDevoir(this.edition()!, corps); else await this.api.programmerDevoir(corps);
      this.notifier.ok('Devoir enregistré, la promo est prévenue.');
      this.reinitialiser();
      await this.charger();
    } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async annuler(d: Devoir) {
    if (!await this.dialogue.confirmer('Annuler ce devoir ?', `Devoir de ${d.matiere.intitule} : la promo sera prévenue.`, 'Annuler le devoir')) return;
    try { await this.api.annulerDevoir(d.id); await this.charger(); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async ajouterCreneau() {
    try { await this.api.ajouterCreneau(this.creneau); await this.charger(); } catch (e) { this.notifier.erreur(messageErreur(e)); }
  }
  async supprimerCreneau(id: string) { try { await this.api.supprimerCreneau(id); await this.charger(); } catch (e) { this.notifier.erreur(messageErreur(e)); } }
}
