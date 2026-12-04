/* Fichier généré par Revision_CCNA3/exporter_plateforme.cjs : ne pas modifier à la main. */
export const CHAPITRES: { id: string; titre: string; court: string }[] = [
 {
  "id": "m1",
  "titre": "Chapitre 1 : Commutation LAN et équipements",
  "court": "Commutation LAN"
 },
 {
  "id": "m2",
  "titre": "Chapitre 2 : Conception d'un réseau local",
  "court": "Conception LAN"
 },
 {
  "id": "m3",
  "titre": "Chapitre 3 : Les réseaux locaux virtuels (VLAN)",
  "court": "VLAN"
 },
 {
  "id": "m4",
  "titre": "Chapitre 4 : VTP et routage inter-VLAN",
  "court": "VTP et inter-VLAN"
 },
 {
  "id": "m5",
  "titre": "Chapitre 5 : Le protocole STP",
  "court": "STP"
 },
 {
  "id": "m6",
  "titre": "Chapitre 6 : EtherChannel et redondance de passerelle",
  "court": "EtherChannel et HSRP"
 },
 {
  "id": "m7",
  "titre": "Chapitre 7 : Le protocole EIGRP",
  "court": "EIGRP"
 },
 {
  "id": "m8",
  "titre": "Chapitre 8 : OSPF à zone unique",
  "court": "OSPF zone unique"
 },
 {
  "id": "m9",
  "titre": "Chapitre 9 : OSPF à zones multiples",
  "court": "OSPF multizone"
 }
];
/** Commande, effet, mode, chapitre. */
export const COMMANDES: [string, string, string, string][] = [["vlan 20","Crée le VLAN 20 (et entre dans sa configuration)","config","m3"],["name etudiant","Donne un nom au VLAN","config-vlan","m3"],["no vlan 20","Supprime le VLAN 20 (ses ports deviennent inactifs)","config","m3"],["delete flash:vlan.dat","Supprime tous les VLAN de la plage normale","exec privilégié","m3"],["switchport mode access","Met le port en mode accès (jamais trunk)","config-if","m3"],["switchport access vlan 20","Place le port dans le VLAN 20","config-if","m3"],["no switchport access vlan","Remet le port dans le VLAN 1","config-if","m3"],["switchport voice vlan 150","Ajoute le VLAN voix 150 au port","config-if","m3"],["switchport mode trunk","Force le port en trunk","config-if","m3"],["switchport mode dynamic desirable","Demande activement le trunk (DTP)","config-if","m3"],["switchport mode dynamic auto","Devient trunk seulement si l'autre le demande (DTP)","config-if","m3"],["switchport nonegotiate","Désactive l'envoi des messages DTP","config-if","m3"],["switchport trunk native vlan 99","Définit le VLAN natif du trunk","config-if","m3"],["switchport trunk allowed vlan 10,20,30,99","Limite les VLAN autorisés sur le trunk","config-if","m3"],["show vlan brief","Liste les VLAN et leurs ports","exec privilégié","m3"],["show interfaces f0/18 switchport","Mode, VLAN d'accès, natif et voix d'un port","exec privilégié","m3"],["show interfaces trunk","Liste les trunks, VLAN natif et VLAN autorisés","exec privilégié","m3"],["show dtp interface","État DTP des ports","exec privilégié","m3"],["switchport trunk encapsulation dot1q","Choisit l'encapsulation 802.1Q du trunk","config-if","m4"],["vtp domain cisco","Définit le domaine VTP","config","m4"],["vtp mode transparent","Passe en mode VTP transparent (ou server, client)","config","m4"],["vtp password motdepasse","Définit le mot de passe VTP","config","m4"],["vtp version 2","Passe en VTP version 2","config","m4"],["show vtp status","Mode, domaine, version, numéro de révision","exec privilégié","m4"],["show vtp counters","Compteurs des annonces VTP","exec privilégié","m4"],["interface fastethernet0/0.20","Crée une sous-interface (routeur sur un bâton)","config","m4"],["encapsulation dot1Q 20","Lie la sous-interface au VLAN 20","config-subif","m4"],["ip route 0.0.0.0 0.0.0.0 192.168.1.1","Route statique par défaut","config","m4"],["spanning-tree vlan 1 root primary","Fait du commutateur le pont racine (24 576)","config","m5"],["spanning-tree vlan 1 root secondary","Pont racine de secours (28 672)","config","m5"],["spanning-tree vlan 1 priority 24576","Fixe la priorité du pont (multiple de 4 096)","config","m5"],["spanning-tree cost 25","Change le coût STP d'un port","config-if","m5"],["spanning-tree port-priority 112","Change la priorité du port (pas de 16)","config-if","m5"],["spanning-tree portfast","Passe un port d'accès directement en acheminement","config-if","m5"],["spanning-tree bpduguard enable","Coupe le port PortFast qui reçoit une BPDU","config-if","m5"],["spanning-tree mode rapid-pvst","Active Rapid PVST+","config","m5"],["spanning-tree vlan 1 root primary diameter 5","Adapte les minuteurs à un diamètre de 5","config","m5"],["show spanning-tree","Racine, rôles, coûts et priorités des ports","exec privilégié","m5"],["interface range fa0/1 - 2","Sélectionne plusieurs interfaces","config","m6"],["channel-group 1 mode active","Ajoute les ports au canal 1 en LACP actif","config-if-range","m6"],["channel-group 1 mode desirable","Ajoute les ports au canal 1 en PAgP actif","config-if-range","m6"],["interface port-channel 1","Configure l'interface logique du canal","config","m6"],["show etherchannel summary","Une ligne par canal : ports, protocole, état","exec privilégié","m6"],["show interfaces port-channel 1","État de l'interface port-channel","exec privilégié","m6"],["standby 1 ip 192.168.0.254","Active HSRP groupe 1 avec l'IP virtuelle","config-if","m6"],["standby 1 priority 110","Priorité HSRP (défaut 100)","config-if","m6"],["standby 1 preempt","Reprend le rôle actif quand sa priorité redevient la meilleure","config-if","m6"],["standby 1 track serial0/0 11","Baisse la priorité de 11 si l'interface tombe","config-if","m6"],["glbp 1 ip 192.168.1.1","Active GLBP groupe 1 avec l'IP virtuelle","config-if","m6"],["show glbp","État GLBP (AVG, AVF, priorité, poids)","exec privilégié","m6"],["router eigrp 1","Active EIGRP, système autonome 1 (identique partout)","config","m7"],["network 172.16.0.0","Active EIGRP sur le réseau par classe","config-router","m7"],["network 192.168.10.8 0.0.0.3","Active EIGRP sur un sous-réseau précis","config-router","m7"],["no auto-summary","Désactive le résumé automatique","config-router","m7"],["passive-interface g0/0","N'envoie plus de Hello sur l'interface","config-router","m7"],["redistribute static","Annonce la route statique par défaut dans EIGRP","config-router","m7"],["ip summary-address eigrp 1 192.168.0.0 255.255.252.0","Résumé manuel EIGRP","config-if","m7"],["ip bandwidth-percent eigrp 1 50","Limite la bande passante utilisée par EIGRP","config-if","m7"],["ip hello-interval eigrp 1 10","Change le Hello EIGRP","config-if","m7"],["ip hold-time eigrp 1 30","Change le temps d'attente EIGRP","config-if","m7"],["bandwidth 64","Indique la bande passante réelle (kbit/s) pour les métriques","config-if","m7"],["show ip eigrp neighbors","Table de voisinage EIGRP","exec privilégié","m7"],["show ip eigrp topology","Successeurs et successeurs potentiels","exec privilégié","m7"],["show ip protocols","Protocoles actifs, AS, valeurs K, ID de routeur, réseaux","exec privilégié","m7"],["router ospf 1","Active OSPF, processus 1 (local)","config","m8"],["network 172.16.1.16 0.0.0.15 area 0","Active OSPF sur le réseau, en zone 0","config-router","m8"],["router-id 1.1.1.1","Fixe l'ID de routeur OSPF","config-router","m8"],["clear ip ospf process","Redémarre OSPF (applique un nouvel ID)","exec privilégié","m8"],["interface loopback 0","Crée une interface de bouclage","config","m8"],["ip ospf cost 1562","Fixe le coût OSPF de l'interface","config-if","m8"],["auto-cost reference-bandwidth 10000","Bande passante de référence en Mbit/s","config-router","m8"],["ip ospf priority 200","Priorité DR/BDR (0 = jamais DR)","config-if","m8"],["default-information originate","Propage la route par défaut dans OSPF","config-router","m8"],["ip ospf hello-interval 5","Change le Hello OSPF (identique des deux côtés)","config-if","m8"],["ip ospf dead-interval 20","Change l'intervalle Dead OSPF","config-if","m8"],["show ip ospf neighbor","Voisins OSPF et leur état (FULL, 2WAY)","exec privilégié","m8"],["show ip ospf interface","Zone, coût, minuteurs, DR/BDR des interfaces","exec privilégié","m8"],["area 1 range 10.1.0.0 255.255.252.0","Récapitulation interzone sur un ABR","config-router","m9"],["summary-address 172.16.0.0 255.255.0.0","Récapitulation externe sur un ASBR","config-router","m9"],["show ip ospf interface brief","Zone et coût de chaque interface OSPF","exec privilégié","m9"],["show ip route ospf","Routes OSPF seulement (O, O IA, O E2)","exec privilégié","m9"],["show ip ospf database","Contenu de la LSDB (une par zone sur un ABR)","exec privilégié","m9"]];
export const FORMULAIRE: { titre: string; f: string; ex: string; ch: string }[] = [
 {
  "titre": "Temps bit",
  "f": "Temps bit = 1 / débit",
  "ex": "10 Mbit/s → 100 ns ; 64 octets → 51,2 µs",
  "ch": "1"
 },
 {
  "titre": "Temps de transmission",
  "f": "octets × 8 × temps bit",
  "ex": "1 000 octets à 10 Mbit/s = 800 µs",
  "ch": "1"
 },
 {
  "titre": "Débit de transfert",
  "f": "nombre de ports × vitesse du port",
  "ex": "48 ports Gigabit → 48 Gbit/s",
  "ch": "2"
 },
 {
  "titre": "Priorité affichée STP",
  "f": "priorité + numéro de VLAN",
  "ex": "32 768 + 1 = 32 769",
  "ch": "5"
 },
 {
  "titre": "Pont racine",
  "f": "plus petit BID : priorité, puis MAC",
  "ex": "24 576 bat 32 768, quelle que soit la MAC",
  "ch": "5"
 },
 {
  "titre": "Coût de chemin STP",
  "f": "somme des coûts des ports jusqu'à la racine",
  "ex": "19 (direct) contre 38 (deux liens FE)",
  "ch": "5"
 },
 {
  "titre": "Élection HSRP",
  "f": "priorité la plus haute, puis IP la plus haute",
  "ex": "110 bat 100 ; MAC 0000.0c07.ac01 (groupe 1)",
  "ch": "6"
 },
 {
  "titre": "Métrique EIGRP",
  "f": "[10 000 000 / BP min (kbit/s) + Σ délais (µs) / 10] × 256",
  "ex": "2 499 840 + 514 560 = 3 014 400",
  "ch": "7"
 },
 {
  "titre": "Condition de faisabilité",
  "f": "RD du voisin < FD locale",
  "ex": "2 172 416 < 3 014 400 → R1 successeur potentiel",
  "ch": "7"
 },
 {
  "titre": "Coût OSPF",
  "f": "10^8 / bande passante (bit/s), minimum 1",
  "ex": "T1 = 64 ; 64 kbit/s = 1 562",
  "ch": "8"
 },
 {
  "titre": "Coût d'une route OSPF",
  "f": "Σ coûts des interfaces de sortie",
  "ex": "64 (T1) + 1 (FE) = 65",
  "ch": "8"
 },
 {
  "titre": "Contiguïtés sans DR",
  "f": "n (n − 1) / 2",
  "ex": "5 routeurs → 10 ; 10 → 45 ; 20 → 190",
  "ch": "8"
 },
 {
  "titre": "Élection DR/BDR",
  "f": "priorité la plus haute, puis ID de routeur le plus haut",
  "ex": "Priorité 0 = jamais DR",
  "ch": "8"
 },
 {
  "titre": "Masque générique",
  "f": "255.255.255.255 − masque",
  "ex": "/28 → 0.0.0.15 ; /30 → 0.0.0.3",
  "ch": "7-8"
 },
 {
  "titre": "Route récapitulative",
  "f": "bits communs à gauche → préfixe",
  "ex": "10.1.1.0 + 10.1.2.0 → 10.1.0.0/22",
  "ch": "9"
 }
];
export const CHIFFRES: [string, string][] = [["1 à 1005","VLAN plage normale (vlan.dat)"],["1006 à 4094","VLAN plage étendue"],["0x8100","TPID de 802.1Q"],["12 bits","VID : 4 096 VLAN"],["5 min","annonce de résumé VTP"],["32 768","priorité STP par défaut"],["4 096","pas de la priorité STP"],["2 / 15 / 20 s","Hello, forward delay, max age STP"],["19 / 4 / 2","coût STP 100M / 1G / 10G"],["128","priorité de port STP (pas de 16)"],["8 ports","maximum par EtherChannel"],["100","priorité HSRP par défaut"],["0000.0c07.acXX","MAC virtuelle HSRP v1"],["90 / 170 / 5","AD EIGRP interne / externe / résumé"],["5 s / 15 s","Hello et attente EIGRP"],["224.0.0.10","multidiffusion EIGRP (protocole 88)"],["20 000 µs","délai série (FE : 100 µs)"],["110","distance administrative OSPF"],["10 s / 40 s","Hello et Dead OSPF (Ethernet)"],["224.0.0.5 / .6","OSPF tous / DR-BDR (protocole 89)"],["64 / 1 562","coût OSPF T1 / 64 kbit/s"],["1","priorité OSPF par défaut"],["50 / 3 / 60","routeurs par zone / zones par routeur / voisins"],["LSA 1 à 5","routeur, réseau, résumé, résumé ASBR, externe"]];
export const PIEGES: { a: string; b: string; diff: string }[] = [
 {
  "a": "Domaine de collision",
  "b": "Domaine de diffusion",
  "diff": "Le commutateur sépare les collisions (un domaine par port) mais pas les diffusions ; seul le routeur (ou un VLAN) sépare les diffusions."
 },
 {
  "a": "Fast-forward",
  "b": "Fragment-free",
  "diff": "Fast-forward transmet dès l'adresse destination ; fragment-free attend 64 octets. Seul store-and-forward vérifie le FCS."
 },
 {
  "a": "VLAN natif",
  "b": "VLAN de gestion",
  "diff": "Le natif reçoit le trafic non étiqueté d'un trunk ; celui de gestion porte l'adresse IP pour administrer le commutateur. Les deux peuvent être le VLAN 99."
 },
 {
  "a": "dynamic auto",
  "b": "dynamic desirable",
  "diff": "auto attend qu'on lui demande le trunk ; desirable le demande. auto + auto = accès."
 },
 {
  "a": "VTP client",
  "b": "VTP transparent",
  "diff": "Le client applique les VLAN du serveur sans pouvoir en créer ; le transparent garde ses VLAN locaux et relaie seulement les annonces."
 },
 {
  "a": "Priorité STP faible",
  "b": "Priorité HSRP haute",
  "diff": "En STP, la plus FAIBLE priorité gagne (racine). En HSRP et pour le DR OSPF, la plus HAUTE gagne."
 },
 {
  "a": "Port racine",
  "b": "Port désigné",
  "diff": "Un port racine par pont non racine (vers la racine) ; un port désigné par segment. Le pont racine n'a que des ports désignés."
 },
 {
  "a": "PAgP (auto, desirable)",
  "b": "LACP (active, passive)",
  "diff": "PAgP est Cisco, LACP est IEEE 802.3ad. Ils ne se comprennent pas. Le mode on ne marche qu'avec on."
 },
 {
  "a": "AS EIGRP",
  "b": "Processus OSPF",
  "diff": "Le numéro EIGRP doit être identique entre voisins ; l'ID de processus OSPF est local et peut différer."
 },
 {
  "a": "FD",
  "b": "RD",
  "diff": "FD = ma meilleure métrique vers le réseau ; RD = la métrique annoncée par le voisin. Successeur potentiel si RD < FD."
 },
 {
  "a": "Hello EIGRP",
  "b": "Hello OSPF",
  "diff": "EIGRP : 5 s, pas besoin d'être identique. OSPF : 10 s, Hello et Dead doivent être identiques sinon pas de contiguïté."
 },
 {
  "a": "bandwidth",
  "b": "ip ospf cost",
  "diff": "bandwidth donne la bande passante (le coût est recalculé, utile aussi pour EIGRP) ; ip ospf cost fixe le coût directement."
 },
 {
  "a": "O IA",
  "b": "O E2",
  "diff": "O IA = route d'une autre zone OSPF (LSA 3) ; O E2 = route externe redistribuée par un ASBR (LSA 5), au coût externe non cumulé."
 },
 {
  "a": "ABR",
  "b": "ASBR",
  "diff": "L'ABR relie des zones OSPF (LSA 3, area range) ; l'ASBR relie OSPF à un autre protocole ou réseau (LSA 5, summary-address)."
 }
];
export const CONSEILS: string[] = [
 "Pour chaque élection (racine STP, port racine, HSRP, DR OSPF), écris d'abord le critère et le sens (plus petit ou plus grand), puis applique-le : c'est là que se perdent la plupart des points.",
 "Pour les calculs (métrique EIGRP, coût OSPF, coût STP), écris la formule, les valeurs, le résultat, et garde la partie entière quand le cours le dit.",
 "Pour une commande, précise toujours le mode (Switch(config)#, (config-if)#, (config-router)#).",
 "Pour un dépannage, procède par couches : câble et interface up, VLAN et trunk, adresse IP et passerelle, puis protocole de routage.",
 "Vérifie toujours tes configurations par la commande show adaptée : c'est souvent la question suivante."
];
