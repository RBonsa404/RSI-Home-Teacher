/* Fichier généré par Revision_Internet_Extranet/exporter_plateforme.cjs : ne pas modifier à la main. */
// @ts-nocheck
/* Outils communs : nombres, hasard, échappement, rendu des fiches */
const U = {
  esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  // Format français : espaces de milliers, virgule décimale, 2 décimales au plus
  n(x, d = 2) {
    if (x === null || x === undefined || isNaN(x)) return '';
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return r.toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/ | /g, ' ');
  },
  fcfa(x) { return U.n(Math.round(x), 0) + ' FCFA'; },
  parse(s) {
    if (s === null || s === undefined) return NaN;
    const t = String(s).replace(/[\s  ]/g, '').replace(/fcfa|mbit\/s|h-p|j-p|jours?|m$/gi, '').replace(',', '.');
    if (t === '') return NaN;
    return Number(t);
  },
  rnd(a, b, pas = 1) { const k = Math.floor((b - a) / pas); return +(a + pas * Math.floor(Math.random() * (k + 1))).toFixed(4); },
  pick(t) { return t[Math.floor(Math.random() * t.length)]; },
  shuffle(t) { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim(); },
  proche(rep, a, tol) {
    const x = U.parse(rep); if (isNaN(x)) return false;
    const t = Math.max(tol || 0, Math.abs(a) * 0.001, 1e-9);
    return Math.abs(x - a) <= t + 1e-9;
  },
  inline(s) {
    return U.esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
  },
  // Rendu minimal des fiches : titres, listes, tableaux, citations, formules
  md(src) {
    const L = String(src).replace(/\r/g, '').split('\n');
    let h = '', i = 0;
    const flushP = buf => buf.length ? '<p>' + buf.map(U.inline).join(' ') + '</p>' : '';
    let p = [];
    while (i < L.length) {
      const l = L[i];
      const t = l.trim();
      if (!t) { h += flushP(p); p = []; i++; continue; }
      if (t.startsWith('### ')) { h += flushP(p); p = []; h += '<h3>' + U.inline(t.slice(4)) + '</h3>'; i++; continue; }
      if (t.startsWith('## ')) { h += flushP(p); p = []; h += '<h2>' + U.inline(t.slice(3)) + '</h2>'; i++; continue; }
      if (t.startsWith('$$')) { h += flushP(p); p = []; h += '<div class="formule">' + U.esc(t.slice(2).trim()) + '</div>'; i++; continue; }
      if (t.startsWith('>')) {
        h += flushP(p); p = [];
        const q = [];
        while (i < L.length && L[i].trim().startsWith('>')) { q.push(L[i].trim().replace(/^>\s?/, '')); i++; }
        h += '<blockquote>' + q.map(x => '<p>' + U.inline(x) + '</p>').join('') + '</blockquote>';
        continue;
      }
      if (t.startsWith('|')) {
        h += flushP(p); p = [];
        const rows = [];
        while (i < L.length && L[i].trim().startsWith('|')) { rows.push(L[i].trim()); i++; }
        const cells = r => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
        let th = cells(rows[0]);
        const body = rows.slice(1).filter(r => !/^\|(\s*:?-+:?\s*\|)+$/.test(r));
        h += '<div class="tw"><table><thead><tr>' + th.map(c => '<th>' + U.inline(c) + '</th>').join('') + '</tr></thead><tbody>' +
          body.map(r => '<tr>' + cells(r).map(c => '<td>' + U.inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
        continue;
      }
      if (/^[-•] /.test(t)) {
        h += flushP(p); p = [];
        const it = [];
        while (i < L.length && /^\s*[-•] /.test(L[i])) { it.push(L[i].trim().slice(2)); i++; }
        h += '<ul>' + it.map(x => '<li>' + U.inline(x) + '</li>').join('') + '</ul>';
        continue;
      }
      if (/^\d+\. /.test(t)) {
        h += flushP(p); p = [];
        const it = [];
        while (i < L.length && /^\s*\d+\. /.test(L[i])) { it.push(L[i].trim().replace(/^\d+\. /, '')); i++; }
        h += '<ol>' + it.map(x => '<li>' + U.inline(x) + '</li>').join('') + '</ol>';
        continue;
      }
      p.push(t); i++;
    }
    h += flushP(p);
    return h;
  },
};

/* Labo de calcul : générateurs d'exercices chiffrés avec correction pas à pas */
const N = U.n, F = U.fcfa;

const LABO = [
  {
    id: 'bp', titre: 'Bande passante requise', slide: 28, ic: 'Σ',
    desc: 'B = Σ (N × D × T), puis marge de sécurité.',
    methode: ["Faire un tableau : catégorie | N | D | T | N × D × T.", "Convertir les pourcentages : 25 % = 0,25.", "Additionner les lignes : B requise.", "Appliquer la marge : B × (1 + M).", "Conclure avec une capacité standard (100 Mbit/s, 1 Gbit/s, 10 Gbit/s)."],
    gen() {
      const n1 = U.rnd(30, 120, 5), d1 = U.pick([0.5, 1, 1.5, 2]), t1 = U.pick([0.2, 0.25, 0.3, 0.4]);
      const n2 = U.rnd(5, 30, 1), d2 = U.pick([5, 8, 10, 15, 20]), t2 = U.pick([0.5, 0.6, 0.7]);
      const m = U.pick([0.2, 0.25, 0.3]);
      const b1 = n1 * d1 * t1, b2 = n2 * d2 * t2, b = b1 + b2, bd = b * (1 + m);
      return {
        enonce: `Une entreprise compte <b>${n1} utilisateurs bureautiques</b> à <b>${N(d1)} Mbit/s</b> (simultanéité <b>${N(t1 * 100)} %</b>) et <b>${n2} utilisateurs multimédias</b> à <b>${N(d2)} Mbit/s</b> (simultanéité <b>${N(t2 * 100)} %</b>). Marge de sécurité : <b>${N(m * 100)} %</b>.`,
        champs: [{ l: 'Bande passante requise', a: b, tol: 0.05, u: 'Mbit/s' }, { l: 'Débit de dimensionnement', a: bd, tol: 0.05, u: 'Mbit/s' }],
        etapes: [`Bureautique : ${n1} × ${N(d1)} × ${N(t1)} = ${N(b1)} Mbit/s`, `Multimédia : ${n2} × ${N(d2)} × ${N(t2)} = ${N(b2)} Mbit/s`, `B requise = ${N(b1)} + ${N(b2)} = ${N(b)} Mbit/s`, `B dim = ${N(b)} × ${N(1 + m)} = ${N(bd)} Mbit/s`, `Les multimédias (${N(n2 / (n1 + n2) * 100, 0)} % des utilisateurs) font ${N(b2 / b * 100, 0)} % du trafic : c'est Pareto.`, `Conclusion : une liaison de ${bd < 100 ? '100 Mbit/s suffirait, mais on pose au moins du 1 Gbit/s pour l\'évolution' : bd < 1000 ? '1 Gbit/s convient (' + N(bd / 10, 0) + ' % d\'occupation)' : '10 Gbit/s est nécessaire'}.`],
      };
    },
  },
  {
    id: 'rocade', titre: 'Dimensionner une rocade', slide: 29, ic: '↕',
    desc: 'B dim = B pointe × (1 + M), et taux d\'occupation.',
    methode: ["Repérer le trafic de pointe (déjà agrégé).", "Appliquer (1 + M), jamais « + M ».", "Calculer le taux d'occupation : B dim ÷ capacité × 100.", "Conclure : au-delà de 70 à 80 % d'occupation, prendre la capacité supérieure."],
    gen() {
      const p = U.rnd(200, 950, 10), m = U.pick([0.2, 0.25, 0.3, 0.4]);
      const bd = p * (1 + m), occ = bd / 1000 * 100;
      return {
        enonce: `Le trafic de pointe mesuré sur la rocade d'un étage est de <b>${N(p)} Mbit/s</b>. On retient une marge de <b>${N(m * 100)} %</b>. La liaison actuelle est en <b>1 Gbit/s</b>.`,
        champs: [{ l: 'B dimensionnée', a: bd, tol: 0.5, u: 'Mbit/s' }, { l: "Taux d'occupation du lien 1 Gbit/s", a: occ, tol: 0.5, u: '%' }],
        etapes: [`B dim = ${N(p)} × (1 + ${N(m)}) = ${N(p)} × ${N(1 + m)} = ${N(bd)} Mbit/s`, `Occupation = ${N(bd)} ÷ 1 000 × 100 = ${N(occ, 1)} %`, occ > 100 ? 'Conclusion : 1 Gbit/s est insuffisant, il faut passer à 10 Gbit/s (fibre ou Cat 6A).' : occ > 75 ? 'Conclusion : 1 Gbit/s pourrait convenir, mais sans réserve pour la croissance : une capacité supérieure est préférable (comme dans l\'exemple de la slide 29).' : 'Conclusion : 1 Gbit/s convient et laisse une marge pour l\'évolution.'],
      };
    },
  },
  {
    id: 'hp', titre: 'Heures-personnes et jours-personnes', slide: 45, ic: 'h-p',
    desc: 'h-p = personnes × heures ; j-p = h-p ÷ 8.',
    methode: ["Multiplier le nombre de personnes par les heures travaillées par personne.", "Pour passer en jours-personnes : diviser par 8 (convention du cours).", "Toujours écrire l'unité : h-p ou j-p."],
    gen() {
      const p = U.rnd(2, 6), h = U.rnd(3, 9), j = U.rnd(2, 6);
      const hp = p * h * j;
      return {
        enonce: `<b>${p} techniciens</b> travaillent <b>${h} h par jour</b> pendant <b>${j} jours</b>.`,
        champs: [{ l: 'Charge réalisée', a: hp, tol: 0.01, u: 'h-p' }, { l: 'En jours-personnes', a: hp / 8, tol: 0.01, u: 'j-p' }],
        etapes: [`h-p = ${p} × ${h} × ${j} = ${hp} h-p`, `j-p = ${hp} ÷ 8 = ${N(hp / 8)} j-p`],
      };
    },
  },
  {
    id: 'duree', titre: 'Durée théorique', slide: 46, ic: '⏱',
    desc: 'Durée = charge ÷ (personnes × heures productives).',
    methode: ["Si la charge est en j-p, la convertir en h-p (× 8).", "Capacité de l'équipe = personnes × heures productives par jour.", "Durée = charge ÷ capacité.", "Arrondir les jours ouvrés à l'entier supérieur.", "Rappeler que la formule suppose un travail parallélisable."],
    gen() {
      const enJp = Math.random() < 0.3;
      const c = U.rnd(30, 200, 2), p = U.rnd(2, 5), h = U.pick([6, 6.5, 7, 8]);
      const chp = enJp ? c * 8 : c;
      const cap = p * h, d = chp / cap;
      return {
        enonce: `Une activité représente <b>${enJp ? N(c) + ' j-p' : N(c) + ' h-p'}</b>. L'équipe compte <b>${p} techniciens</b> à <b>${N(h)} h productives par jour</b> chacun.`,
        champs: [{ l: 'Durée théorique', a: d, tol: 0.01, u: 'jours' }, { l: 'Jours ouvrés à annoncer', a: Math.ceil(d - 1e-9), tol: 0, u: 'jours' }],
        etapes: [enJp ? `Charge = ${N(c)} × 8 = ${N(chp)} h-p` : `Charge = ${N(chp)} h-p`, `Capacité = ${p} × ${N(h)} = ${N(cap)} h-p/jour`, `Durée = ${N(chp)} ÷ ${N(cap)} = ${N(d)} jours`, `On annonce ${Math.ceil(d - 1e-9)} jours ouvrés (arrondi supérieur).`],
      };
    },
  },
  {
    id: 'cablage', titre: 'Chantier de câblage complet', slide: 49, ic: '⌁',
    desc: "Longueur, coût, tirage, terminaison, tests, charge, j-p, durée : l'exemple des 40 points.",
    methode: ["Longueur = points × longueur moyenne.", "Coût câble = longueur × prix au mètre.", "Tirage = longueur ÷ 300 × métrique (10 à 12 h-p).", "Terminaison = points × 0,5 h-p (2 extrémités × 15 min).", "Tests = points × 5 ÷ 60 (minutes → heures).", "Charge totale = tirage + terminaison + tests ; j-p = ÷ 8 ; durée = ÷ (techniciens × 8)."],
    gen() {
      const pts = U.rnd(20, 120, 2), lm = U.rnd(22, 45), px = U.pick([300, 350, 400, 450, 500]), met = U.pick([10, 11, 12]), t = U.pick([2, 3, 4]);
      const L = pts * lm, cout = L * px, tir = L / 300 * met, ter = pts * 0.5, tst = pts * 5 / 60, tot = tir + ter + tst, jp = tot / 8, d = tot / (t * 8);
      return {
        enonce: `<b>${pts} points</b> réseau, longueur moyenne <b>${lm} m</b> par point, câble à <b>${px} FCFA/m</b>. Métrique de tirage : <b>${met} h-p pour 300 m</b>. Terminaison : 15 min par prise (2 extrémités par point). Test : 5 min par lien. Équipe : <b>${t} techniciens à 8 h</b>.`,
        champs: [
          { l: 'Longueur de câble', a: L, tol: 0.5, u: 'm' },
          { l: 'Coût du câble', a: cout, tol: 1, u: 'FCFA' },
          { l: 'Charge de tirage', a: tir, tol: 0.05, u: 'h-p' },
          { l: 'Charge de terminaison', a: ter, tol: 0.01, u: 'h-p' },
          { l: 'Charge de tests', a: tst, tol: 0.02, u: 'h-p' },
          { l: 'Charge totale', a: tot, tol: 0.1, u: 'h-p' },
          { l: 'Jours-personnes', a: jp, tol: 0.02, u: 'j-p' },
          { l: 'Durée théorique', a: d, tol: 0.02, u: 'jours' },
        ],
        etapes: [`L = ${pts} × ${lm} = ${N(L)} m`, `Coût = ${N(L)} × ${px} = ${F(cout)}`, `Tirage = ${N(L)} ÷ 300 × ${met} = ${N(tir)} h-p`, `Terminaison = ${pts} × 0,5 = ${N(ter)} h-p`, `Tests = ${pts} × 5 ÷ 60 = ${N(tst)} h-p`, `Total = ${N(tir)} + ${N(ter)} + ${N(tst)} = ${N(tot)} h-p`, `j-p = ${N(tot)} ÷ 8 = ${N(jp)} j-p`, `Durée = ${N(tot)} ÷ (${t} × 8) = ${N(d)} jours, soit ${Math.ceil(d - 1e-9)} jours ouvrés`],
      };
    },
  },
  {
    id: 'budget', titre: 'Budget, réserve et budget prévisionnel', slide: 52, ic: 'F',
    desc: 'Coût de base, réserve, budget prévisionnel.',
    methode: ["Additionner tous les postes : coût de base.", "Réserve = base × taux (10 % = 0,10).", "Budget = base + réserve.", "Rappeler que le taux est une hypothèse justifiée par les risques."],
    gen() {
      const postes = U.shuffle([['Câblage, prises et accessoires', 800, 2600], ['Commutateurs', 600, 2000], ['Serveur et onduleur', 900, 3000], ['Licences et logiciels', 200, 900], ['Prestations et certification', 300, 1000], ['Main-d\'œuvre', 300, 1200], ['Formation et documentation', 100, 400], ['Transport et logistique', 80, 300]]).slice(0, U.rnd(4, 6));
      const vals = postes.map(p => [p[0], U.rnd(p[1], p[2], 50) * 1000]);
      const base = vals.reduce((s, v) => s + v[1], 0), tx = U.pick([0.05, 0.08, 0.1, 0.12, 0.15]);
      return {
        enonce: 'Postes du projet :<ul>' + vals.map(v => `<li>${v[0]} : <b>${F(v[1])}</b></li>`).join('') + `</ul>Réserve pour aléas : <b>${N(tx * 100)} %</b>.`,
        champs: [{ l: 'Coût de base', a: base, tol: 1, u: 'FCFA' }, { l: 'Réserve', a: base * tx, tol: 1, u: 'FCFA' }, { l: 'Budget prévisionnel', a: base * (1 + tx), tol: 1, u: 'FCFA' }],
        etapes: [`Base = ${vals.map(v => N(v[1], 0)).join(' + ')} = ${F(base)}`, `Réserve = ${N(base, 0)} × ${N(tx)} = ${F(base * tx)}`, `Budget = ${N(base, 0)} + ${N(base * tx, 0)} = ${F(base * (1 + tx))}`],
      };
    },
  },
  {
    id: 'tco', titre: 'TCO sur N années', slide: 53, ic: 'Σ₅',
    desc: 'TCO = coûts initiaux + N × coûts récurrents.',
    methode: ["Additionner les coûts récurrents annuels (exploitation + maintenance + énergie…).", "Multiplier par le nombre d'années.", "Ajouter le coût initial (budget, réserve incluse).", "Écrire les hypothèses : coûts constants, sans inflation ni remplacement majeur."],
    gen() {
      const ini = U.rnd(1500, 9000, 100) * 1000, a = U.rnd(150, 500, 10) * 1000, b = U.rnd(100, 400, 10) * 1000, n = U.pick([3, 4, 5]);
      const an = a + b;
      return {
        enonce: `Coût initial : <b>${F(ini)}</b>. Coûts d'exploitation : <b>${F(a)}/an</b>. Maintenance : <b>${F(b)}/an</b>. Période : <b>${n} ans</b>.`,
        champs: [{ l: 'Coût récurrent annuel', a: an, tol: 1, u: 'FCFA/an' }, { l: `Récurrents sur ${n} ans`, a: an * n, tol: 1, u: 'FCFA' }, { l: `TCO sur ${n} ans`, a: ini + an * n, tol: 1, u: 'FCFA' }],
        etapes: [`Annuel = ${N(a, 0)} + ${N(b, 0)} = ${F(an)}`, `Sur ${n} ans = ${n} × ${N(an, 0)} = ${F(an * n)}`, `TCO = ${N(ini, 0)} + ${N(an * n, 0)} = ${F(ini + an * n)}`],
      };
    },
  },
  {
    id: 'ajust', titre: 'Charge ajustée avec réserve', slide: 60, ic: '+%',
    desc: "Exercice 3 du cours : réserve sur une charge, conversion en j-p.",
    methode: ["Réserve = charge × taux.", "Charge ajustée = charge + réserve (ou charge × (1 + taux)).", "j-p = charge ajustée ÷ 8."],
    gen() {
      const c = U.rnd(24, 160, 4), tx = U.pick([0.1, 0.12, 0.15, 0.2, 0.25]);
      const r = c * tx, ca = c + r;
      return {
        enonce: `Charge estimée : <b>${c} h-p</b>. Réserve pour aléas : <b>${N(tx * 100)} %</b>.`,
        champs: [{ l: 'Réserve', a: r, tol: 0.01, u: 'h-p' }, { l: 'Charge ajustée', a: ca, tol: 0.01, u: 'h-p' }, { l: 'Jours-personnes', a: ca / 8, tol: 0.01, u: 'j-p' }],
        etapes: [`Réserve = ${c} × ${N(tx)} = ${N(r)} h-p`, `Charge = ${c} + ${N(r)} = ${N(ca)} h-p`, `j-p = ${N(ca)} ÷ 8 = ${N(ca / 8)} j-p`],
      };
    },
  },
  {
    id: 'inverse', titre: 'Calculs à l\'envers', slide: 52, ic: '⇄',
    desc: "Retrouver la base à partir du budget, ou la pointe à partir du débit dimensionné.",
    methode: ["Écrire la formule dans le sens normal : Budget = Base × (1 + t).", "Isoler l'inconnue : Base = Budget ÷ (1 + t).", "Vérifier en refaisant le calcul dans le bon sens."],
    gen() {
      if (Math.random() < 0.5) {
        const base = U.rnd(2000, 9000, 100) * 1000, t = U.pick([0.08, 0.1, 0.12, 0.15]);
        const b = base * (1 + t);
        return { enonce: `Un budget prévisionnel de <b>${F(b)}</b> inclut une réserve de <b>${N(t * 100)} %</b>. Retrouve le coût de base et la réserve.`, champs: [{ l: 'Coût de base', a: base, tol: 1, u: 'FCFA' }, { l: 'Réserve', a: b - base, tol: 1, u: 'FCFA' }], etapes: [`Base = ${N(b, 0)} ÷ ${N(1 + t)} = ${F(base)}`, `Réserve = ${N(b, 0)} − ${N(base, 0)} = ${F(b - base)}`, `Vérification : ${N(base, 0)} × ${N(t)} = ${N(base * t, 0)}`] };
      }
      const p = U.rnd(100, 900, 10), m = U.pick([0.2, 0.25, 0.3]);
      return { enonce: `Après une marge de <b>${N(m * 100)} %</b>, le débit de dimensionnement vaut <b>${N(p * (1 + m))} Mbit/s</b>. Quel était le trafic de pointe ?`, champs: [{ l: 'Trafic de pointe', a: p, tol: 0.05, u: 'Mbit/s' }], etapes: [`B pointe = ${N(p * (1 + m))} ÷ ${N(1 + m)} = ${N(p)} Mbit/s`] };
    },
  },
  {
    id: 'planning', titre: 'Délai et chemin critique', slide: 54, ic: '⇶',
    desc: 'Placer des tâches dépendantes dans le temps, trouver le délai et la marge.',
    methode: ["Pour chaque tâche : début au plus tôt = fin la plus tardive de ses prédécesseurs.", "Fin = début + durée.", "Délai du projet = la fin la plus tardive.", "Chemin critique = la chaîne qui donne ce délai ; une tâche hors de cette chaîne a de la marge.", "Ne jamais additionner toutes les durées : les tâches parallèles se chevauchent."],
    gen() {
      const d = { A: U.rnd(1, 3), B: U.rnd(2, 4), C: U.rnd(3, 7), D: U.rnd(2, 6), E: U.rnd(2, 5), F: U.rnd(1, 3) };
      const dep = { A: [], B: ['A'], C: ['B'], D: ['B'], E: ['D'], F: ['C', 'E'] };
      const noms = { A: 'Audit', B: 'Conception', C: 'Câblage', D: 'Serveur AD/DNS', E: 'Portail Intranet', F: 'Recette' };
      const deb = {}, fin = {};
      for (const k of 'ABCDEF') { deb[k] = Math.max(0, ...dep[k].map(x => fin[x])); fin[k] = deb[k] + d[k]; }
      const crit = fin.C > fin.E ? 'C' : 'E';
      const autre = crit === 'C' ? 'E' : 'C';
      const marge = Math.abs(fin.C - fin.E);
      const tab = '<div class="tw"><table><tr><th>Tâche</th><th>Durée</th><th>Dépend de</th></tr>' + Object.keys(d).map(k => `<tr><td>${k} ${noms[k]}</td><td>${d[k]} j</td><td>${dep[k].join(' + ') || 'aucune'}</td></tr>`).join('') + '</table></div>';
      return {
        enonce: 'Calcule le délai du projet et la marge de la branche non critique.' + tab,
        champs: [{ l: 'Délai total', a: fin.F, tol: 0, u: 'jours' }, { l: 'Somme brute des durées (pour comparer)', a: Object.values(d).reduce((a, b) => a + b, 0), tol: 0, u: 'jours' }, { l: `Marge de la branche ${marge === 0 ? 'C ou E' : autre === 'C' ? 'C (Câblage)' : 'D-E (Serveur, Portail)'}`, a: marge, tol: 0, u: 'jours' }],
        etapes: Object.keys(d).map(k => `${k} : début ${deb[k]}, fin ${fin[k]}${dep[k].length > 1 ? ' (attend ' + dep[k].join(' et ') + ')' : ''}`).concat([`Délai = fin de F = ${fin.F} jours`, marge === 0 ? 'Les deux branches sont critiques (aucune marge).' : `Chemin critique : A → B → ${crit === 'C' ? 'C' : 'D → E'} → F ; l'autre branche a ${marge} jour(s) de marge.`]),
      };
    },
  },
  {
    id: 'norme', titre: 'Règles de pose chiffrées', slide: 30, ic: '⌀',
    desc: 'Rayon de courbure, canal 90 + 10 m, réserve de longueur.',
    methode: ["Rayon minimum = 4 × diamètre.", "Lien permanent ≤ 90 m, cordons ≤ 10 m, canal ≤ 100 m.", "Si le lien dépasse 90 m : déplacer la baie ou ajouter un sous-répartiteur."],
    gen() {
      const dia = U.pick([5.5, 6, 6.5, 7, 7.2, 7.5, 8]), lp = U.rnd(60, 98), co = U.rnd(3, 12);
      return {
        enonce: `Câble Cat 6A de diamètre <b>${N(dia)} mm</b>. Un lien permanent mesure <b>${lp} m</b> et les cordons totalisent <b>${co} m</b>.`,
        champs: [{ l: 'Rayon de courbure minimum', a: 4 * dia, tol: 0.01, u: 'mm' }, { l: 'Longueur du canal', a: lp + co, tol: 0, u: 'm' }, { l: 'Dépassement du canal (0 si conforme)', a: Math.max(0, lp + co - 100), tol: 0, u: 'm' }],
        etapes: [`Rayon = 4 × ${N(dia)} = ${N(4 * dia)} mm`, `Canal = ${lp} + ${co} = ${lp + co} m`, lp > 90 ? `Lien permanent de ${lp} m > 90 m : non conforme, même si le canal ${lp + co <= 100 ? 'tient sous 100 m' : 'dépasse aussi 100 m'}.` : lp + co > 100 ? `Canal de ${lp + co} m > 100 m : raccourcir les cordons.` : 'Conforme : lien ≤ 90 m et canal ≤ 100 m.'],
      };
    },
  },
  {
    id: 'synthese', titre: 'Exercice de synthèse (type devoir)', slide: 61, ic: '★',
    desc: 'Budget initial, réserve, récurrents et TCO : le format de la slide 61.',
    methode: ["1. Coût de base = somme des coûts initiaux.", "2. Réserve = base × taux.", "3. Budget initial = base + réserve.", "4. Récurrents sur N ans = N × coût annuel.", "5. TCO = budget initial + récurrents.", "6. Hypothèses : coûts constants, pas d'inflation, réserve incluse."],
    gen() {
      const v = { 'Câblage': U.rnd(900, 2200, 50) * 1000, 'Équipements actifs': U.rnd(1000, 2600, 50) * 1000, 'Licences': U.rnd(200, 800, 50) * 1000, 'Prestations': U.rnd(300, 900, 50) * 1000, 'Formation': U.rnd(100, 400, 50) * 1000 };
      const rec = U.rnd(250, 700, 10) * 1000, tx = U.pick([0.08, 0.1, 0.12, 0.15]), n = U.pick([3, 4, 5]);
      const base = Object.values(v).reduce((a, b) => a + b, 0), res = base * tx, bud = base + res;
      return {
        enonce: 'Données :<ul>' + Object.entries(v).map(([k, x]) => `<li>${k} : <b>${F(x)}</b></li>`).join('') + `<li>Coûts récurrents : <b>${F(rec)}/an</b></li><li>Réserve : <b>${N(tx * 100)} %</b> des coûts initiaux</li></ul>Calcule le TCO simplifié sur <b>${n} ans</b>.`,
        champs: [{ l: '1. Coût de base', a: base, tol: 1, u: 'FCFA' }, { l: '2. Réserve', a: res, tol: 1, u: 'FCFA' }, { l: '3. Budget initial', a: bud, tol: 1, u: 'FCFA' }, { l: `4. Récurrents sur ${n} ans`, a: rec * n, tol: 1, u: 'FCFA' }, { l: `5. TCO sur ${n} ans`, a: bud + rec * n, tol: 1, u: 'FCFA' }],
        etapes: [`Base = ${Object.values(v).map(x => N(x, 0)).join(' + ')} = ${F(base)}`, `Réserve = ${N(base, 0)} × ${N(tx)} = ${F(res)}`, `Budget = ${N(base, 0)} + ${N(res, 0)} = ${F(bud)}`, `Récurrents = ${n} × ${N(rec, 0)} = ${F(rec * n)}`, `TCO = ${N(bud, 0)} + ${N(rec * n, 0)} = ${F(bud + rec * n)}`, 'Hypothèses : coûts annuels constants, sans inflation ni remplacement majeur, réserve incluse dans le budget initial.'],
      };
    },
  },
];

/* ================================================================ Simulateur du TD WENDPENGA */
const TD_DEFAUT = {
  etages: [
    { nom: 'RDC', pieces: [['Direction générale', 2], ['Gestion / comptabilité', 4], ['Bureau commercial', 4], ['Bureau administratif', 4], ['Hall / accueil', 2], ['Salle de réunion', 1], ['Salle de formation', 10]], cam: 6, ap: 3, imp: 2, aut: 2 },
    { nom: 'R+1', pieces: [['Bureau projets', 4], ['Ressources humaines', 3], ['Bureau achats', 3], ['Salle de réunion', 1], ['Espace de travail 1', 6], ['Bureau finance', 4], ['Espace de travail 2', 6]], cam: 4, ap: 2, imp: 1, aut: 1 },
    { nom: 'R+2', pieces: [['Bureau études', 4], ['Bureau direction', 2], ['Bureau coordination', 3], ['Salle polyvalente', 2], ['Bureau services', 4], ['Espace de travail', 6], ['Bureau opérations', 4]], cam: 4, ap: 2, imp: 1, aut: 1 },
  ],
  p: {
    marge: 20, longMoy: 30, chutes: 10, tech: 3, hProd: 7, tauxH: 6000, tauxCP: 12500, reserve: 10, annees: 5, livraison: 10,
    pxCable: 450, pxPrise: 5000, pxPanneau: 90000, pxPasse: 12000, pxCordon: 4500, pxBaie42: 750000, pxBaie24: 400000,
    pxSwitch: 1250000, pxCoeur: 2500000, pxParefeu: 1200000, pxOnd3: 1100000, pxOnd2: 750000, pxFibreM: 1500, pxTiroir: 150000, pxSfp: 60000,
    pxChemin: 7000, pxGoulotte: 3500, pxAccBaie: 150000, pxCertif: 250000, pxKwh: 120,
  },
};

function calculTD(cfg) {
  const p = cfg.p, mg = p.marge / 100;
  const et = cfg.etages.map((e, i) => {
    const postes = e.pieces.reduce((s, x) => s + (+x[1] || 0), 0);
    const pp = postes * 2;
    const points = pp + (+e.cam || 0) + (+e.ap || 0) + (+e.imp || 0) + (+e.aut || 0);
    const cap = Math.ceil(points * (1 + mg));
    const panneaux = Math.ceil(cap / 24), switches = Math.ceil(cap / 48);
    const rdc = i === 0;
    const U_ = panneaux * 2 + switches + 1 /*tiroir optique*/ + (rdc ? 3 /*onduleur 3 kVA*/ + 1 /*cœur*/ + 1 /*pare-feu*/ + 2 /*NVR*/ : 2) + 4 /*réserve*/;
    const baie = U_ > 22 || rdc ? 42 : 24;
    return { nom: e.nom, postes, pp, cam: +e.cam || 0, ap: +e.ap || 0, imp: +e.imp || 0, aut: +e.aut || 0, points, cap, panneaux, switches, U: U_, baie, pieces: e.pieces.length };
  });
  const T = k => et.reduce((s, e) => s + e[k], 0);
  const tot = { postes: T('postes'), pp: T('pp'), cam: T('cam'), ap: T('ap'), imp: T('imp'), aut: T('aut'), points: T('points'), cap: T('cap'), panneaux: T('panneaux'), switches: T('switches'), pieces: T('pieces') };
  const L = tot.points * p.longMoy * (1 + p.chutes / 100);
  const boites = Math.ceil(L / 305);
  const liaisons = (et.length - 1) * 2; // 2 rocades fibre par étage desservi depuis le RDC
  const fibreM = et.slice(1).reduce((s, e, i) => s + 2 * ((i + 1) * 3.5 + 10), 0);
  const chemin = et.length * 30, goulotte = tot.pieces * 12;
  const b42 = et.filter(e => e.baie === 42).length, b24 = et.length - b42;
  const ond3 = 1, ond2 = et.length - 1;

  // Devis
  const L1 = (des, q, u, pu, cat) => ({ des, q, u, pu, m: q * pu, cat });
  const mat = [
    L1('Câble Cat 6A U/FTP (boîtes de 305 m)', boites * 305, 'm', p.pxCable, 'passif'),
    L1('Prises RJ45 Cat 6A (noyau + plastron)', tot.points, 'u', p.pxPrise, 'passif'),
    L1('Chemins de câbles (couloirs)', chemin, 'm', p.pxChemin, 'passif'),
    L1('Goulottes et fixations (bureaux)', goulotte, 'm', p.pxGoulotte, 'passif'),
    L1('Baies 42U', b42, 'u', p.pxBaie42, 'passif'),
    L1('Baies 24U', b24, 'u', p.pxBaie24, 'passif'),
    L1('Panneaux de brassage 24 ports Cat 6A', tot.panneaux, 'u', p.pxPanneau, 'passif'),
    L1('Passe-câbles 1U', tot.panneaux, 'u', p.pxPasse, 'passif'),
    L1('Cordons de brassage (baie + poste)', tot.points, 'paires', p.pxCordon, 'passif'),
    L1('Fibre OM4 (rocades)', Math.ceil(fibreM), 'm', p.pxFibreM, 'passif'),
    L1('Tiroirs optiques + connectique', et.length, 'u', p.pxTiroir, 'passif'),
    L1('Accessoires de baie (terre, PDU, étiquetage)', et.length, 'u', p.pxAccBaie, 'passif'),
    L1('Switches d\'accès 48 ports PoE+ manageables', tot.switches, 'u', p.pxSwitch, 'actif'),
    L1('Switch cœur niveau 3 (ports SFP+ 10G)', 1, 'u', p.pxCoeur, 'actif'),
    L1('Modules SFP+ 10G', liaisons * 2, 'u', p.pxSfp, 'actif'),
    L1('Pare-feu / routeur', 1, 'u', p.pxParefeu, 'actif'),
    L1('Onduleur rack 3 kVA (RDC)', ond3, 'u', p.pxOnd3, 'actif'),
    L1('Onduleurs rack 2 kVA (étages)', ond2, 'u', p.pxOnd2, 'actif'),
  ];
  // Charges (métriques du cours + hypothèses)
  const ch = {
    etudes: 24,
    chemins: (chemin + goulotte) * 0.3,
    tirage: L / 300 * 11,
    term: tot.points * 0.5,
    baies: et.length * 8 + tot.points * 0.1 + liaisons * 4,
    config: tot.switches * 4 + 12,
    tests: tot.points * 5 / 60 + liaisons * 0.5,
    doc: tot.points * 0.05 + 8,
    form: 8,
  };
  const moTech = (ch.chemins + ch.tirage + ch.term + ch.baies + ch.config + ch.tests + ch.doc + ch.form);
  const mo = [
    L1('Études détaillées et pilotage (chef de projet)', Math.round(ch.etudes + 16), 'h-p', p.tauxCP, 'mo'),
    L1('Main-d\'œuvre d\'installation et configuration', Math.round(moTech), 'h-p', p.tauxH, 'mo'),
    L1('Certification (location certificateur, rapports)', 1, 'forfait', p.pxCertif, 'mo'),
  ];
  const sousMat = mat.reduce((s, l) => s + l.m, 0);
  const transport = L1('Transport, logistique et consommables (3 % du matériel)', 1, 'forfait', Math.round(sousMat * 0.03), 'divers');
  const lignes = mat.concat(mo, [transport]);
  const base = lignes.reduce((s, l) => s + l.m, 0);
  const reserve = base * p.reserve / 100, budget = base + reserve;
  const passif = mat.filter(l => l.cat === 'passif').reduce((s, l) => s + l.m, 0);
  const actif = mat.filter(l => l.cat === 'actif').reduce((s, l) => s + l.m, 0);
  const moM = mo.reduce((s, l) => s + l.m, 0);
  // Ratio comparable au « coût par point » du cours : câblage horizontal seul (hors baies, rocades et actifs)
  const horiz = mat.filter(l => l.cat === 'passif' && !/Baies|Fibre|Tiroirs|Accessoires de baie/.test(l.des)).reduce((s, l) => s + l.m, 0);
  const moHoriz = (ch.chemins + ch.tirage + ch.term + ch.tests) * p.tauxH;
  const ratio = (horiz + moHoriz + p.pxCertif) / tot.points;

  // OPEX annuel
  const W = tot.switches * 60 + 80 + 40 + 60 + (tot.postes) * 4.5 + tot.cam * 7 + tot.ap * 12;
  const kwh = W * 1.1 / 1000 * 8760;
  const opex = [
    ['Énergie des équipements actifs (' + N(W, 0) + ' W, ' + N(kwh, 0) + ' kWh/an à ' + p.pxKwh + ' FCFA)', kwh * p.pxKwh],
    ['Contrat de maintenance (8 % des équipements actifs)', actif * 0.08],
    ['Provision batteries d\'onduleurs (remplacement tous les 4 ans)', (p.pxOnd3 + ond2 * p.pxOnd2) * 0.35 / 4],
    ['Consommables (cordons, petites pièces)', 100000],
  ];
  const opexAn = opex.reduce((s, o) => s + o[1], 0);
  const tco = budget + p.annees * opexAn;

  // Planning
  const eq = p.tech * p.hProd;
  const tache = (id, nom, charge, dur, dep, att = false) => ({ id, nom, charge, dur: Math.max(1, Math.ceil(dur - 1e-9)), dep, att });
  const pl = [
    tache('A', 'Études détaillées, relevés, plans', ch.etudes, ch.etudes / p.hProd, []),
    tache('B', 'Approvisionnement (attente livraison)', 8, p.livraison, ['A'], true),
    tache('C', 'Pose des chemins de câbles et goulottes', ch.chemins, ch.chemins / eq, ['A']),
    tache('D', 'Tirage du câblage horizontal', ch.tirage, ch.tirage / eq, ['B', 'C']),
    tache('E', 'Raccordement prises et panneaux', ch.term, ch.term / eq, ['D']),
    tache('F', 'Baies, rocades fibre, brassage', ch.baies, ch.baies / eq, ['E']),
    tache('G', 'Installation et configuration des actifs (VLAN, PoE)', ch.config, ch.config / p.hProd, ['B']),
    tache('H', 'Certification, corrections, tests intégrés', ch.tests + 8, (ch.tests + 8) / (2 * p.hProd), ['F', 'G']),
    tache('I', 'Documentation, formation, réception', ch.doc + ch.form, (ch.doc + ch.form) / (2 * p.hProd), ['H']),
  ];
  const idx = {}; pl.forEach(t => idx[t.id] = t);
  pl.forEach(t => { t.deb = Math.max(0, ...t.dep.map(d => idx[d].fin)); t.fin = t.deb + t.dur; });
  const delai = Math.max(...pl.map(t => t.fin));
  // marges (calcul au plus tard)
  [...pl].reverse().forEach(t => { const succ = pl.filter(s => s.dep.includes(t.id)); t.finTard = succ.length ? Math.min(...succ.map(s => s.debTard)) : delai; t.debTard = t.finTard - t.dur; t.marge = t.debTard - t.deb; t.crit = t.marge === 0; });
  const chargeTot = pl.reduce((s, t) => s + t.charge, 0);

  return { et, tot, L, boites, liaisons, fibreM, chemin, goulotte, b42, b24, lignes, mat, mo, base, reserve, budget, passif, actif, moM, ratio, opex, opexAn, tco, pl, delai, chargeTot, ch, W };
}

export { U, LABO, TD_DEFAUT, calculTD };
