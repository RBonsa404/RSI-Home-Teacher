/* RSI Home Teacher · Prototype de maquette V1 (données fictives, aucune connexion au serveur) */
const LOGO = '../../08_Logo/SVG/';
const CLUB = '../../Ressources/Club/Logo_Club_Informatique_IST.png';

/* Icônes au trait (jeu Lucide, redessinées pour la maquette) */
const P = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h3M13 14h3M8 18h3"/>',
  alarm: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  trophy: '<path d="M6 9H4a2 2 0 0 1 0-4h2M18 9h2a2 2 0 0 0 0-4h-2M4 22h16M10 15v3l-2 4M14 15v3l2 4M6 3h12v7a6 6 0 0 1-12 0z"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.4 1.4 1.4 2.7 2.5 2.7z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
  quiz: '<path d="M11 6h10M11 12h10M11 18h10"/><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
  term: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  note: '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.6"/><path d="M2 6h4M2 10h4M2 14h4M2 18h4M21.4 5.6a2 2 0 0 0-3-3L13 8v3h3z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-4-6.3"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-9"/>',
  pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  play: '<path d="m6 3 14 9-14 9z"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"/>',
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M6.3 6.3l2.1 2.1M15.6 15.6l2.1 2.1M6.3 17.7l2.1-2.1M15.6 8.4l2.1-2.1"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
};
const I = (n, s = 20, extra = '') => `<svg class="ico" style="width:${s}px;height:${s}px" viewBox="0 0 24 24" ${extra}>${P[n] || ''}</svg>`;

const ring = (pct, size = 120, color = '#fff', track = 'rgba(255,255,255,.25)', label = 'prêt') => {
  const r = 44, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  return `<div class="ring-w" style="--s:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="${r}" fill="none" stroke="${track}" stroke-width="9"/>
    <circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"/></svg>
    <div class="v"><b>${pct}%</b><small>${label}</small></div></div>`;
};

/* Données fictives de la maquette */
const ME = { prenom: 'Awa', nom: 'Ouédraogo', ini: 'AO', xp: 1240, serie: 6 };
const JAVA = '#6366f1', RESEAU = '#0ea5e9', BDD = '#8b5cf6', DROIT = '#f43f5e', SYS = '#14b8a6';

/* ---------- Coque ---------- */
const NAV = [
  ['aujourdhui', 'sun', "Aujourd'hui"], ['plan', 'cal', 'Plan de révision'], ['devoirs', 'alarm', 'Devoirs', '3'],
  ['modules', 'book', 'Modules'], ['carnet', 'note', "Carnet d'erreurs", '7'], ['classement', 'trophy', 'Classement'],
];
const NAV2 = [['delegue', 'users', 'Espace délégué'], ['atelier', 'pen', 'Atelier de contenu'], ['admin', 'chart', 'Administration']];
const BOTTOM = [['aujourdhui', 'sun', 'Jour'], ['plan', 'cal', 'Plan'], ['modules', 'book', 'Modules'], ['devoirs', 'alarm', 'Devoirs'], ['profil', 'user', 'Moi']];

function shell(active, title, body, opts = {}) {
  const nav = (list) => list.map(([k, ic, l, pill]) =>
    `<a href="#/${k}" class="nav ${k === active ? 'on' : ''}">${I(ic)}${l}${pill ? `<span class="pill">${pill}</span>` : ''}</a>`).join('');
  const back = opts.back ? `<a href="#/${opts.back}" class="iconbtn" style="width:36px;height:36px">${I('left')}</a>` : `<img src="${LOGO}Icone_RSI_Home_Teacher.svg" alt="">`;
  return `<div class="shell">
  <aside class="side">
    <div class="brand"><img src="${LOGO}Icone_RSI_Home_Teacher.svg" alt=""><div><b>RSI Home Teacher</b><small>RSI Licence 3 · 2026-2027</small></div></div>
    ${nav(NAV)}
    <div class="nav-sec">Mes rôles</div>
    ${nav(NAV2)}
    <div class="club"><img src="${CLUB}" alt=""><div>Un projet du<br><b style="color:#fff">Club Informatique de l'IST</b></div></div>
  </aside>
  <div class="main">
    <header class="top"><h1>${title}</h1><div class="sp"></div>
      <span class="streak">${I('flame', 16)} ${ME.serie} jours</span>
      <a class="iconbtn" href="#/notifications">${I('bell')}<span class="badge"></span></a>
      <a href="#/profil" class="avatar">${ME.ini}</a></header>
    <header class="mtop">${back}<h1>${opts.mtitle || title}</h1>${opts.mright || `<a class="iconbtn" style="width:36px;height:36px" href="#/notifications">${I('bell', 18)}<span class="badge"></span></a>`}</header>
    <main class="content">${body}</main>
    <nav class="bottom">${BOTTOM.map(([k, ic, l]) => `<a href="#/${k}" class="${k === (opts.bottom || active) ? 'on' : ''}">${I(ic, 22)}${l}</a>`).join('')}</nav>
  </div></div>`;
}

/* ---------- Écrans publics ---------- */
const S = {};
S.accueil = () => `<div class="public">
  <nav class="pub-nav"><img src="${LOGO}Logo_Horizontal_Clair.svg" alt="RSI Home Teacher"><div class="sp"></div>
    <a class="hide-m muted" href="#/accueil">Le projet</a><a class="hide-m muted" href="#/accueil">Le Club</a>
    <a class="btn btn-o" href="#/connexion">Se connecter</a></nav>
  <section class="pub-hero">
    <div>
      <span class="chip" style="background:rgba(56,189,248,.16);color:#7dd3fc">Réservé aux étudiants RSI de l'IST</span>
      <h1 style="margin:18px 0 16px">Fini les révisions <em>la veille</em> du devoir.</h1>
      <p>RSI Home Teacher connaît le calendrier de tes devoirs, découpe chaque cours en niveaux courts et te dit quoi réviser chaque jour. Fiches, flashcards, quiz, exercices de code, examens blancs : tout est prêt, tu n'as plus qu'à suivre ton plan.</p>
      <div style="display:flex;gap:12px;margin-top:26px;flex-wrap:wrap"><a class="btn btn-a" href="#/inscription">Créer mon compte avec le code de ma promo</a><a class="btn btn-ghost-w" href="#/aujourdhui">Voir une démonstration</a></div>
      <p style="font-size:13px;margin-top:22px;color:#94a3b8">Gratuit · Fonctionne sur téléphone, même hors connexion</p>
    </div>
    <div class="hero-visual">
      <div style="width:290px;border-radius:34px;border:10px solid #050b18;background:#f8fafc;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.45);color:#0f172a">
        <div style="padding:14px 16px;background:#fff;border-bottom:1px solid #e2e8f0;font-family:Poppins;font-weight:700">Aujourd'hui</div>
        <div style="padding:12px">
          <div class="hero" style="padding:16px;border-radius:16px"><div class="eyebrow" style="opacity:.85">Devoir de POO Java · J-5</div><h2 style="font-size:17px;padding:0">Niveau 5 : Héritage</h2><p style="font-size:12px;padding:0">35 min et c'est bouclé</p></div>
          <div class="session" style="--c:${JAVA};margin-top:10px;padding:10px"><div class="what"><div class="eyebrow" style="font-size:9.5px">POO JAVA</div><h4 style="font-size:13px">Fiche + 12 cartes</h4></div><div class="check on">${I('check', 14)}</div></div>
          <div class="session" style="--c:${JAVA};padding:10px"><div class="what"><div class="eyebrow" style="font-size:9.5px">POO JAVA</div><h4 style="font-size:13px">Quiz lecture de code</h4></div><div class="check"></div></div>
          <div class="session" style="--c:${RESEAU};padding:10px"><div class="what"><div class="eyebrow" style="font-size:9.5px">RÉSEAUX</div><h4 style="font-size:13px">15 cartes à revoir</h4></div><div class="check"></div></div>
        </div>
      </div>
    </div>
  </section>
  <section class="feat">
    ${[['cal', 'Un plan qui se recale', "Selon tes devoirs, ton emploi du temps et tes soirs libres. Une séance manquée ? Le plan se réorganise tout seul."],
       ['layers', 'Des niveaux courts', "Chaque cours devient un parcours : fiche, flashcards en répétition espacée, quiz. On débloque le niveau suivant à 70 %."],
       ['term', 'Pensé pour la filière', "Lecture de code Java, code à compléter, calculs d'adressage IP : on révise une matière technique en pratiquant."],
       ['cloud', 'Même sans données', "Le module en cours reste disponible hors connexion. Tes réponses partent dès que le réseau revient."]]
      .map(([ic, t, d]) => `<div class="card"><div class="fi">${I(ic, 22)}</div><h4>${t}</h4><p>${d}</p></div>`).join('')}
  </section>
  <footer class="pub-foot"><img src="${CLUB}" alt="Club Informatique de l'IST"><div><b style="color:var(--fg)">Un projet du Club Informatique de l'IST</b><br>informatique.ist-club.bf · Conçu par et pour les étudiants</div><div style="flex:1"></div><span>À propos · Confidentialité · Contact</span></footer>
</div>`;

S.connexion = () => `<div class="auth">
  <div class="art"><img src="${LOGO}Logo_Horizontal_Sombre.svg" style="width:300px;margin-left:-14px" alt="">
    <div><h2 style="color:#fff;font-size:34px;line-height:1.2">Bon retour,<br>camarade.</h2><p style="color:#cbd5e1;max-width:380px">Ton plan t'attend. Aujourd'hui : 35 minutes de POO Java et 15 cartes de réseaux.</p></div>
    <div style="display:flex;align-items:center;gap:12px;color:#94a3b8;font-size:13px"><img src="${CLUB}" style="width:42px;border-radius:50%;background:#fff;padding:2px" alt="">Un projet du Club Informatique de l'IST</div></div>
  <div class="form"><div class="box">
    <img class="show-m" src="${LOGO}Logo_Horizontal_Clair.svg" style="width:220px;margin:8px 0 28px -8px" alt="">
    <h2>Connexion</h2><p class="muted" style="margin-top:0">Avec l'adresse utilisée à l'inscription.</p>
    <div class="field"><label>Adresse e-mail</label><div class="input focus">awa.ouedraogo@gmail.com</div></div>
    <div class="field"><label>Mot de passe</label><div class="input">••••••••••</div><a class="help" style="color:var(--accent-text);font-weight:600;margin-left:auto">Mot de passe oublié ?</a></div>
    <a class="btn btn-p btn-block" href="#/aujourdhui">Se connecter</a>
    <div class="sep">Pas encore de compte ?</div>
    <a class="btn btn-o btn-block" href="#/inscription">S'inscrire avec le code de ma promo</a>
  </div></div></div>`;

S.inscription = () => `<div class="auth">
  <div class="art"><img src="${LOGO}Logo_Horizontal_Sombre.svg" style="width:300px;margin-left:-14px" alt="">
    <div><h2 style="color:#fff;font-size:34px;line-height:1.2">Ta promo est<br>déjà là.</h2><p style="color:#cbd5e1;max-width:380px">Le calendrier des devoirs et l'emploi du temps sont saisis par tes délégués. Il te reste à dire quand tu es libre.</p></div>
    <div style="display:flex;align-items:center;gap:12px;color:#94a3b8;font-size:13px"><img src="${CLUB}" style="width:42px;border-radius:50%;background:#fff;padding:2px" alt="">Un projet du Club Informatique de l'IST</div></div>
  <div class="form"><div class="box">
    <h2>Créer mon compte</h2><p class="muted" style="margin-top:0">Étape 1 sur 3 · Identité</p>
    <div class="bar" style="margin-bottom:20px"><i style="width:33%"></i></div>
    <div class="field"><label>Code d'invitation de ta promo</label><div class="input focus mono">RSI-L3-2026</div><span class="help" style="color:var(--ok-text);font-weight:600">${I('check', 14)} RSI Licence 3 · 2026-2027</span></div>
    <div class="grid g2" style="gap:12px"><div class="field"><label>Prénom</label><div class="input">Awa</div></div><div class="field"><label>Nom</label><div class="input">Ouédraogo</div></div></div>
    <div class="field"><label>Adresse e-mail</label><div class="input">awa.ouedraogo@gmail.com</div></div>
    <div class="field"><label>Mot de passe</label><div class="input">••••••••••</div><span class="help">8 caractères au moins, dont un chiffre</span></div>
    <a class="btn btn-p btn-block" href="#/profil">Continuer</a>
    <p class="help" style="text-align:center;margin-top:14px">Tes données restent au Club : nom, e-mail, promo et progression. Rien d'autre.</p>
  </div></div></div>`;

/* ---------- Étudiant ---------- */
S.aujourdhui = () => shell('aujourdhui', "Aujourd'hui", `
  <div class="row between" style="margin-bottom:16px"><div><div class="muted" style="font-size:14px">Jeudi 3 décembre</div><h2 style="font-size:22px">Bonsoir ${ME.prenom}</h2></div>
    <span class="offline hide-m">${I('cloud', 15)} Module POO disponible hors ligne</span></div>
  <div class="grid g-main">
    <div>
      <section class="hero">
        <div class="eyebrow" style="opacity:.85">Devoir de POO Java · mardi 8 décembre, 8 h</div>
        <h2>Niveau 5 : Héritage.<br>35 min et c'est bouclé.</h2>
        <p>Fiche, 12 cartes et un quiz de lecture de code. Il te reste 4 niveaux avant l'examen blanc de dimanche.</p>
        <div class="actions"><a class="btn btn-w" href="#/fiche">${I('play', 16)} Commencer la séance</a><a class="btn btn-ghost-w hide-m" href="#/plan">Voir mon plan</a></div>
        <div class="ring">${ring(62, 128)}</div>
      </section>
      <h3 class="section-t">Séances du jour <span class="more">2 sur 3 restantes</span></h3>
      <div class="session done" style="--c:${RESEAU}"><div class="when"><b>12 h 30</b><small>15 min</small></div><div class="what"><div class="eyebrow">Réseaux · cartes</div><h4>15 cartes à revoir</h4><p>Routage statique, VLAN</p></div><div class="check on">${I('check', 16)}</div></div>
      <div class="session" style="--c:${JAVA}"><div class="when"><b>18 h 00</b><small>35 min</small></div><div class="what"><div class="eyebrow">POO Java · niveau 5</div><h4>Héritage : fiche, cartes, quiz</h4><p>Objectif : 70 % au quiz pour débloquer le polymorphisme</p></div><div class="check"></div></div>
      <div class="session" style="--c:${BDD}"><div class="when"><b>21 h 00</b><small>20 min</small></div><div class="what"><div class="eyebrow">Bases de données · niveau 2</div><h4>Modèle relationnel</h4><p>Devoir dans 16 jours, on prend de l'avance</p></div><div class="check"></div></div>
    </div>
    <div class="grid" style="align-content:start">
      <div class="card"><h3>${I('alarm', 18)} Prochains devoirs <a class="more" href="#/devoirs">Tout voir</a></h3>
        ${[['POO Java', 'Mar. 8 déc.', 'J-5', 'c-near', 62, JAVA], ['Administration réseau', 'Ven. 18 déc.', 'J-15', 'c-far', 34, RESEAU], ['Bases de données', 'Sam. 19 déc.', 'J-16', 'c-far', 18, BDD]]
          .map(([m, d, j, c, p, col]) => `<div class="list-row"><span class="dot" style="background:${col}"></span><div style="flex:1"><b style="font-size:14px">${m}</b><div class="muted" style="font-size:12.5px">${d} · prêt à ${p} %</div></div><span class="chip ${c}">${j}</span></div>`).join('')}
      </div>
      <div class="card"><h3>${I('layers', 18)} Cartes dues</h3><div class="row"><div class="kpi"><b>27</b><small>cartes · environ 9 min</small></div><a class="btn btn-g" style="margin-left:auto" href="#/cartes">Réviser</a></div></div>
      <div class="card"><h3>${I('trophy', 18)} Cette semaine</h3><div class="grid g3" style="gap:10px;text-align:center"><div class="kpi"><b>4/5</b><small>séances</small></div><div class="kpi"><b>+310</b><small>XP</small></div><div class="kpi"><b>3<sup style="font-size:13px">e</sup></b><small>de la promo</small></div></div></div>
      <div class="club-card"><img src="${CLUB}" alt=""><div style="flex:1"><div class="eyebrow" style="color:var(--accent-text)">Club Informatique</div><b style="font-size:14px">Atelier Git et GitHub samedi à 9 h</b><div class="muted" style="font-size:12.5px">Salle B12 · ouvert à tous</div></div>${I('right')}</div>
    </div>
  </div>`, { mtitle: "Aujourd'hui" });

S.plan = () => {
  const days = [
    ['Lun 30', [['c', 'Cours réseau', '8 h - 12 h'], [RESEAU, 'Cartes réseau', '15 min', 'done'], [JAVA, 'Niveau 3 · Encapsulation', '30 min', 'done']]],
    ['Mar 1', [['c', 'TD Java', '14 h - 17 h'], [JAVA, 'Niveau 4 · Constructeurs', '35 min', 'miss']]],
    ['Mer 2', [[JAVA, 'Reprise niveau 4', '25 min', 'done'], [BDD, 'Niveau 1 · Introduction', '20 min', 'done']]],
    ['Jeu 3', [[RESEAU, 'Cartes réseau', '15 min', 'done'], [JAVA, 'Niveau 5 · Héritage', '35 min'], [BDD, 'Niveau 2 · Relationnel', '20 min']], 'today'],
    ['Ven 4', [['c', 'Cours BDD', '8 h - 12 h'], [JAVA, 'Niveau 6 · Polymorphisme', '40 min']]],
    ['Sam 5', [[JAVA, 'Niveau 7 · Interfaces', '45 min'], [JAVA, 'Niveau 8 · Collections', '30 min']]],
    ['Dim 6', [[JAVA, 'Examen blanc', '60 min'], [RESEAU, 'Cartes réseau', '15 min']]],
  ];
  return shell('plan', 'Plan de révision', `
  <div class="row between" style="flex-wrap:wrap;gap:12px;margin-bottom:18px">
    <div class="tabs"><span class="on">Semaine</span><span>Liste</span><span>Par devoir</span></div>
    <div class="row hide-m"><a class="btn btn-o">${I('download', 16)} Ajouter à mon agenda</a><a class="btn btn-o">${I('refresh', 16)} Recalculer</a></div>
  </div>
  <div class="card" style="margin-bottom:18px;display:flex;gap:18px;align-items:center;flex-wrap:wrap">
    ${ring(62, 92, '#1d4ed8', 'var(--canvas)', 'J-1')}
    <div style="flex:1;min-width:220px"><div class="eyebrow" style="color:${JAVA}">Plan POO Java · version 4</div><h3 style="margin:4px 0">Prêt à 62 % aujourd'hui, 91 % prévu la veille du devoir</h3>
      <div class="muted" style="font-size:13.5px">Recalculé mardi soir : la séance « Constructeurs » manquée a été reprise mercredi. Aucun temps perdu.</div></div>
    <div class="grid g3 hide-m" style="gap:18px;text-align:center"><div class="kpi"><b>11</b><small>séances faites</small></div><div class="kpi"><b>7</b><small>à venir</small></div><div class="kpi"><b>45</b><small>min par jour</small></div></div>
  </div>
  <div class="week">${days.map(([d, bl, cls], i) => `<div class="day ${cls || ''} ${i < 3 ? 'hide-m' : ''}"><h5>${d}${cls ? '<span class="chip c-mid" style="font-size:10.5px">Aujourd\'hui</span>' : ''}</h5>${bl.map(([c, t, m, st]) =>
      c === 'c' ? `<div class="blk cours"><b>${t}</b><small>${m}</small></div>` : `<div class="blk ${st === 'miss' ? 'miss' : ''}" style="--c:${c}"><b>${st === 'done' ? '✓ ' : ''}${t}</b><small>${m}${st === 'miss' ? ' · manquée' : ''}</small></div>`).join('')}</div>`).join('')}</div>
  <p class="muted" style="font-size:13px;margin-top:14px">Lundi 7 : veille d'examen (45 min). Mardi 8 à 8 h : devoir de POO Java.</p>`, { mright: `<a class="iconbtn" style="width:36px;height:36px">${I('download', 18)}</a>` });
};

S.devoirs = () => shell('devoirs', 'Devoirs', `
  <div class="row between" style="margin-bottom:16px;flex-wrap:wrap;gap:10px"><div class="tabs"><span class="on">À venir</span><span>Passés</span></div><span class="muted" style="font-size:13px">Saisis par tes délégués · mis à jour hier à 19 h 12</span></div>
  ${[['DÉC', '8', 'mar. 8 h', JAVA, 'Programmation orientée objet (Java)', 'Devoir · 2 h · salle A3 · coef. 3', 'J-5', 'c-near', 62, true],
     ['DÉC', '18', 'ven. 14 h', RESEAU, 'Administration réseau', 'Devoir · 2 h · salle B12 · coef. 2', 'J-15', 'c-far', 34, true],
     ['DÉC', '19', 'sam. 8 h', BDD, 'Bases de données', 'TP noté · 3 h · labo 2 · coef. 2', 'J-16', 'c-far', 18, true],
     ['JANV', '12', 'mar. 8 h', SYS, 'Systèmes d\'exploitation', 'Examen · 3 h · amphi · coef. 4', 'J-40', 'c-far', 0, false],
     ['JANV', '15', 'ven. 10 h', DROIT, 'Informatique et droit', 'Rattrapage · 2 h · salle A1', 'J-43', 'c-far', 0, false]]
    .map(([mo, d, h, c, t, sub, j, cc, p, mod]) => `<div class="exam"><div class="datebox" style="--c:${c}"><span>${mo}</span><b>${d}</b><small>${h}</small></div>
      <div style="flex:1;min-width:0"><h4 style="font-size:16px">${t}</h4><div class="muted" style="font-size:13px;margin:2px 0 8px">${sub}</div>
      ${mod ? `<div class="row" style="gap:10px"><div class="bar" style="flex:1;max-width:260px"><i style="width:${p}%"></i></div><span style="font-size:12.5px;font-weight:600">prêt à ${p} %</span></div>` : `<span class="chip c-neutral">Module en préparation par le Club</span>`}</div>
      <div style="text-align:right"><span class="chip ${cc}">${j}</span><div class="hide-m" style="margin-top:10px">${mod ? `<a class="btn btn-g" style="height:36px" href="#/plan">Mon plan</a>` : ''}</div></div></div>`).join('')}
  <div class="card" style="margin-top:18px;display:flex;gap:14px;align-items:center"><div class="fi">${I('alarm')}</div><div style="flex:1"><b>Changement de date</b><div class="muted" style="font-size:13.5px">Le devoir d'administration réseau passe du 16 au 18 décembre. Ton plan a été recalculé.</div></div></div>`, {});

S.modules = () => shell('modules', 'Modules', `
  <div class="grid g3">
  ${[['Programmation orientée objet (Java)', JAVA, 9, 4, 'Devoir le 8 déc.', '120 cartes · 96 questions · 14 exercices de code'],
     ['Administration réseau', RESEAU, 8, 2, 'Devoir le 18 déc.', '140 cartes · 110 questions · calculs IP'],
     ['Bases de données', BDD, 7, 1, 'TP noté le 19 déc.', '85 cartes · 70 questions · requêtes SQL'],
     ['Informatique et droit', DROIT, 7, 7, 'Module terminé', '352 cartes · 244 questions · 10 cas pratiques']]
    .map(([t, c, n, d, dv, sub]) => `<a class="card" href="#/parcours" style="display:block;border-top:4px solid ${c}">
      <div class="row between"><span class="chip" style="background:color-mix(in srgb,${c} 14%,transparent);color:${c}">${dv}</span><span class="muted" style="font-size:12.5px">${d}/${n} niveaux</span></div>
      <h3 style="margin:14px 0 6px;font-size:17px">${t}</h3><p class="muted" style="font-size:13px;margin:0 0 14px">${sub}</p>
      <div class="bar"><i style="width:${Math.round(d / n * 100)}%;background:${c}"></i></div></a>`).join('')}
    <div class="card" style="display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;border-style:dashed;box-shadow:none">
      <div class="fi">${I('plus')}</div><b style="margin-top:10px">Systèmes d'exploitation</b><span class="muted" style="font-size:13px">En préparation par les contributeurs du Club. Disponible avant le 2 janvier.</span></div>
  </div>`, {});

S.parcours = () => {
  const L = [['Bases du langage et JVM', 'done', '25 min', 3], ['Classes et objets', 'done', '30 min', 3], ['Encapsulation', 'done', '30 min', 3], ['Constructeurs et static', 'solid', '35 min', 3],
    ['Héritage', 'cur', '35 min', 1], ['Polymorphisme et redéfinition', 'lock', '40 min', 0], ['Classes abstraites et interfaces', 'lock', '45 min', 0], ['Collections : ArrayList, LinkedList', 'lock', '30 min', 0], ['Exceptions', 'lock', '30 min', 0]];
  return shell('modules', 'POO Java', `
  <div class="card" style="margin-bottom:20px;border-top:4px solid ${JAVA};display:flex;gap:20px;align-items:center;flex-wrap:wrap">
    <div style="flex:1;min-width:240px"><div class="eyebrow" style="color:${JAVA}">Programmation orientée objet</div><h2 style="font-size:22px;margin:4px 0">Parcours Java · 9 niveaux</h2>
      <div class="muted" style="font-size:13.5px">D'après le cours et les TD de L3 RIT 2026-2027 · relu par 2 contributeurs du Club</div></div>
    <div class="row"><a class="btn btn-o">${I('download', 16)} Hors ligne</a><a class="btn btn-p" href="#/examen">Examen blanc</a></div>
  </div>
  <div class="grid g-main">
  <div class="path">${L.map(([t, s, d, st], i) => `<div class="lvl ${s === 'cur' ? 'cur' : ''}"><div class="node ${s === 'done' ? 'n-done' : s === 'solid' ? 'n-solid' : s === 'cur' ? 'n-cur' : 'n-lock'}">${s === 'done' ? I('check', 20) : s === 'lock' ? I('lock', 18) : i + 1}</div>
      <div class="info"><h4>Niveau ${i + 1} · ${t}</h4><p>${d} · ${s === 'done' ? 'maîtrisé' : s === 'solid' ? 'solide, cartes à revoir' : s === 'cur' ? 'en cours' : 'se débloque à 70 % au niveau précédent'}</p>
      ${s !== 'lock' ? `<div class="steps"><span class="${st >= 1 ? 'ok' : ''}">Fiche</span><span class="${st >= 2 ? 'ok' : ''}">Cartes</span><span class="${st >= 3 ? 'ok' : ''}">Quiz</span>${i >= 3 ? `<span class="${st >= 3 ? 'ok' : ''}">Code</span>` : ''}</div>` : ''}</div>
      ${s === 'cur' ? `<a class="btn btn-p hide-m" href="#/fiche">Continuer</a>` : ''}</div>`).join('')}</div>
  <div class="grid" style="align-content:start">
    <div class="card"><h3>Ta préparation</h3><div style="display:flex;justify-content:center">${ring(62, 140, '#1d4ed8', 'var(--canvas)', 'prêt')}</div>
      <p class="muted" style="font-size:13px;text-align:center">Objectif la veille : 91 % si tu suis le plan</p></div>
    <div class="card"><h3>Documents du cours</h3>
      ${[['Cours Java (PDF, 51 pages)', 'book'], ['TD Java OO 2026-2027 (PDF)', 'note'], ['Sujet d\'examen 2025 corrigé', 'flag']].map(([t, ic]) => `<div class="list-row">${I(ic, 18)}<span style="flex:1;font-size:14px">${t}</span>${I('download', 16)}</div>`).join('')}</div>
    <div class="card"><h3>Points faibles</h3>
      ${[['super() et ordre des constructeurs', 3], ['static : partagé par toutes les instances', 2], ['protected et paquetages', 2]].map(([t, n]) => `<div class="list-row"><span class="chip c-now">${n}×</span><span style="font-size:14px">${t}</span></div>`).join('')}</div>
  </div></div>`, { back: 'modules', mtitle: 'POO Java' });
};

S.fiche = () => shell('modules', 'Niveau 5 · Héritage', `
  <div class="row" style="gap:10px;margin-bottom:18px"><div class="tabs"><span class="on">1 · Fiche</span><span>2 · Cartes</span><span>3 · Quiz</span><span class="hide-m">4 · Code</span></div><span class="muted hide-m" style="margin-left:auto;font-size:13px">Lecture : 8 min · cours p. 21 à 26</span></div>
  <article class="reader card" style="padding:28px">
    <div class="eyebrow" style="color:${JAVA}">POO Java · niveau 5</div>
    <h2>Héritage : réutiliser sans recopier</h2>
    <p>Une classe fille <b>hérite</b> des attributs et des méthodes de sa classe mère avec le mot-clé <span class="tag-code">extends</span>. Elle peut ajouter ses propres membres et <b>redéfinir</b> une méthode héritée.</p>
    <div class="code"><span class="k">public class</span> <span class="t">CompteBancaire</span> {
    <span class="k">protected double</span> solde;
    <span class="k">public void</span> <span class="m">retirer</span>(<span class="k">double</span> m) { solde -= m; }
}
<span class="k">public class</span> <span class="t">CompteEpargne</span> <span class="k">extends</span> <span class="t">CompteBancaire</span> {
    <span class="cm">// redéfinition : limite de retrait</span>
    @Override
    <span class="k">public void</span> <span class="m">retirer</span>(<span class="k">double</span> m) {
        <span class="k">if</span> (m &lt;= <span class="n">50000</span>) <span class="k">super</span>.<span class="m">retirer</span>(m);
    }
}</div>
    <h3>À retenir pour la copie</h3>
    <ul><li>Java n'autorise qu'<b>une seule</b> classe mère, mais plusieurs interfaces.</li><li>Le constructeur de la fille appelle d'abord celui de la mère : <span class="tag-code">super(...)</span> en première ligne.</li><li><span class="tag-code">protected</span> : visible dans la classe, ses filles et le paquetage.</li></ul>
    <div class="callout trap"><b>Piège fréquent au devoir</b>Confondre <b>surcharge</b> (même nom, paramètres différents, même classe) et <b>redéfinition</b> (même signature, dans la classe fille). L'exercice 4 du TD demande une redéfinition.</div>
    <div class="row between" style="margin-top:22px;flex-wrap:wrap;gap:10px"><a class="muted" style="font-size:13px">${I('flag', 15)} Signaler une erreur</a><a class="btn btn-p" href="#/cartes">J'ai lu, passer aux cartes ${I('right', 16)}</a></div>
  </article>`, { back: 'parcours', mtitle: 'Niveau 5 · Fiche', bottom: 'modules' });

S.cartes = () => shell('modules', 'Cartes · Héritage', `
  <div class="fc-wrap">
    <div class="row" style="margin-bottom:14px"><div class="bar" style="flex:1"><i style="width:42%"></i></div><b style="font-size:13px">5 / 12</b></div>
    <div class="fc"><span class="eyebrow">Recto · POO Java</span><div class="face">Que doit contenir la première ligne du constructeur d'une classe fille ?</div><div class="hint">Pense à l'ordre de construction des objets</div></div>
    <div class="fc-back"><b>Un appel à <span class="tag-code">super(...)</span>.</b> Sinon Java insère <span class="tag-code">super()</span> sans argument, ce qui échoue si la mère n'a pas de constructeur vide.</div>
    <div class="grade"><button class="r">Raté<small>revient demain</small></button><button class="h">Hésité<small>reste en boîte 2</small></button><button class="s">Su<small>dans 4 jours</small></button></div>
    <div class="leitner">${[['1', '4', 'chaque jour'], ['2', '3', '2 jours'], ['3', '3', '4 jours'], ['4', '1', '8 jours'], ['5', '1', '16 jours']].map(([b, n, l]) => `<div><b>${n}</b>Boîte ${b}<br>${l}</div>`).join('')}</div>
  </div>`, { back: 'fiche', mtitle: 'Cartes · 5 / 12', bottom: 'modules' });

S.quiz = () => shell('modules', 'Quiz · Héritage', `
  <div class="quiz">
    <div class="q-top"><b>Question 4 / 10</b><div class="bar"><i style="width:40%"></i></div><span class="chip c-mid">Lecture de code</span></div>
    <div class="card">
      <h3 style="font-size:18px">Qu'affiche ce programme ?</h3>
      <div class="code"><span class="ln">1</span><span class="k">class</span> <span class="t">A</span> { <span class="t">String</span> <span class="m">nom</span>() { <span class="k">return</span> <span class="s">"A"</span>; } }
<span class="ln">2</span><span class="k">class</span> <span class="t">B</span> <span class="k">extends</span> <span class="t">A</span> { <span class="t">String</span> <span class="m">nom</span>() { <span class="k">return</span> <span class="s">"B"</span>; } }
<span class="ln">3</span>
<span class="ln">4</span><span class="t">A</span> x = <span class="k">new</span> <span class="t">B</span>();
<span class="ln">5</span><span class="t">System</span>.out.<span class="m">println</span>(x.<span class="m">nom</span>() + <span class="k">new</span> <span class="t">A</span>().<span class="m">nom</span>());</div>
      <div style="margin-top:16px">
        <div class="opt"><span class="l">A</span><span class="mono">AA</span></div>
        <div class="opt sel"><span class="l">B</span><span class="mono">BA</span></div>
        <div class="opt"><span class="l">C</span><span class="mono">AB</span></div>
        <div class="opt"><span class="l">D</span>Erreur de compilation à la ligne 4</div>
      </div>
      <div class="row between" style="margin-top:18px"><a class="muted" style="font-size:13px">${I('flag', 15)} Signaler</a><a class="btn btn-p" href="#/resultat">Valider</a></div>
    </div>
  </div>`, { back: 'fiche', mtitle: 'Quiz · 4 / 10', bottom: 'modules' });

S.resultat = () => shell('modules', 'Résultat du quiz', `
  <div class="grid g-main">
    <div class="card" style="text-align:center;padding:32px">
      <div style="display:flex;justify-content:center">${ring(80, 150, '#10b981', 'var(--canvas)', '8 / 10')}</div>
      <h2 style="font-size:24px;margin:16px 0 6px">Niveau 5 validé, bien joué camarade.</h2>
      <p class="muted" style="margin:0">Le polymorphisme est débloqué. Ton plan a gagné 15 minutes pour dimanche.</p>
      <div class="row" style="justify-content:center;gap:10px;margin-top:20px;flex-wrap:wrap"><span class="btn btn-a" style="height:36px">+ 40 XP</span><span class="chip c-ok" style="height:36px;padding:0 14px">${I('flame', 15)} 7 jours d'affilée</span></div>
      <div class="row" style="justify-content:center;gap:10px;margin-top:22px;flex-wrap:wrap"><a class="btn btn-o" href="#/carnet">Revoir mes 2 erreurs</a><a class="btn btn-p" href="#/aujourdhui">Retour à ma journée</a></div>
    </div>
    <div class="card"><h3>Corrections</h3>
      <div class="opt good"><span class="l">${I('check', 15)}</span><div><b>Q4 · BA</b><div class="muted" style="font-size:13px">La méthode appelée dépend du type réel de l'objet (B), pas du type déclaré (A).</div></div></div>
      <div class="opt bad"><span class="l">${I('x', 15)}</span><div><b>Q7 · super() implicite</b><div class="muted" style="font-size:13px">Sans super(...) explicite, Java appelle le constructeur vide de la mère.</div></div></div>
      <div class="opt bad"><span class="l">${I('x', 15)}</span><div><b>Q9 · protected</b><div class="muted" style="font-size:13px">Visible dans la classe, ses filles et le même paquetage.</div></div></div>
      <div class="opt good"><span class="l">${I('check', 15)}</span><div><b>7 autres bonnes réponses</b></div></div>
    </div>
  </div>`, { back: 'parcours', mtitle: 'Résultat', bottom: 'modules' });

S.examen = () => shell('modules', 'Examen blanc · POO Java', `
  <div class="row between" style="margin-bottom:16px;flex-wrap:wrap;gap:10px"><div><div class="eyebrow" style="color:${JAVA}">Conditions du devoir · 2 h</div><h2 style="font-size:20px">Exercice 2 · QCM (5 points)</h2></div><span class="timer hide-m">${I('clock', 16)} 01:12:40</span></div>
  <div class="grid g-main">
    <div class="card"><h3 style="font-size:17px;display:block">Que signifie le mot-clé <span class="tag-code">static</span> associé à un attribut ?</h3><p class="muted" style="margin-top:0;font-size:13.5px">Plusieurs réponses possibles.</p>
      <div class="opt"><span class="l">1</span>La valeur de cet attribut est constante</div>
      <div class="opt"><span class="l">2</span>Cet attribut n'est visible que dans sa classe</div>
      <div class="opt sel"><span class="l">3</span>Cet attribut est partagé par toutes les instances de la classe</div>
      <div class="opt sel"><span class="l">4</span>On peut y accéder sans créer d'objet</div>
      <div class="row between" style="margin-top:18px"><a class="btn btn-o">Précédente</a><a class="btn btn-p">Suivante</a></div></div>
    <div class="card"><h3>Navigation</h3><div class="grid" style="grid-template-columns:repeat(5,1fr);gap:8px">${Array.from({ length: 20 }, (_, i) => `<span class="chip ${i < 9 ? 'c-mid' : i === 9 ? 'c-near' : 'c-neutral'}" style="justify-content:center;height:34px">${i + 1}</span>`).join('')}</div>
      <p class="muted" style="font-size:13px;margin-top:14px">Exercice 1 : questions de cours · Exercice 2 : QCM · Exercice 3 : programme Banque et Compte</p>
      <a class="btn btn-o btn-block">Rendre la copie</a></div>
  </div>`, { back: 'parcours', mtitle: 'Examen blanc', bottom: 'modules', mright: `<span class="timer" style="font-size:13px">01:12:40</span>` });

S.carnet = () => shell('carnet', "Carnet d'erreurs", `
  <div class="row between" style="margin-bottom:16px;flex-wrap:wrap;gap:10px"><div class="tabs"><span class="on">À revoir · 7</span><span>Résolues · 23</span></div><a class="btn btn-p">${I('play', 16)} Rejouer mes erreurs</a></div>
  ${[[JAVA, 'POO Java · niveau 4', 'Sans super(...) explicite, quel constructeur de la mère est appelé ?', 3, 'il y a 2 jours'],
     [JAVA, 'POO Java · niveau 5', 'protected rend un attribut visible…', 2, 'hier'],
     [RESEAU, 'Réseaux · niveau 3', 'Combien d\'hôtes dans un sous-réseau /27 ?', 2, 'il y a 4 jours'],
     [JAVA, 'POO Java · niveau 2', 'Différence entre une méthode Java et une fonction en C', 1, 'hier'],
     [BDD, 'Bases de données · niveau 1', 'Une clé étrangère référence…', 1, "aujourd'hui"]]
    .map(([c, m, q, n, w]) => `<div class="session" style="--c:${c}"><div class="what"><div class="eyebrow">${m}</div><h4>${q}</h4><p>Ratée ${n} fois · dernière fois ${w}</p></div><span class="chip ${n > 2 ? 'c-now' : 'c-near'}">${n}×</span></div>`).join('')}`, {});

S.classement = () => shell('classement', 'Classement', `
  <div class="row between" style="margin-bottom:6px;flex-wrap:wrap;gap:10px"><div class="tabs"><span class="on">Semaine</span><span>Mois</span><span>Année</span></div><div class="tabs hide-m"><span class="on">Tous modules</span><span>POO Java</span><span>Réseaux</span></div></div>
  <div class="grid g-main" style="margin-top:14px">
    <div class="card">
      <div class="podium">
        <div><div class="av" style="background:#94a3b8">IK</div><b style="font-size:13px">Ibrahim K.</b><div class="st" style="height:70px;background:#94a3b8">2</div></div>
        <div><div class="av" style="background:#fbbf24;color:#0b1e3f">SZ</div><b style="font-size:13px">Salif Z.</b><div class="st" style="height:100px;background:linear-gradient(180deg,#fbbf24,#f59e0b);color:#0b1e3f">1</div></div>
        <div><div class="av" style="background:linear-gradient(135deg,#1d4ed8,#38bdf8)">AO</div><b style="font-size:13px">Toi</b><div class="st" style="height:50px;background:#1d4ed8">3</div></div>
      </div>
      ${[['1', 'Salif Zongo', 520], ['2', 'Ibrahim Kaboré', 470], ['3', 'Awa Ouédraogo (toi)', 310, 'me'], ['4', 'Mariam Sawadogo', 295], ['5', 'Yacouba Traoré', 260], ['6', 'Fatimata Ilboudo', 240]]
        .map(([p, n, x, me]) => `<div class="rank ${me || ''}"><span class="pos">${p}</span><div class="avatar" style="width:32px;height:32px;font-size:12px">${n.split(' ').map(s => s[0]).slice(0, 2).join('')}</div><b style="flex:1;font-size:14px">${n}</b><span class="mono" style="font-weight:700">${x} XP</span></div>`).join('')}
    </div>
    <div class="grid" style="align-content:start">
      <div class="card"><h3>Défi de la promo</h3><p style="margin:0 0 10px;font-size:14px">Tous ensemble : <b>5 000 cartes</b> révisées avant le devoir de POO.</p><div class="bar"><i style="width:68%"></i></div><p class="muted" style="font-size:12.5px;margin:8px 0 0">3 410 / 5 000 · 41 participants</p></div>
      <div class="card"><h3>Tes badges</h3><div class="grid g3" style="gap:10px;text-align:center">${[['flame', 'Sept jours', 1], ['check', 'Plan tenu', 1], ['spark', 'Sans faute', 0]].map(([ic, l, on]) => `<div style="opacity:${on ? 1 : .4}"><div class="fi" style="margin:0 auto 6px;${on ? 'background:#fef3c7;color:#92400e' : ''}">${I(ic)}</div><small style="font-size:12px;font-weight:600">${l}</small></div>`).join('')}</div></div>
      <p class="muted" style="font-size:12.5px">Seuls le prénom et l'initiale apparaissent. Tu peux masquer ton nom dans ton profil.</p>
    </div>
  </div>`, { bottom: 'profil' });

S.profil = () => shell('profil', 'Profil et disponibilités', `
  <div class="grid g-main">
    <div class="card"><h3>${I('clock', 18)} Quand es-tu libre pour réviser ?</h3>
      <p class="muted" style="margin-top:0;font-size:13.5px">Tes cours sont déjà connus grâce à l'emploi du temps de la promo. Indique seulement tes créneaux de révision.</p>
      <div class="field"><label>Jours où tu révises</label><div class="days"><span class="on">L</span><span class="on">M</span><span class="on">M</span><span class="on">J</span><span class="on">V</span><span class="on">S</span><span class="off">D</span></div></div>
      <div class="grid g2" style="gap:12px"><div class="field"><label>Créneau du soir</label><div class="input">18 h 00 · 21 h 30</div></div><div class="field"><label>Pause de midi</label><div class="input">12 h 30 · 13 h 00</div></div></div>
      <div class="field"><label>Temps de révision par jour</label><div class="row"><div class="bar" style="flex:1"><i style="width:30%"></i></div><b class="mono">45 min</b></div><span class="help">Le plan ne dépassera jamais ce temps, sauf la veille d'un devoir si tu l'acceptes.</span></div>
      <div class="field"><label>Heure du rappel quotidien</label><div class="input">18 h 00</div></div>
      <a class="btn btn-p">Enregistrer et recalculer mes plans</a></div>
    <div class="grid" style="align-content:start">
      <div class="card" style="text-align:center"><div class="avatar" style="width:72px;height:72px;font-size:24px;margin:0 auto 10px">${ME.ini}</div><h3 style="justify-content:center;margin-bottom:2px">${ME.prenom} ${ME.nom}</h3><div class="muted" style="font-size:13px">RSI Licence 3 · ${ME.xp} XP · niveau Chevronné</div></div>
      <div class="card"><h3>Préférences</h3>
        ${[['Notifications sur ce téléphone', 1], ['Rappel la veille des devoirs', 1], ['Afficher mon nom au classement', 1], ['Thème sombre le soir', 1]].map(([l, on]) => `<div class="list-row"><span style="flex:1;font-size:14px">${l}</span><span class="toggle ${on ? '' : 'off'}"></span></div>`).join('')}</div>
      <div class="club-card"><img src="${CLUB}" alt=""><div style="flex:1"><b style="font-size:14px">Rejoindre le Club Informatique</b><div class="muted" style="font-size:12.5px">Formations, hackathons, projets</div></div>${I('right')}</div>
      <a class="muted" style="font-size:13px">Télécharger mes données · Supprimer mon compte</a>
    </div>
  </div>`, { mtitle: 'Moi' });

S.notifications = () => shell('', 'Notifications', `
  <div class="card" style="max-width:760px">
  ${[['alarm', 'c-near', 'Devoir de POO Java dans 5 jours', 'Tu es prêt à 62 %. Le plan prévoit 91 % la veille.', '18 h 00'],
     ['sun', 'c-mid', "Aujourd'hui : niveau 5, Héritage", '35 min. Fiche, cartes et un quiz.', '18 h 00'],
     ['refresh', 'c-far', 'Ton plan a été recalculé', 'Le devoir d\'administration réseau passe au 18 décembre.', 'hier'],
     ['flame', 'c-near', 'Six jours d\'affilée', 'Encore un jour pour le badge « Sept jours ».', 'hier'],
     ['book', 'c-ok', 'Nouveau module publié', 'Bases de données · 7 niveaux, relu par le Club.', 'lundi']]
    .map(([ic, c, t, d, h]) => `<div class="list-row"><span class="chip ${c}" style="width:38px;height:38px;justify-content:center;padding:0;border-radius:12px">${I(ic, 18)}</span><div style="flex:1"><b style="font-size:14px">${t}</b><div class="muted" style="font-size:13px">${d}</div></div><small class="muted">${h}</small></div>`).join('')}
  </div>`, { bottom: 'aujourdhui' });

/* ---------- Délégué ---------- */
S.delegue = () => shell('delegue', 'Espace délégué', `
  <div class="grid g4" style="margin-bottom:20px">${[['41', 'inscrits sur 46'], ['5', 'devoirs programmés'], ['3', 'modules prêts'], ['78 %', 'actifs cette semaine']].map(([v, l]) => `<div class="card kpi"><b>${v}</b><small>${l}</small></div>`).join('')}</div>
  <div class="grid g-main">
    <div class="card"><h3>Calendrier des devoirs <span class="more">Importer CSV ou iCal</span></h3>
      <table class="t"><tr><th>Matière</th><th>Date</th><th class="hide-m">Salle</th><th>Statut</th></tr>
      ${[[JAVA, 'POO Java', 'Mar. 8 déc. · 8 h', 'A3', 'Programmé', 'c-mid'], [RESEAU, 'Administration réseau', 'Ven. 18 déc. · 14 h', 'B12', 'Déplacé', 'c-near'], [BDD, 'Bases de données', 'Sam. 19 déc. · 8 h', 'Labo 2', 'Programmé', 'c-mid'], [SYS, 'Systèmes', 'Mar. 12 janv. · 8 h', 'Amphi', 'Programmé', 'c-mid']]
        .map(([c, m, d, s, st, cc]) => `<tr><td><span class="dot" style="background:${c};margin-right:8px"></span><b>${m}</b></td><td>${d}</td><td class="hide-m">${s}</td><td><span class="chip ${cc}">${st}</span></td></tr>`).join('')}</table>
      <a class="btn btn-p" style="margin-top:16px">${I('plus', 16)} Programmer un devoir</a></div>
    <div class="card"><h3>Programmer un devoir</h3>
      <div class="field"><label>Matière</label><div class="input"><span class="dot" style="background:${JAVA};margin-right:8px"></span>Programmation orientée objet (Java)</div></div>
      <div class="grid g2" style="gap:12px"><div class="field"><label>Date</label><div class="input focus">08/12/2026</div></div><div class="field"><label>Heure</label><div class="input">08:00</div></div></div>
      <div class="grid g2" style="gap:12px"><div class="field"><label>Durée</label><div class="input">2 h</div></div><div class="field"><label>Coefficient</label><div class="input">3</div></div></div>
      <div class="list-row"><span style="flex:1;font-size:14px">Prévenir toute la promo</span><span class="toggle"></span></div>
      <a class="btn btn-p btn-block" style="margin-top:12px">Enregistrer</a>
      <p class="help" style="margin-top:10px">Les plans des 41 étudiants seront recalculés dans la minute.</p></div>
  </div>`, { mtitle: 'Délégué', bottom: 'profil' });

/* ---------- Contributeur ---------- */
S.atelier = () => shell('atelier', 'Atelier · POO Java v2', `
  <div class="row between" style="margin-bottom:16px;flex-wrap:wrap;gap:10px"><div class="row"><span class="chip c-near">Brouillon</span><span class="muted" style="font-size:13px">Enregistré il y a 1 min</span></div>
    <div class="row"><a class="btn btn-o">${I('upload', 16)} Importer JSON</a><a class="btn btn-o hide-m">Aperçu étudiant</a><a class="btn btn-p">Envoyer en relecture</a></div></div>
  <div class="grid" style="grid-template-columns:260px minmax(0,1fr);gap:20px" id="atelier-grid">
    <div class="card hide-m" style="padding:12px">${['Bases et JVM', 'Classes et objets', 'Encapsulation', 'Constructeurs et static', 'Héritage', 'Polymorphisme', 'Abstraites et interfaces', 'Collections', 'Exceptions'].map((t, i) => `<div class="nav ${i === 5 ? 'on' : ''}" style="color:${i === 5 ? '#fff' : 'var(--fg-2)'}"><span class="mono" style="font-size:12px;width:18px">${i + 1}</span>${t}${i === 5 ? '<span class="pill">2</span>' : ''}</div>`).join('')}</div>
    <div class="grid" style="align-content:start">
      <div class="card"><h3>Niveau 6 · Polymorphisme et redéfinition</h3>
        <div class="grid g2" style="gap:12px"><div class="field"><label>Durée estimée</label><div class="input">40 min</div></div><div class="field"><label>Seuil de réussite</label><div class="input">70 %</div></div></div>
        <div class="field"><label>Fiche (Markdown)</label><div class="input mono" style="height:auto;padding:12px;font-size:13px;line-height:1.6;align-items:flex-start;white-space:pre-wrap">## Le polymorphisme
Un objet de type **B** rangé dans une variable de type **A** utilise
les méthodes de **B** : la méthode appelée dépend du type réel.

> Piège : les attributs ne sont pas polymorphes.</div></div></div>
      <div class="card"><h3>Questions · 12 <span class="more">${I('plus', 14)} Ajouter</span></h3>
        ${[['LECTURE_CODE', 'Qu\'affiche x.nom() quand A x = new B() ?', 'Relue'], ['QCM', 'Une méthode final peut-elle être redéfinie ?', 'Relue'], ['CODE_A_COMPLETER', 'Compléter la redéfinition de toString()', 'À corriger']].map(([t, q, s]) => `<div class="list-row"><span class="tag-code">${t}</span><span style="flex:1;font-size:14px">${q}</span><span class="chip ${s === 'Relue' ? 'c-ok' : 'c-now'}">${s}</span></div>`).join('')}</div>
      <div class="card" style="border-color:#fecaca"><h3>${I('flag', 18)} Signalement d'un étudiant</h3><p style="margin:0;font-size:14px">« Dans la carte 7, la réponse dit que <span class="tag-code">private</span> est hérité ; c'est inaccessible dans la fille. »</p><div class="row" style="margin-top:12px"><a class="btn btn-g">Corriger la carte</a><a class="btn btn-o">Rejeter</a></div></div>
    </div>
  </div>`, { mtitle: 'Atelier', bottom: 'profil' });

/* ---------- Administration ---------- */
S.admin = () => shell('admin', 'Administration', `
  <div class="grid g4" style="margin-bottom:20px">
    ${[['41 / 46', 'étudiants inscrits', '+6 cette semaine'], ['7 j', 'délai médian avant devoir', 'objectif atteint'], ['64 %', 'séances faites', 'objectif 60 %'], ['3 / 5', 'devoirs couverts', 'avant leur date']].map(([v, l, t]) => `<div class="card kpi"><b>${v}</b><small>${l}</small><div class="trend">${t}</div></div>`).join('')}
  </div>
  <div class="grid g-main">
    <div class="card"><h3>Révisions par jour · 4 dernières semaines</h3><div class="spark">${[22, 30, 28, 35, 41, 18, 12, 33, 38, 44, 47, 52, 20, 15, 40, 49, 55, 58, 61, 26, 19, 57, 63, 70, 74, 79, 31, 24].map(v => `<i style="height:${v}%"></i>`).join('')}</div>
      <div class="row between muted" style="font-size:12px;margin-top:6px"><span>6 nov.</span><span>Devoir de droit</span><span>3 déc.</span></div></div>
    <div class="card"><h3>À traiter</h3>
      ${[['pen', 'Module Bases de données', 'relu, prêt à publier'], ['flag', '4 signalements ouverts', 'POO Java, Réseaux'], ['users', 'Demande de délégué', 'Mariam Sawadogo'], ['shield', 'Sauvegarde de la base', 'réussie cette nuit à 2 h']].map(([ic, t, d]) => `<div class="list-row">${I(ic, 18)}<div style="flex:1"><b style="font-size:14px">${t}</b><div class="muted" style="font-size:12.5px">${d}</div></div>${I('right', 16)}</div>`).join('')}</div>
  </div>
  <div class="card" style="margin-top:20px"><h3>Comptes et rôles</h3>
    <table class="t"><tr><th>Nom</th><th class="hide-m">E-mail</th><th>Rôles</th><th class="hide-m">Dernière activité</th></tr>
    ${[['Abdoul Rachid BONSA', 'président du Club', ['ADMIN', 'CONTRIBUTEUR', 'ETUDIANT'], "aujourd'hui"], ['Salif Zongo', 'délégué', ['DELEGUE', 'ETUDIANT'], "aujourd'hui"], ['Mariam Sawadogo', 'contributrice', ['CONTRIBUTEUR', 'ETUDIANT'], 'hier'], ['Awa Ouédraogo', 'étudiante', ['ETUDIANT'], "aujourd'hui"]]
      .map(([n, e, r, d]) => `<tr><td><b>${n}</b></td><td class="hide-m muted">${e}</td><td>${r.map(x => `<span class="chip ${x === 'ADMIN' ? 'c-now' : x === 'DELEGUE' ? 'c-near' : x === 'CONTRIBUTEUR' ? 'c-mid' : 'c-neutral'}" style="margin:2px">${x}</span>`).join('')}</td><td class="hide-m">${d}</td></tr>`).join('')}</table></div>`, { mtitle: 'Administration', bottom: 'profil' });

/* ---------- Routeur ---------- */
const ORDER = [['accueil', 'Accueil public'], ['connexion', 'Connexion'], ['inscription', 'Inscription'], ['aujourdhui', "Aujourd'hui"], ['plan', 'Plan de révision'],
  ['devoirs', 'Devoirs'], ['modules', 'Modules'], ['parcours', 'Parcours POO Java'], ['fiche', 'Fiche'], ['cartes', 'Flashcards'], ['quiz', 'Quiz'], ['resultat', 'Résultat'],
  ['examen', 'Examen blanc'], ['carnet', "Carnet d'erreurs"], ['classement', 'Classement'], ['profil', 'Profil'], ['notifications', 'Notifications'],
  ['delegue', 'Espace délégué'], ['atelier', 'Atelier contributeur'], ['admin', 'Administration']];

function render() {
  const params = new URLSearchParams(location.search);
  if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
  if (params.get('capture')) document.body.classList.add('capture');
  const key = (location.hash.replace('#/', '') || 'accueil');
  document.getElementById('app').innerHTML = (S[key] || S.accueil)();
  document.getElementById('jump').value = key;
  window.scrollTo(0, 0);
  const g = document.getElementById('atelier-grid');
  if (g && innerWidth < 1024) g.style.gridTemplateColumns = '1fr';
}
const sel = document.getElementById('jump');
sel.innerHTML = ORDER.map(([k, l], i) => `<option value="${k}">${String(i + 1).padStart(2, '0')} · ${l}</option>`).join('');
sel.onchange = () => (location.hash = '#/' + sel.value);
document.getElementById('theme').onclick = () => {
  const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark';
};
addEventListener('hashchange', render);
render();
