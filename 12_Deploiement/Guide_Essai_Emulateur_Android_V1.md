# Guide d'essai sur l'émulateur Android : RSI Home Teacher

Ce guide fait tourner l'application Android RSI Home Teacher dans un **téléphone virtuel** sur l'ordinateur, branchée sur l'API de recette locale. Il permet de tout tester sans téléphone et sans que l'API soit en ligne. Chaque étape se termine par une **vérification** : ne passez à la suivante que lorsqu'elle est verte.

Aucun mot de passe n'est écrit dans ce document : on se connecte avec un compte du Club et le mot de passe d'essai choisi au lancement de la recette.

Durée : 20 minutes la première fois (téléchargements compris), 3 minutes ensuite.

---

## 0. Comprendre l'ensemble

```
   Ordinateur
   ┌──────────────────────────────────────────────────────────────┐
   │  Émulateur « essai_rht » (Pixel 6, Android 15)               │
   │     └── application RSI Home Teacher, version d'essai        │
   │              │  http://localhost:8081  (relayé par adb)       │
   │              ▼                                                │
   │  API de recette (lancer-recette.cmd), port 8081               │
   │              │                                                │
   │              ▼                                                │
   │  PostgreSQL local, base rsi_recette (port 5433)               │
   └──────────────────────────────────────────────────────────────┘
```

| | Version d'essai (ce guide) | Version distribuée |
|---|---|---|
| API visée | recette locale, `http://localhost:8081` | `https://api-hometeacher.ist-club.bf` |
| Signature | clé de développement | clé de publication (`creer-cle.ps1`) |
| Construite par | `essai-emulateur.ps1` | `construire-apk.ps1` |
| Diffusion | **jamais** | téléchargement depuis le site |

Un seul script fait tout : `deploiement\android\essai-emulateur.ps1`. Il vérifie l'API de recette, installe et crée l'émulateur s'il manque, le démarre, construit la version d'essai, l'installe, relie le port 8081 et ouvre l'application.

---

## 1. Vérifier les prérequis

| Élément | Où le vérifier | Si absent |
|---|---|---|
| Java 21 | `C:\Program Files\Java\jdk-21.0.12` existe | installer le JDK 21 |
| Node.js 24 et dépendances du site | `node -v` ; dossier `11_Code\rsi-home-teacher-web\node_modules` présent | `npm install` dans `rsi-home-teacher-web` |
| SDK Android | `%LOCALAPPDATA%\Android\Sdk` existe, avec `platform-tools` et `cmdline-tools` | installer Android Studio (il installe le SDK) |
| Virtualisation | Gestionnaire des tâches > Performances > Processeur : « Virtualisation : Activé » | l'activer dans le BIOS (Intel VT-x ou AMD-V) |
| Espace disque | 3 Go libres | libérer de la place |

L'émulateur et l'image Android 15 (environ 1,5 Go) s'installent tout seuls au premier lancement du script : rien à faire.

**Vérification** : les cinq lignes sont présentes.

---

## 2. Lancer l'API de recette

Suivre `Guide_Test_Local_V1.md`, étapes 2 (base locale) et 4.1 (API de recette). En résumé, dans PowerShell, depuis `11_Code` :

```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D .pgdata -l pg.log start
```

```powershell
.\rsi-home-teacher-api\lancer-recette.cmd
```

Saisir le mot de passe d'essai des comptes du Club quand il est demandé, et **laisser la fenêtre ouverte**.

L'API de recette accepte déjà l'application d'essai (origine `http://localhost` autorisée dans `lancer-recette.cmd`).

**Vérification** : dans un navigateur, `http://localhost:8081/api/v1/actuator/health` affiche `{"status":"UP"}`.

---

## 3. Lancer l'essai

Dans une **seconde** fenêtre PowerShell, depuis `11_Code\rsi-home-teacher-web` :

```powershell
powershell -ExecutionPolicy Bypass -File deploiement\android\essai-emulateur.ps1
```

| Étape affichée | Ce qui se passe | Durée |
|---|---|---|
| `1/6 API de recette` | contrôle que l'API répond sur le port 8081 | 1 seconde |
| `2/6 Émulateur` | installe l'émulateur s'il manque (première fois), crée le téléphone virtuel `essai_rht`, le démarre ; la fenêtre du téléphone s'ouvre | 1 à 3 minutes (10 la première fois) |
| `3/6 Construction du site en version d'essai` | construit le site pour l'API locale | 30 secondes |
| `4/6 Copie dans le projet Android…` | copie le site et construit l'APK d'essai | 1 à 2 minutes |
| `5/6 Installation et liaison du port 8081` | installe l'application, relie le port 8081 du téléphone à l'ordinateur | quelques secondes |
| `6/6 Ouverture de l'application` | ouvre RSI Home Teacher dans l'émulateur | |

L'émulateur tourne en rendu logiciel : il est plus lent qu'un vrai téléphone. Si Android affiche « System UI isn't responding », toucher **Wait** : le système rattrape son retard en quelques secondes.

**Vérification** : le script se termine par `RSI Home Teacher est ouverte dans l'émulateur.` ; l'écran de démarrage bleu nuit s'affiche, puis la page de connexion.

---

## 4. Se connecter et tester

1. Toucher le champ **Adresse e-mail** et saisir `president@informatique.ist-club.bf` (le clavier de l'ordinateur fonctionne dans l'émulateur).
2. **Mot de passe** : celui saisi au lancement de la recette (étape 2).
3. **Se connecter**.

Puis dérouler la recette mobile :

| # | Action dans l'émulateur | Résultat attendu |
|---|---|---|
| 1 | Connexion | l'écran « Aujourd'hui » s'ouvre, « Bonjour Abdoul Rachid » |
| 2 | Bouton **carré** (vue des applications) > balayer RSI Home Teacher vers le haut, puis rouvrir l'application depuis le tiroir d'applications | la session est conservée : « Aujourd'hui » s'ouvre sans reconnexion |
| 3 | Barre du bas > **Modules** > Conduite de projet > niveau 1 > Fiche, Cartes, Quiz | tout s'affiche, le quiz est corrigé |
| 4 | Bouton **retour** (triangle, ou geste depuis le bord) depuis une fiche | retour à la page précédente |
| 5 | Bouton retour depuis « Aujourd'hui » | l'application se ferme |
| 6 | Bouton de thème (lune) en haut | l'application passe en sombre ; les icônes de la barre d'état restent visibles |
| 7 | **Devoirs** | Architecture des ordinateurs, HTML et Dreamweaver, CCNA 3 à venir ; quatre devoirs passés |
| 8 | Arrêter l'API de recette (Ctrl + C dans sa fenêtre), puis ouvrir Modules | message d'erreur lisible, pas de page blanche ; relancer l'API, puis à nouveau le script avec `-SansConstruction` |

**Vérification** : les huit lignes sont conformes.

---

## 5. Les essais suivants

| Situation | Commande (depuis `11_Code\rsi-home-teacher-web`) |
|---|---|
| Le code du site a changé | relancer le script complet (étape 3) |
| Rien n'a changé, l'émulateur a redémarré | `powershell -ExecutionPolicy Bypass -File deploiement\android\essai-emulateur.ps1 -SansConstruction` (réinstalle le dernier APK d'essai et refait la liaison du port 8081) |
| Recommencer avec une application vierge | dans l'émulateur : appui long sur l'icône > **Infos sur l'appli** > **Stockage** > **Effacer les données** |
| Arrêter l'émulateur | fermer sa fenêtre (croix) |

La liaison du port 8081 (`adb reverse`) se perd à chaque redémarrage de l'émulateur : c'est pourquoi `-SansConstruction` existe.

**Vérification** : après un redémarrage de l'émulateur et `-SansConstruction`, la connexion fonctionne.

---

## 6. Revenir à la version distribuée

La version d'essai laisse dans le projet Android des réglages pointant vers l'API locale. **Avant de construire l'APK à distribuer**, toujours passer par le script de construction, qui refait la copie avec les réglages de production :

```powershell
powershell -ExecutionPolicy Bypass -File deploiement\android\construire-apk.ps1
```

Ne jamais construire l'APK à distribuer directement avec Gradle ou Android Studio juste après un essai.

**Vérification** : le script de construction affiche `Signer #1 certificate DN: … CN=RSI Home Teacher` (avec la clé de publication) et l'APK est dans `12_Deploiement\android`.

---

## 7. Dépannage

| Symptôme | Cause | Solution |
|---|---|---|
| `L'API de recette ne répond pas sur le port 8081` | API non lancée ou encore en démarrage | étape 2 ; attendre la ligne `Amorçage de la plateforme terminé` |
| L'émulateur ne démarre pas, erreur `HAXM`, `WHPX` ou `hypervisor` | virtualisation désactivée | l'activer dans le BIOS ; sous Windows, activer « Plateforme de l'hyperviseur Windows » (Fonctionnalités de Windows) |
| La fenêtre de l'émulateur reste noire longtemps | premier démarrage, rendu logiciel | patienter 2 à 3 minutes ; le script attend la fin du démarrage |
| « System UI isn't responding » | émulateur lent | toucher **Wait** |
| Fenêtre du téléphone trop petite, coupée ou hors de l'écran | taille de fenêtre par défaut | cliquer dans la fenêtre, puis **Ctrl + flèche haut / bas** pour zoomer ; ou tirer un coin de la fenêtre ; **Alt + Tab** pour la ramener au premier plan |
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | une version signée avec une autre clé est installée | le script désinstalle et réinstalle tout seul ; sinon : appui long sur l'icône > Désinstaller |
| « Impossible de joindre le serveur » à la connexion | liaison du port perdue (émulateur redémarré) | relancer le script avec `-SansConstruction` |
| « Identifiants incorrects » | mot de passe différent de celui de la recette | utiliser celui saisi au lancement de `lancer-recette.cmd` |
| Erreur CORS dans les journaux de l'API | `lancer-recette.cmd` ancien, sans l'origine `http://localhost` | vérifier la ligne `CORS_ORIGINES=http://localhost:4300,http://localhost` |
| `BUILD FAILED` à l'étape 4 | dépendances Gradle à télécharger | relancer connecté à Internet |
| `npx` introuvable | Node.js absent du PATH | installer Node.js 24, rouvrir PowerShell |
