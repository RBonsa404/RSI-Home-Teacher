/* Fichier généré par Revision_CCNA3/exporter_plateforme.cjs : ne pas modifier à la main. */
// @ts-nocheck
const COURS = { drill: [["Créer le VLAN 30.",["vlan 30"],"configuration globale","Puis name pour le nommer."],["Nommer le VLAN en cours « invite ».",["name invite"],"config-vlan","Sans accent dans le nom."],["Placer le port en cours dans le VLAN 10.",["switchport access vlan 10"],"config-if","Après switchport mode access."],["Mettre le port en mode accès.",["switchport mode access"],"config-if","Le port ne deviendra jamais trunk."],["Forcer le port en trunk.",["switchport mode trunk"],"config-if","Mode « activé » de DTP."],["Mettre le port en mode DTP qui demande activement le trunk.",["switchport mode dynamic desirable"],"config-if","desirable = actif ; auto = passif."],["Désactiver la négociation DTP sur le port.",["switchport nonegotiate"],"config-if","Plus aucun message DTP envoyé."],["Définir le VLAN natif 99 sur le trunk.",["switchport trunk native vlan 99"],"config-if","Identique des deux côtés."],["N'autoriser que les VLAN 10, 20 et 99 sur le trunk.",["switchport trunk allowed vlan 10,20,99"],"config-if","Liste séparée par des virgules, sans espace."],["Remettre le port dans le VLAN 1.",["no switchport access vlan"],"config-if","Le VLAN 1 est le VLAN par défaut."],["Afficher la liste des VLAN et de leurs ports.",["show vlan brief","sh vlan brief","show vlan br"],"exec privilégié","La commande de vérification la plus utilisée."],["Afficher les trunks du commutateur.",["show interfaces trunk","show interface trunk","sh int trunk"],"exec privilégié","VLAN natif et VLAN autorisés compris."],["Mettre le commutateur dans le domaine VTP « rsi ».",["vtp domain rsi"],"configuration globale","Nom de 1 à 32 caractères."],["Passer le commutateur en mode VTP client.",["vtp mode client"],"configuration globale","Les clients ne créent pas de VLAN."],["Afficher le mode, le domaine et le numéro de révision VTP.",["show vtp status","sh vtp status"],"exec privilégié","À vérifier avant de brancher un commutateur."],["Lier la sous-interface en cours au VLAN 30 (802.1Q).",["encapsulation dot1q 30","encapsulation dot1Q 30"],"config-subif","Avant l'adresse IP."],["Créer une route statique par défaut vers 10.0.0.1.",["ip route 0.0.0.0 0.0.0.0 10.0.0.1"],"configuration globale","Marquée S* dans la table."],["Faire du commutateur le pont racine du VLAN 10 (méthode automatique).",["spanning-tree vlan 10 root primary"],"configuration globale","Priorité 24 576 ou 4 096 sous la plus faible."],["Faire du commutateur le pont racine de secours du VLAN 1.",["spanning-tree vlan 1 root secondary"],"configuration globale","Priorité 28 672."],["Donner la priorité 4096 au commutateur pour le VLAN 1.",["spanning-tree vlan 1 priority 4096"],"configuration globale","Multiple de 4 096."],["Activer PortFast sur le port en cours.",["spanning-tree portfast"],"config-if","Seulement vers un PC ou un serveur."],["Activer Rapid PVST+.",["spanning-tree mode rapid-pvst"],"configuration globale","Un arbre rapide par VLAN."],["Afficher la racine, les rôles et les coûts STP.",["show spanning-tree","sh spanning-tree"],"exec privilégié","Ajouter detail pour plus d'informations."],["Mettre les ports sélectionnés dans le canal 1 en LACP actif.",["channel-group 1 mode active"],"config-if-range","active/passive = LACP."],["Mettre les ports sélectionnés dans le canal 2 en PAgP actif.",["channel-group 2 mode desirable"],"config-if-range","desirable/auto = PAgP."],["Forcer les ports sélectionnés dans le canal 1 sans négociation.",["channel-group 1 mode on"],"config-if-range","Ne fonctionne qu'avec on en face."],["Afficher un résumé de tous les EtherChannel.",["show etherchannel summary","sh etherchannel summary"],"exec privilégié","Une ligne par canal."],["Configurer l'IP virtuelle HSRP 10.1.1.254 pour le groupe 1.",["standby 1 ip 10.1.1.254"],"config-if","Les PC prennent cette IP comme passerelle."],["Donner la priorité HSRP 150 dans le groupe 1.",["standby 1 priority 150"],"config-if","Défaut 100, la plus haute gagne."],["Autoriser la préemption HSRP dans le groupe 1.",["standby 1 preempt"],"config-if","Indispensable avec track."],["Activer EIGRP avec le système autonome 100.",["router eigrp 100"],"configuration globale","Même numéro sur tous les routeurs."],["Désactiver le résumé automatique EIGRP.",["no auto-summary"],"config-router","Pour les réseaux non contigus."],["Annoncer la route statique par défaut aux voisins EIGRP.",["redistribute static"],"config-router","Elle arrive en D*EX."],["Afficher les voisins EIGRP.",["show ip eigrp neighbors","sh ip eigrp neighbors","show ip eigrp neighbor"],"exec privilégié","Q Cnt doit valoir 0."],["Afficher les successeurs et successeurs potentiels EIGRP.",["show ip eigrp topology","sh ip eigrp topology"],"exec privilégié","P = passif, A = actif."],["Indiquer que le lien série fait réellement 128 kbit/s.",["bandwidth 128"],"config-if","En kbit/s ; sert aux métriques EIGRP et OSPF."],["Activer OSPF avec le processus 10.",["router ospf 10"],"configuration globale","Numéro local."],["Activer OSPF en zone 0 sur 192.168.1.0/24.",["network 192.168.1.0 0.0.0.255 area 0"],"config-router","Masque générique obligatoire."],["Fixer l'ID de routeur OSPF à 2.2.2.2.",["router-id 2.2.2.2"],"config-router","Prioritaire sur les loopbacks."],["Redémarrer le processus OSPF pour appliquer un nouvel ID.",["clear ip ospf process"],"exec privilégié","Ou redémarrer le routeur."],["Mettre la bande passante de référence OSPF à 10 Gbit/s.",["auto-cost reference-bandwidth 10000"],"config-router","Valeur en Mbit/s, sur tous les routeurs."],["Fixer le coût OSPF de l'interface à 100.",["ip ospf cost 100"],"config-if","Sans passer par la bande passante."],["Empêcher le routeur de devenir DR ou BDR sur cette interface.",["ip ospf priority 0"],"config-if","Priorité 0."],["Propager la route par défaut dans OSPF.",["default-information originate"],"config-router","Elle arrive en O*E2."],["Afficher les voisins OSPF.",["show ip ospf neighbor","sh ip ospf neighbor","show ip ospf neighbors"],"exec privilégié","FULL avec DR et BDR, 2WAY entre DROther."],["Récapituler 10.1.0.0/22 de la zone 1 sur l'ABR.",["area 1 range 10.1.0.0 255.255.252.0"],"config-router","Résumé interzone (LSA 3)."],["Afficher la LSDB OSPF.",["show ip ospf database","sh ip ospf database"],"exec privilégié","Une base par zone sur un ABR."]] };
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
      if (t === '``') {
        h += flushP(p); p = [];
        const q = []; i++;
        while (i < L.length && L[i].trim() !== '``') { q.push(L[i].replace(/\s+$/, '')); i++; }
        i++;
        h += '<pre class="cli">' + q.map(x => U.esc(x).replace(/^([\w-]+(?:\([\w-]+\))?#)/, '<span class="pr">$1</span>')).join('\n') + '</pre>';
        continue;
      }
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

/* Labo d'exercices CCNA 3 : générateurs illimités avec correction pas à pas.
   Un champ est numérique { l, a, tol, u }, à choix { l, o: [...], a } ou texte { l, txt: [réponses acceptées] }. */
const N = U.n;
const mac = () => Array.from({ length: 3 }, () => Math.floor(Math.random() * 65536).toString(16).padStart(4, '0')).join('.');
const ipTxt = t => t.join('.');
const ipNum = t => ((t[0] * 256 + t[1]) * 256 + t[2]) * 256 + t[3];
const cmpIp = (a, b) => ipNum(a) - ipNum(b);
const tab = (h, rows) => `<div class="tw" style="margin-top:10px"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const STP_COUT = { '10 Mbit/s': 100, '100 Mbit/s': 19, '1 Gbit/s': 4, '10 Gbit/s': 2 };

const LABO = [
  {
    id: 'racine', titre: 'Élection du pont racine (STP)', ch: 'Chapitre 5', ic: '★',
    desc: 'Le plus petit BID gagne : priorité, puis adresse MAC.',
    methode: ["Le BID = priorité + ID système étendu (numéro de VLAN) + adresse MAC.", "Comparer d'abord les priorités : la plus FAIBLE gagne.", "En cas d'égalité, la plus petite adresse MAC (en hexadécimal) gagne.", "Priorité affichée = priorité configurée + numéro de VLAN (ex. 32768 + 1 = 32769)."],
    gen() {
      const vlan = U.pick([1, 1, 10, 20, 99]);
      const egal = Math.random() < 0.45;
      const sw = ['S1', 'S2', 'S3', 'S4'].map(n => ({ n, p: egal ? 32768 : U.pick([4096, 8192, 24576, 28672, 32768, 32768, 32768, 61440]), m: mac() }));
      const tri = sw.slice().sort((a, b) => a.p - b.p || a.m.localeCompare(b.m));
      const r = tri[0], memeP = sw.filter(x => x.p === r.p).length > 1;
      return {
        enonce: `Quatre commutateurs participent au STP du <b>VLAN ${vlan}</b>. Voici leur priorité configurée et leur adresse MAC.` + tab(['Commutateur', 'Priorité', 'Adresse MAC'], sw.map(x => [x.n, N(x.p, 0), `<code>${x.m}</code>`])),
        champs: [{ l: 'Pont racine', o: sw.map(x => x.n), a: r.n }, { l: 'Priorité affichée du pont racine (avec ID système étendu)', a: r.p + vlan, tol: 0, u: '' }],
        etapes: [`Plus petite priorité : ${N(r.p, 0)}${memeP ? ', partagée par ' + sw.filter(x => x.p === r.p).map(x => x.n).join(', ') : ', détenue par ' + r.n + ' seul'}.`,
          memeP ? `Égalité de priorité : on compare les adresses MAC. La plus petite est ${r.m} (${r.n}).` : 'Pas d\'égalité : inutile de regarder les adresses MAC.',
          `Pont racine : ${r.n}.`, `Priorité affichée = ${N(r.p, 0)} + ${vlan} (VLAN) = ${N(r.p + vlan, 0)}.`],
      };
    },
  },
  {
    id: 'portracine', titre: 'Coût du chemin et port racine (STP)', ch: 'Chapitre 5', ic: '⇄',
    desc: 'Somme des coûts de port, le plus petit total devient le port racine.',
    methode: ["Coûts IEEE : 10 Gbit/s = 2, 1 Gbit/s = 4, 100 Mbit/s = 19, 10 Mbit/s = 100.", "Coût du chemin = somme des coûts des liaisons traversées jusqu'au pont racine.", "Le port qui a le coût de chemin le plus faible devient port racine.", "Égalité de coût : priorité de port la plus faible, puis ID de port le plus faible (F0/1 avant F0/2)."],
    gen() {
      const v = Object.keys(STP_COUT);
      const l1 = U.pick(v.slice(1)), l2 = U.pick(v.slice(1)), l3 = U.pick(v.slice(1));
      const cA = STP_COUT[l1], cB = STP_COUT[l2] + STP_COUT[l3];
      const port = cA < cB ? 'F0/1' : cB < cA ? 'F0/2' : 'F0/1';
      return {
        enonce: `S1 est le pont racine. Le commutateur <b>S3</b> l'atteint par deux chemins :<ul><li>par son port <b>F0/1</b>, directement relié à S1 par une liaison à <b>${l1}</b> ;</li><li>par son port <b>F0/2</b>, relié à S2 par une liaison à <b>${l2}</b>, S2 étant relié à S1 par une liaison à <b>${l3}</b>.</li></ul>Les priorités de port sont à la valeur par défaut (128).`,
        champs: [{ l: 'Coût du chemin par F0/1', a: cA, tol: 0, u: '' }, { l: 'Coût du chemin par F0/2', a: cB, tol: 0, u: '' }, { l: 'Port racine de S3', o: ['F0/1', 'F0/2'], a: port }],
        etapes: [`Par F0/1 : une liaison à ${l1} → coût ${cA}.`, `Par F0/2 : ${l2} (${STP_COUT[l2]}) + ${l3} (${STP_COUT[l3]}) = ${cB}.`,
          cA === cB ? `Égalité (${cA}) : les priorités de port sont égales (128), on prend l'ID de port le plus faible : 128.1 (F0/1).` : `Le plus petit coût est ${Math.min(cA, cB)} : le port racine est ${port}.`,
          `L'autre port de S3 n'est pas port racine : il sera désigné ou bloqué selon l'élection sur son segment.`],
      };
    },
  },
  {
    id: 'dtp', titre: 'Négociation DTP', ch: 'Chapitre 3', ic: '⇋',
    desc: 'Trunk ou accès ? La matrice des modes DTP.',
    methode: ["access : jamais de trunk.", "trunk (actif) : trunk avec trunk, dynamic auto ou dynamic desirable.", "dynamic desirable : demande le trunk, l'obtient avec trunk, desirable ou auto.", "dynamic auto : attend qu'on le lui demande. auto + auto = accès.", "trunk + access : configuration non recommandée (incohérente)."],
    gen() {
      const M = ['access', 'trunk', 'dynamic auto', 'dynamic desirable'];
      const a = U.pick(M), b = U.pick(M);
      const set = [a, b].sort().join('+');
      const r = set === 'access+trunk' ? 'Non recommandé' : (a === 'access' || b === 'access') ? 'Accès' : set === 'dynamic auto+dynamic auto' ? 'Accès' : 'Trunk';
      const pourquoi = { 'Non recommandé': "Un côté force le trunk, l'autre force l'accès : la liaison est incohérente, à corriger.", 'Accès': a === 'access' || b === 'access' ? 'Un port en mode access ne forme jamais de trunk.' : 'Les deux côtés sont passifs (auto) : personne ne demande le trunk.', 'Trunk': "Au moins un côté demande ou impose le trunk et l'autre accepte." }[r];
      return {
        enonce: `Le port F0/1 de S1 est en mode <b>switchport mode ${a}</b> et le port F0/1 de S2, en face, est en mode <b>switchport mode ${b}</b>. DTP est actif des deux côtés.`,
        champs: [{ l: 'Résultat sur la liaison', o: ['Trunk', 'Accès', 'Non recommandé'], a: r }],
        etapes: [`S1 : ${a} ; S2 : ${b}.`, pourquoi, `Résultat : ${r}.`, 'Bonne pratique : configurer le trunk de façon statique (switchport mode trunk) des deux côtés.'],
      };
    },
  },
  {
    id: 'etherchannel', titre: 'Modes EtherChannel', ch: 'Chapitre 6', ic: '≡',
    desc: 'PAgP, LACP ou on : le canal se forme-t-il ?',
    methode: ["auto et desirable = PAgP (Cisco). active et passive = LACP (IEEE 802.3ad).", "Il faut au moins un côté actif : desirable (PAgP) ou active (LACP).", "auto + auto ou passive + passive : rien ne se forme.", "on ne négocie pas : il ne marche qu'avec on.", "PAgP et LACP ne sont pas compatibles entre eux."],
    gen() {
      const M = ['on', 'desirable', 'auto', 'active', 'passive'];
      const a = U.pick(M), b = U.pick(M);
      const proto = m => m === 'on' ? 'aucun' : (m === 'auto' || m === 'desirable') ? 'PAgP' : 'LACP';
      let ok, p, raison;
      if (a === 'on' || b === 'on') { ok = a === b; p = ok ? 'Aucun (statique)' : 'Aucun'; raison = ok ? 'on + on : canal forcé sans négociation.' : 'Le côté on ne négocie pas, l\'autre attend une négociation : pas de canal.'; }
      else if (proto(a) !== proto(b)) { ok = false; p = 'Aucun'; raison = `${a} parle ${proto(a)}, ${b} parle ${proto(b)} : PAgP et LACP sont incompatibles.`; }
      else { const passif = ['auto', 'passive']; ok = !(passif.includes(a) && passif.includes(b)); p = ok ? proto(a) : 'Aucun'; raison = ok ? `Au moins un côté est actif (${a === 'desirable' || a === 'active' ? a : b}) : la négociation ${proto(a)} aboutit.` : `Les deux côtés sont passifs (${a}) : personne n'entame la négociation.`; }
      const g = U.pick([1, 2, 3]);
      return {
        enonce: `S1 : <code>channel-group ${g} mode ${a}</code> sur F0/1 à F0/2. S2 : <code>channel-group ${g} mode ${b}</code> sur ses ports en face. Vitesse, duplex et VLAN sont identiques.`,
        champs: [{ l: "L'EtherChannel se forme-t-il ?", o: ['Oui', 'Non'], a: ok ? 'Oui' : 'Non' }, { l: 'Protocole de négociation utilisé', o: ['PAgP', 'LACP', 'Aucun (statique)', 'Aucun'], a: p }],
        etapes: [`S1 en ${a} (${proto(a)}), S2 en ${b} (${proto(b)}).`, raison, `Résultat : ${ok ? 'le canal Port-channel ' + g + ' se forme' : 'pas de canal'} ; protocole : ${p}.`],
      };
    },
  },
  {
    id: 'vtp', titre: 'VTP : qui écrase qui ?', ch: 'Chapitre 4', ic: '↻',
    desc: 'Le numéro de révision le plus élevé gagne.',
    methode: ["Même domaine VTP (et même mot de passe) : sinon les annonces sont ignorées.", "Un commutateur transparent ne prend pas les VLAN des autres (il relaie seulement).", "Entre serveur et client du même domaine, la base qui a le numéro de révision le PLUS ÉLEVÉ écrase les autres.", "Chaque création, suppression ou renommage de VLAN sur le serveur ajoute 1 au numéro."],
    gen() {
      const dom = U.pick(['cisco', 'rsi', 'campus']);
      const revD = U.rnd(4, 30), revN = U.rnd(0, 40);
      const mode = U.pick(['client', 'serveur', 'transparent']);
      const autreDom = Math.random() < 0.2;
      const nbN = U.rnd(1, 3), nbD = U.rnd(5, 9);
      let r, rev, raison;
      if (autreDom) { r = 'Rien ne change'; rev = revD; raison = 'Le nouveau commutateur est dans un autre domaine VTP : ses annonces sont ignorées.'; }
      else if (mode === 'transparent') { r = 'Rien ne change'; rev = revD; raison = 'En mode transparent, il garde ses VLAN locaux et ne les propage pas.'; }
      else if (revN > revD) { r = 'Le nouveau écrase les VLAN du domaine'; rev = revN; raison = `Sa révision ${revN} est supérieure à ${revD} : tout le domaine adopte sa base (${nbN} VLAN seulement). C'est le scénario catastrophe du cours.`; }
      else { r = 'Le nouveau prend les VLAN du domaine'; rev = revD; raison = `Sa révision ${revN} n'est pas supérieure à ${revD} : il se synchronise sur le domaine.`; }
      return {
        enonce: `Le domaine VTP <b>${dom}</b> compte ${nbD} VLAN, numéro de révision <b>${revD}</b>. On branche en trunk un commutateur venu d'un autre site : mode <b>${mode}</b>, domaine <b>${autreDom ? dom + '2' : dom}</b>, ${nbN} VLAN, numéro de révision <b>${revN}</b>.`,
        champs: [{ l: 'Que se passe-t-il ?', o: ['Le nouveau écrase les VLAN du domaine', 'Le nouveau prend les VLAN du domaine', 'Rien ne change'], a: r }, { l: 'Numéro de révision du domaine après coup', a: rev, tol: 0, u: '' }],
        etapes: [`Domaine identique ? ${autreDom ? 'Non' : 'Oui'}. Mode du nouveau : ${mode}.`, raison, `Révision du domaine ensuite : ${rev}.`, "Prévention : avant d'ajouter un commutateur, remettre sa révision à 0 (changer de domaine ou passer en transparent puis revenir, ou effacer vlan.dat et redémarrer)."],
      };
    },
  },
  {
    id: 'hsrp', titre: 'Élection HSRP', ch: 'Chapitre 6', ic: '⛁',
    desc: 'Priorité la plus haute, puis adresse IP la plus haute.',
    methode: ["Priorité de 1 à 255, 100 par défaut : la plus HAUTE gagne.", "Égalité de priorité : l'adresse IP d'interface la plus HAUTE gagne.", "Le 2e devient Standby, les autres restent en écoute.", "Le suivi d'interface (track) retire une valeur à la priorité si l'interface tombe.", "Sans preempt, un routeur qui retrouve la meilleure priorité ne reprend pas la main."],
    gen() {
      const net = U.pick([[192, 168, 0], [192, 168, 1], [10, 1, 10]]);
      const rs = ['R1', 'R2', 'R3'].map((n, i) => ({ n, p: U.pick([100, 100, 100, 105, 110, 120, 150]), ip: [...net, 1 + i] }));
      const track = Math.random() < 0.4;
      let dec = 0, cible = null;
      if (track) { cible = rs.slice().sort((a, b) => b.p - a.p || cmpIp(b.ip, a.ip))[0]; dec = U.pick([10, 11, 20, 30, 60]); }
      const eff = rs.map(r => Object.assign({}, r, { e: r === cible ? r.p - dec : r.p }));
      const tri = eff.slice().sort((a, b) => b.e - a.e || cmpIp(b.ip, a.ip));
      const g = U.rnd(1, 20);
      return {
        enonce: `Trois routeurs partagent l'IP virtuelle <b>${ipTxt([...net, 254])}</b> (groupe HSRP ${g}). Tous ont <b>preempt</b>.` + tab(['Routeur', 'Adresse IP', 'Priorité'], rs.map(r => [r.n, ipTxt(r.ip), r.p])) + (track ? `<p>${cible.n} suit son interface WAN avec un décrément de <b>${dec}</b>, et cette interface vient de <b>tomber</b>.</p>` : ''),
        champs: [{ l: 'Routeur actif', o: rs.map(r => r.n), a: tri[0].n }, { l: 'Routeur en veille (standby)', o: rs.map(r => r.n), a: tri[1].n }, { l: 'Adresse MAC virtuelle (HSRP v1)', txt: ['0000.0c07.ac' + g.toString(16).padStart(2, '0')], u: '' }],
        etapes: [track ? `${cible.n} perd ${dec} : ${cible.p} − ${dec} = ${cible.p - dec}.` : 'Pas de suivi d\'interface : on compare les priorités configurées.',
          `Classement : ${tri.map(r => `${r.n} (${r.e}, ${ipTxt(r.ip)})`).join(' > ')}.`, `Actif : ${tri[0].n}. Standby : ${tri[1].n}.`,
          `MAC virtuelle HSRP v1 = 0000.0c07.acXX, XX = numéro de groupe en hexadécimal : ${g} → ${g.toString(16).padStart(2, '0')}.`],
      };
    },
  },
  {
    id: 'eigrp', titre: 'Métrique EIGRP', ch: 'Chapitre 7', ic: 'Σ',
    desc: '256 × (10 000 000 / BP min + somme des délais / 10).',
    methode: ["Repérer toutes les interfaces de SORTIE jusqu'au réseau.", "Bande passante : la plus LENTE (en kbit/s). Partie BP = partie entière de 10 000 000 / BP min, × 256.", "Délai : additionner les délais (µs), diviser par 10, × 256.", "Métrique = partie BP + partie délai.", "Délais par défaut : série 20 000 µs, FastEthernet 100 µs, GigabitEthernet 10 µs."],
    gen() {
      const SER = [64, 128, 256, 512, 768, 1024, 1544, 2048];
      const typ = [
        { t: 'Série', bw: () => U.pick(SER), d: 20000 },
        { t: 'FastEthernet', bw: () => 100000, d: 100 },
        { t: 'GigabitEthernet', bw: () => 1000000, d: 10 },
      ];
      const n = U.pick([2, 2, 3]);
      const it = [U.pick([typ[0], typ[0], typ[1]])];
      while (it.length < n) it.push(U.pick(typ));
      it.reverse();
      const sauts = it.map((x, i) => ({ r: 'R' + (i + 1), t: x.t, bw: x.bw(), d: x.d }));
      const min = Math.min(...sauts.map(x => x.bw)), q = Math.floor(10000000 / min), pBw = q * 256;
      const sd = sauts.reduce((s, x) => s + x.d, 0), pD = sd / 10 * 256;
      return {
        enonce: `Le paquet part de R1 vers le réseau 192.168.${U.rnd(1, 50)}.0/24, en passant par les interfaces de sortie suivantes :` + tab(['Routeur', 'Interface de sortie', 'Bande passante (kbit/s)', 'Délai (µs)'], sauts.map(x => [x.r, x.t, N(x.bw, 0), N(x.d, 0)])) + '<p>Valeurs K par défaut (K1 = K3 = 1).</p>',
        champs: [{ l: 'Partie bande passante', a: pBw, tol: 0, u: '' }, { l: 'Partie délai', a: pD, tol: 0, u: '' }, { l: 'Métrique EIGRP (distance de faisabilité)', a: pBw + pD, tol: 0, u: '' }],
        etapes: [`Bande passante la plus lente : ${N(min, 0)} kbit/s.`, `10 000 000 / ${N(min, 0)} = ${N(10000000 / min, 3)} → partie entière ${N(q, 0)} ; × 256 = ${N(pBw, 0)}.`,
          `Somme des délais : ${sauts.map(x => N(x.d, 0)).join(' + ')} = ${N(sd, 0)} µs ; / 10 = ${N(sd / 10, 0)} ; × 256 = ${N(pD, 0)}.`, `Métrique = ${N(pBw, 0)} + ${N(pD, 0)} = ${N(pBw + pD, 0)}.`],
      };
    },
  },
  {
    id: 'dual', titre: 'DUAL : successeur et successeur potentiel', ch: 'Chapitre 7', ic: '⑂',
    desc: 'FD, RD et condition de faisabilité (RD < FD).',
    methode: ["Pour chaque voisin : coût total = distance que JE calcule en passant par lui.", "Successeur : le voisin au coût total le plus faible. Ce coût est la FD (distance de faisabilité).", "RD (distance annoncée) : le coût du voisin lui-même jusqu'au réseau.", "Successeur potentiel : un autre voisin dont la RD est STRICTEMENT inférieure à la FD.", "Sans successeur potentiel, la route passe en état actif si le successeur tombe (requêtes aux voisins)."],
    gen() {
      const base = U.rnd(20, 60) * 51200;
      const vs = ['R2', 'R3', 'R4'].map(n => { const rd = U.rnd(1, 90) * 25600 + U.pick([28160, 156160, 2172416, 0]); return { n, rd, tot: rd + U.pick([base, base / 2, base * 2, 2169856]) }; });
      const tri = vs.slice().sort((a, b) => a.tot - b.tot);
      if (tri[0].tot === tri[1].tot) tri[1].tot += 25600;
      const s = tri[0], fd = s.tot;
      const fs = tri.slice(1).filter(v => v.rd < fd).sort((a, b) => a.tot - b.tot);
      return {
        enonce: `R1 a trois voisins EIGRP pour atteindre 10.${U.rnd(1, 9)}.0.0/16.` + tab(['Voisin', 'Distance annoncée (RD)', 'Coût total depuis R1'], vs.map(v => [v.n, N(v.rd, 0), N(v.tot, 0)])),
        champs: [{ l: 'Successeur', o: vs.map(v => v.n), a: s.n }, { l: 'Distance de faisabilité (FD)', a: fd, tol: 0, u: '' }, { l: 'Successeur potentiel (le meilleur)', o: [...vs.map(v => v.n), 'Aucun'], a: fs.length ? fs[0].n : 'Aucun' }],
        etapes: [`Plus petit coût total : ${s.n} avec ${N(fd, 0)} → successeur, FD = ${N(fd, 0)}.`,
          ...tri.slice(1).map(v => `${v.n} : RD ${N(v.rd, 0)} ${v.rd < fd ? '<' : '≥'} FD ${N(fd, 0)} → ${v.rd < fd ? 'condition remplie, successeur potentiel' : 'condition non remplie'}.`),
          fs.length ? `Meilleur successeur potentiel : ${fs[0].n} (coût total ${N(fs[0].tot, 0)}). Il sera utilisé immédiatement si ${s.n} tombe.` : 'Aucun successeur potentiel : si le successeur tombe, DUAL passe la route en état actif et interroge les voisins.'],
      };
    },
  },
  {
    id: 'ospfcout', titre: 'Coût OSPF', ch: 'Chapitre 8', ic: '∑',
    desc: 'Coût = bande passante de référence / bande passante, cumulé.',
    methode: ["Coût d'une interface = 10^8 / bande passante en bit/s (référence 100 Mbit/s), partie entière, minimum 1.", "Avec auto-cost reference-bandwidth X (en Mbit/s) : coût = X / bande passante en Mbit/s.", "Coût d'une route = somme des coûts des interfaces de SORTIE jusqu'au réseau (y compris l'interface du réseau de destination).", "T1 (1 544 kbit/s) = 64 ; 64 kbit/s = 1 562 ; FastEthernet = 1 avec la référence par défaut."],
    gen() {
      const ref = U.pick([100, 100, 100, 1000, 10000]);
      const BW = [[64, '64 kbit/s'], [128, '128 kbit/s'], [256, '256 kbit/s'], [512, '512 kbit/s'], [1544, '1 544 kbit/s (T1)'], [2048, '2 048 kbit/s'], [10000, '10 Mbit/s'], [100000, '100 Mbit/s'], [1000000, '1 Gbit/s']];
      const n = U.pick([2, 3]);
      const sauts = Array.from({ length: n }, (_, i) => { const b = i === n - 1 ? U.pick(BW.slice(6)) : U.pick(BW); return { b, c: Math.max(1, Math.floor(ref * 1000 / b[0])) }; });
      const tot = sauts.reduce((s, x) => s + x.c, 0);
      return {
        enonce: `Bande passante de référence : <b>${N(ref, 0)} Mbit/s</b>${ref === 100 ? ' (valeur par défaut)' : ` (auto-cost reference-bandwidth ${ref})`}. La route vers le réseau de destination traverse ces interfaces de sortie, la dernière étant le LAN de destination :` + tab(['Interface', 'Bande passante'], sauts.map((x, i) => ['Sortie ' + (i + 1), x.b[1]])),
        champs: [...sauts.map((x, i) => ({ l: `Coût de la sortie ${i + 1}`, a: x.c, tol: 0, u: '' })), { l: 'Coût total de la route', a: tot, tol: 0, u: '' }],
        etapes: [...sauts.map((x, i) => `Sortie ${i + 1} : ${N(ref * 1000, 0)} kbit/s / ${N(x.b[0], 0)} kbit/s = ${N(ref * 1000 / x.b[0], 2)} → ${x.c}${ref * 1000 / x.b[0] < 1 ? ' (minimum 1)' : ''}.`), `Total : ${sauts.map(x => x.c).join(' + ')} = ${tot}.`],
      };
    },
  },
  {
    id: 'rid', titre: "ID de routeur OSPF", ch: 'Chapitre 8', ic: 'ID',
    desc: 'router-id, sinon loopback la plus haute, sinon IP active la plus haute.',
    methode: ["1. La commande router-id, si elle est configurée.", "2. Sinon : l'adresse IP la plus ÉLEVÉE des interfaces de bouclage (loopback).", "3. Sinon : l'adresse IP la plus élevée des interfaces physiques ACTIVES (up), même hors commande network.", "Après un changement : clear ip ospf process (ou redémarrage)."],
    gen() {
      const cas = U.pick(['rid', 'lo', 'lo', 'phy', 'phy']);
      const ips = () => [U.pick([10, 172, 192]), U.rnd(0, 255), U.rnd(0, 255), U.rnd(1, 254)];
      const phys = ['G0/0', 'G0/1', 'S0/0/0'].map(n => ({ n, ip: ips(), up: Math.random() < 0.7 }));
      if (!phys.some(p => p.up)) phys[0].up = true;
      const los = cas === 'phy' ? [] : Array.from({ length: U.pick([1, 2]) }, (_, i) => ({ n: 'Loopback' + i, ip: ips(), up: true }));
      const rid = cas === 'rid' ? [U.rnd(1, 9), U.rnd(1, 9), U.rnd(1, 9), U.rnd(1, 9)] : null;
      const hautP = phys.filter(p => p.up).sort((a, b) => cmpIp(b.ip, a.ip))[0];
      const hautMax = phys.slice().sort((a, b) => cmpIp(b.ip, a.ip))[0];
      const res = rid ? rid : los.length ? los.slice().sort((a, b) => cmpIp(b.ip, a.ip))[0].ip : hautP.ip;
      const opts = U.shuffle([...new Set([ipTxt(res), ...phys.map(p => ipTxt(p.ip)), ...los.map(l => ipTxt(l.ip))])]).slice(0, 6);
      if (!opts.includes(ipTxt(res))) opts[0] = ipTxt(res);
      return {
        enonce: 'Interfaces du routeur :' + tab(['Interface', 'Adresse IP', 'État'], [...phys, ...los].map(p => [p.n, ipTxt(p.ip), p.up ? 'up' : '<b>down</b>'])) + (rid ? `<p>Configuration OSPF : <code>router-id ${ipTxt(rid)}</code></p>` : '<p>Aucune commande router-id n\'est configurée.</p>'),
        champs: [{ l: 'ID de routeur OSPF', o: opts, a: ipTxt(res) }],
        etapes: [rid ? `router-id configuré : il passe avant tout → ${ipTxt(rid)}.` : 'Pas de router-id.',
          !rid && los.length ? `Il y a des loopbacks : on prend la plus élevée → ${ipTxt(res)} (les interfaces physiques sont ignorées).` : !rid ? `Pas de loopback : adresse IP la plus élevée parmi les interfaces actives → ${ipTxt(res)}.` : 'Les loopbacks et interfaces physiques ne comptent pas.',
          !rid && !los.length && !hautMax.up ? `Piège : ${ipTxt(hautMax.ip)} (${hautMax.n}) est plus élevée mais l'interface est down.` : 'Vérification : show ip protocols ou show ip ospf.'],
      };
    },
  },
  {
    id: 'drbdr', titre: 'Élection DR / BDR (OSPF)', ch: 'Chapitre 8', ic: '◎',
    desc: 'Priorité d\'interface la plus haute, puis ID de routeur le plus haut.',
    methode: ["Seulement sur les réseaux à accès multiple (Ethernet), pas en point à point.", "Priorité d'interface (0 à 255, 1 par défaut) : la plus HAUTE devient DR, la 2e BDR.", "Égalité : l'ID de routeur le plus HAUT gagne.", "Priorité 0 : le routeur ne peut être ni DR ni BDR (DROther).", "Les autres sont DROther : contiguïté FULL avec DR et BDR, 2WAY entre eux."],
    gen() {
      const rs = ['RouterA', 'RouterB', 'RouterC', 'RouterD'].slice(0, U.pick([3, 4])).map(n => ({ n, p: U.pick([1, 1, 1, 0, 10, 50, 100, 255]), rid: [U.pick([1, 2, 3, 4, 5, 192]), U.rnd(0, 9), U.rnd(0, 99), U.rnd(1, 99)] }));
      if (rs.filter(r => r.p > 0).length < 2) rs[0].p = 1, rs[1].p = 1;
      const tri = rs.filter(r => r.p > 0).sort((a, b) => b.p - a.p || cmpIp(b.rid, a.rid));
      const adj = n => n * (n - 1) / 2;
      return {
        enonce: `Ces routeurs partagent le même réseau Ethernet et démarrent en même temps.` + tab(['Routeur', 'Priorité OSPF', 'ID de routeur'], rs.map(r => [r.n, r.p, ipTxt(r.rid)])),
        champs: [{ l: 'DR', o: rs.map(r => r.n), a: tri[0].n }, { l: 'BDR', o: rs.map(r => r.n), a: tri[1].n }, { l: 'Contiguïtés sans DR (formule n(n−1)/2)', a: adj(rs.length), tol: 0, u: '' }],
        etapes: [rs.some(r => r.p === 0) ? `Exclus (priorité 0) : ${rs.filter(r => r.p === 0).map(r => r.n).join(', ')}.` : 'Aucun routeur en priorité 0.',
          `Classement : ${tri.map(r => `${r.n} (prio ${r.p}, ID ${ipTxt(r.rid)})`).join(' > ')}.`, `DR : ${tri[0].n}, BDR : ${tri[1].n}, les autres DROther.`,
          `Sans DR, ${rs.length} routeurs formeraient ${rs.length} × ${rs.length - 1} / 2 = ${adj(rs.length)} contiguïtés.`],
      };
    },
  },
  {
    id: 'generique', titre: 'Masque générique et commande network', ch: 'Chapitres 7 et 8', ic: '*',
    desc: 'Générique = 255.255.255.255 − masque.',
    methode: ["Masque générique (wildcard) = 255.255.255.255 moins le masque de sous-réseau, octet par octet.", "OSPF : network adresse générique area id (le générique est obligatoire).", "EIGRP : network adresse [générique], dans router eigrp AS.", "Astuce : un générique 0.0.0.0 sur l'adresse de l'interface active exactement cette interface."],
    gen() {
      const pre = U.pick([24, 25, 26, 27, 28, 29, 30, 23, 22, 20, 16]);
      const m = []; for (let i = 0; i < 4; i++) { const b = Math.max(0, Math.min(8, pre - 8 * i)); m.push(256 - 2 ** (8 - b)); }
      const w = m.map(x => 255 - x);
      const ip = [U.pick([10, 172, 192]), U.rnd(0, 255), U.rnd(0, 255), U.rnd(1, 254)];
      if (ip[0] === 192) ip[1] = 168; if (ip[0] === 172) ip[1] = U.rnd(16, 31);
      const net = ip.map((x, i) => x & m[i]);
      const area = U.pick([0, 0, 1, 2]);
      return {
        enonce: `L'interface G0/0 a l'adresse <b>${ipTxt(ip)}/${pre}</b>. On veut l'activer dans OSPF, zone ${area}, en annonçant tout son réseau.`,
        champs: [{ l: 'Masque de sous-réseau', txt: [ipTxt(m)] }, { l: 'Masque générique', txt: [ipTxt(w)] }, { l: 'Adresse réseau', txt: [ipTxt(net)] }, { l: 'Commande network complète', txt: [`network ${ipTxt(net)} ${ipTxt(w)} area ${area}`] }],
        etapes: [`/${pre} → masque ${ipTxt(m)}.`, `Générique = 255.255.255.255 − ${ipTxt(m)} = ${ipTxt(w)}.`, `Adresse réseau = ${ipTxt(ip)} ET ${ipTxt(m)} = ${ipTxt(net)}.`, `Commande (mode config-router) : network ${ipTxt(net)} ${ipTxt(w)} area ${area}.`],
      };
    },
  },
  {
    id: 'recap', titre: 'Route récapitulative', ch: 'Chapitre 9', ic: '⊂',
    desc: 'Bits communs les plus à gauche = préfixe du résumé.',
    methode: ["Écrire les réseaux en binaire (seul l'octet qui change compte).", "Compter les bits identiques en partant de la gauche : c'est le préfixe.", "Garder ces bits, mettre le reste à 0 : c'est l'adresse du résumé.", "OSPF : résumé interzone sur l'ABR avec area id range adresse masque ; externe sur l'ASBR avec summary-address."],
    gen() {
      const a = U.pick([10, 172, 192]), b = a === 10 ? U.rnd(0, 50) : a === 172 ? U.rnd(16, 31) : 168;
      const taille = U.pick([2, 4, 4, 8]);
      const debut = U.rnd(0, 31) * 8;
      const nb = U.pick([2, 3, 4].filter(x => x <= taille));
      const choisis = U.shuffle(Array.from({ length: taille }, (_, i) => debut + i)).slice(0, nb).sort((x, y) => x - y);
      let communs = 8; for (const c of choisis) { while (communs > 0 && (c >> (8 - communs)) !== (choisis[0] >> (8 - communs))) communs--; }
      const pre = 16 + communs, base = (choisis[0] >> (8 - communs)) << (8 - communs);
      const masque3 = communs === 0 ? 0 : 256 - 2 ** (8 - communs);
      const area = U.pick([1, 2, 51]);
      return {
        enonce: `La zone ${area} contient les réseaux ${choisis.map(c => `<b>${a}.${b}.${c}.0/24</b>`).join(', ')}. L'ABR doit les annoncer en une seule route vers la zone 0.`,
        champs: [{ l: 'Préfixe du résumé', a: pre, tol: 0, u: 'bits' }, { l: 'Adresse du résumé', txt: [`${a}.${b}.${base}.0`] }, { l: "Commande sur l'ABR", txt: [`area ${area} range ${a}.${b}.${base}.0 255.255.${masque3}.0`] }],
        etapes: [...choisis.map(c => `${c} = ${c.toString(2).padStart(8, '0')}`), `Bits communs dans le 3e octet : ${communs} → préfixe /16 + ${communs} = /${pre}.`, `Adresse : ${a}.${b}.${base}.0/${pre} (masque 255.255.${masque3}.0).`, `Elle couvre ${2 ** (8 - communs)} réseaux /24 (de ${base} à ${base + 2 ** (8 - communs) - 1}), même si seuls ${nb} existent.`, `Commande : area ${area} range ${a}.${b}.${base}.0 255.255.${masque3}.0`],
      };
    },
  },
  {
    id: 'temps', titre: 'Temps de transmission', ch: 'Chapitre 1', ic: 'µs',
    desc: 'Temps = nombre de bits × temps bit.',
    methode: ["Temps bit = 1 / débit : 10 Mbit/s → 100 ns ; 100 Mbit/s → 10 ns ; 1 Gbit/s → 1 ns.", "Un octet = 8 bits.", "Temps de transmission = octets × 8 × temps bit.", "Exemple du cours : trame minimale de 64 octets à 10 Mbit/s = 51,2 µs ; 1 000 octets = 800 µs."],
    gen() {
      const deb = U.pick([[10, '10 Mbit/s', 100], [100, '100 Mbit/s', 10], [1000, '1 Gbit/s', 1]]);
      const oct = U.pick([64, 128, 512, 1000, 1500, 1518]);
      const t = oct * 8 * deb[2] / 1000;
      return {
        enonce: `Une trame Ethernet de <b>${oct} octets</b> est émise sur une liaison à <b>${deb[1]}</b>.`,
        champs: [{ l: 'Temps bit', a: deb[2], tol: 0, u: 'ns' }, { l: 'Nombre de bits', a: oct * 8, tol: 0, u: 'bits' }, { l: 'Temps de transmission', a: t, tol: 0.01, u: 'µs' }],
        etapes: [`Temps bit = 1 / ${deb[1]} = ${deb[2]} ns.`, `${oct} octets × 8 = ${N(oct * 8, 0)} bits.`, `${N(oct * 8, 0)} × ${deb[2]} ns = ${N(oct * 8 * deb[2], 0)} ns = ${N(t, 2)} µs.`],
      };
    },
  },
  {
    id: 'ios', titre: 'Quelle commande ?', ch: 'Tous les chapitres', ic: '>_',
    desc: 'Écrire la commande IOS exacte, sans le prompt.',
    methode: ["Écris la commande complète sans le prompt (sans « Switch(config)# »).", "Repère d'abord le mode : exécution privilégié (show), global (config), interface (config-if), routeur (config-router).", "Les mots-clés exacts comptent : switchport mode trunk, channel-group 1 mode active...", "La liste complète est dans « Commandes IOS »."],
    gen() {
      const c = U.pick(COURS.drill);
      return {
        enonce: `<p style="font-size:16px">${c[0]}</p><p class="muted">Mode : <b>${c[2]}</b></p>`,
        champs: [{ l: 'Commande', txt: c[1] }],
        etapes: [`Réponse : ${c[1][0]}`, ...(c[1].length > 1 ? [`Formes acceptées aussi : ${c[1].slice(1).join(' ; ')}`] : []), c[3]],
      };
    },
  },
];

export { U, LABO };
