# Guide de l'application Android : RSI Home Teacher

Ce guide crée la clé de signature, construit l'application Android, la met en téléchargement sur le site et l'installe sur un téléphone, étape par étape. Chaque étape se termine par une **vérification** : ne passez à la suivante que lorsqu'elle est verte.

Aucun mot de passe n'est écrit dans ce document ni dans le dépôt : celui de la clé se saisit au moment de la créer et se conserve dans le gestionnaire de mots de passe.

Prérequis : l'API est en ligne (`Guide_Deploiement_O2switch_V1.md`, étapes 1 à 6). L'application s'y connecte : sans elle, on peut l'installer, mais pas se connecter.

Durée : 30 minutes la première fois, dont 5 de construction.

---

## 0. Comprendre l'ensemble

```
   Téléphone Android
   ┌───────────────────────────────────────────┐
   │  Application « RSI Home Teacher »          │
   │  (le site Angular, embarqué par Capacitor) │
   └───────────────────────────────────────────┘
                     │  appels d'API (HTTPS)
                     ▼
   https://api-hometeacher.ist-club.bf  (Render, la même API que le site)
```

| Élément | Valeur |
|---|---|
| Nom affiché | RSI Home Teacher |
| Identifiant Android | `bf.ist.club.hometeacher` (définitif : il identifie l'application à vie) |
| Version | 1.0.0 (code de version 1) |
| Android minimum | 7.0 (API 24) ; cible : Android 16 (API 36) |
| Taille | environ 5 Mo |
| Distribution | téléchargement depuis le site : `https://hometeacher.ist-club.bf/telechargement/RSI-Home-Teacher.apk` (lien « Application Android » sur l'accueil), comme l'application du Club |
| Signature | clé propre à Home Teacher (`rsi-home-teacher-release.jks`), rangée avec les secrets du Club |

Pourquoi cette méthode :
- L'application **est** le site : une seule base de code, les mêmes écrans, les mêmes mises à jour de contenu (les modules, devoirs et plans viennent de l'API, sans republier l'application).
- Elle se présente avec l'adresse du site : l'API l'accepte comme le site lui-même, la connexion et la session fonctionnent sans réglage.
- Elle ajoute ce qu'un site ne fait pas : icône sur l'écran d'accueil, écran de démarrage, bouton retour du téléphone, barre d'état aux couleurs de la charte.

### Les fichiers

```
11_Code/rsi-home-teacher-web/
├── capacitor.config.ts                    → réglages de l'application (nom, identifiant, adresse, couleurs)
├── android/                               → projet Android (Android Studio peut l'ouvrir)
│   └── key.properties                     → emplacement et mot de passe de la clé (créé à l'étape 2, jamais versionné)
├── assets/                                → images sources de l'icône et de l'écran de démarrage
└── deploiement/android/
    ├── creer-cle.ps1                      → crée la clé de signature (une seule fois)
    ├── construire-apk.ps1                 → construit l'APK signé
    └── images-sources.cjs                 → régénère les images depuis le logo
12_Deploiement/android/RSI-Home-Teacher.apk → l'application construite
```

---

## 1. Ce qu'il faut réunir

| Élément | Qui | Pourquoi |
|---|---|---|
| Un mot de passe pour la clé de signature (12 caractères au moins) | le président | protège la clé ; demandé à l'étape 2 |
| Une copie de sauvegarde de la clé (clé USB, stockage chiffré) | le président | sans la clé, **aucune mise à jour** de l'application n'est plus possible |
| Un téléphone Android (7.0 ou plus récent) | n'importe quel membre | pour l'installation et la recette (étapes 5 et 6) |
| L'API en ligne | mise en ligne | pour se connecter depuis l'application |
| (Facultatif) Un compte Google Play Console, 25 dollars une fois | le Club | seulement pour publier sur le Play Store (étape 8) |

**Vérification** : le mot de passe est choisi et enregistré dans le gestionnaire (« Home Teacher : clé Android »).

---

## 2. Créer la clé de signature (une seule fois)

Une application Android est signée : le téléphone n'accepte une mise à jour que si elle porte **la même signature** que la version installée. La clé se crée donc une seule fois et se garde à vie.

Dans PowerShell, depuis `11_Code\rsi-home-teacher-web` :

```powershell
powershell -ExecutionPolicy Bypass -File deploiement\android\creer-cle.ps1
```

Le script demande deux fois le mot de passe (rien ne s'affiche pendant la saisie : c'est normal), puis :
- crée la clé `rsi-home-teacher-release.jks` dans `Desktop\CLUB_INFORMATIQUE\secrets-ne-pas-partager` (à côté de celle de l'application du Club, hors de tout dépôt) ;
- écrit `android\key.properties`, qui indique à la construction où trouver la clé.

Si une clé existe déjà, le script refuse de la remplacer : c'est voulu.

Aussitôt après : **copier** `rsi-home-teacher-release.jks` sur une clé USB ou un stockage sûr.

**Vérification** : le script affiche `Clé créée : …rsi-home-teacher-release.jks` ; le fichier existe ; sa copie de sauvegarde aussi.

---

## 3. Construire l'application

Depuis `11_Code\rsi-home-teacher-web` :

```powershell
powershell -ExecutionPolicy Bypass -File deploiement\android\construire-apk.ps1
```

| Étape affichée | Ce qui se passe | Durée |
|---|---|---|
| `Signature : clé de publication` | la clé de l'étape 2 est trouvée | |
| `1/4 Construction du site` | le site est construit pour la production (API en ligne) | 30 secondes |
| `2/4 Copie dans le projet Android` | le site est copié dans le projet Android | quelques secondes |
| `3/4 Construction de l'APK` | Gradle compile et signe l'application ; `BUILD SUCCESSFUL` | 1 à 5 minutes (plus longue la première fois) |
| `4/4 Vérification de la signature` | le certificat de l'APK est affiché | quelques secondes |

**Vérification** : la ligne `Signer #1 certificate DN` contient `CN=RSI Home Teacher, OU=Club Informatique` (et **non** `CN=Android Debug`), et le script se termine par `APK prêt : …\12_Deploiement\android\RSI-Home-Teacher.apk`.

Si la ligne indique `CN=Android Debug`, la clé n'a pas été trouvée : l'APK est signé avec la clé de développement, utilisable pour un essai mais **pas à distribuer**. Refaire l'étape 2.

---

## 4. Mettre l'application en téléchargement sur le site

L'APK voyage avec le site : la construction du site l'inclut dans son archive.

Depuis `11_Code\rsi-home-teacher-web` :

```powershell
npm run build:o2switch
```

La commande affiche `Application Android incluse : /telechargement/RSI-Home-Teacher.apk`, puis `Site prêt : …site-hometeacher-ist-club.zip`.

Envoyer l'archive sur o2switch comme au `Guide_Deploiement_O2switch_V1.md`, étape 7.2 (charger, extraire, supprimer l'archive). Le dossier `telechargement` apparaît à côté de `index.html`.

**Vérification** : sur un ordinateur, `https://hometeacher.ist-club.bf` > lien **Application Android** : le fichier `RSI-Home-Teacher.apk` (environ 5 Mo) se télécharge.

---

## 5. Installer sur un téléphone

1. Sur le téléphone, ouvrir `https://hometeacher.ist-club.bf` dans Chrome > **Application Android** > **Télécharger**.
2. Ouvrir le fichier téléchargé. Android demande d'autoriser Chrome à installer des applications : **Paramètres** > activer **Autoriser cette source** > revenir.
3. **Installer**. Si Play Protect affiche « Application inconnue », choisir **Installer quand même** (l'application ne vient pas du Play Store, c'est attendu).
4. Ouvrir **RSI Home Teacher**.

**Vérification** : l'icône (le livre et la maison sur fond bleu nuit) est sur l'écran d'accueil ; l'application s'ouvre sur l'écran de démarrage, puis sur la page de connexion.

---

## 6. Recette mobile

| # | Action | Résultat attendu |
|---|---|---|
| 1 | Se connecter avec un compte du Club | l'écran « Aujourd'hui » s'ouvre |
| 2 | Fermer complètement l'application (balayer), la rouvrir | la session est conservée : pas de nouvelle connexion demandée |
| 3 | Modules > Conduite de projet > niveau 1 > Fiche, Cartes, Quiz | tout s'affiche, le quiz est corrigé |
| 4 | Bouton **retour** du téléphone depuis une fiche | retour à la page précédente |
| 5 | Bouton retour depuis « Aujourd'hui » | l'application se ferme |
| 6 | Barre de navigation du bas | Jour, Plan, Modules, Devoirs, Moi |
| 7 | Mode avion, puis ouvrir une autre page (par exemple Modules) | message d'erreur lisible, pas de page blanche ; tout revient en réactivant le réseau |
| 8 | Lien « Club Informatique » (pied de page ou menu) | le site du Club s'ouvre dans le navigateur du téléphone, pas dans l'application |
| 9 | Thème sombre (bouton en haut) | l'application passe en sombre et le reste au redémarrage |

**Vérification** : les neuf lignes sont conformes.

---

## 6 bis. Essai sans téléphone ni API en ligne (émulateur)

Pour tester l'application de bout en bout avant la mise en ligne, sur l'ordinateur : une version d'**essai**, branchée sur l'API de recette locale (`Guide_Test_Local_V1.md`, étape 4), dans un téléphone virtuel. Cette version n'est jamais distribuée.

1. API de recette lancée (`lancer-recette.cmd`, port 8081).
2. Émulateur (une seule fois, environ 1,5 Go à télécharger) : Android Studio > **Device Manager** > **Create Device** > Pixel 6 > Android 15 (API 35) > Finish, puis ▶ pour le démarrer.
3. Construire et installer la version d'essai, depuis `11_Code\rsi-home-teacher-web` :

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"; $env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.12'; $env:CAP_ESSAI = '1'; npx ng build --configuration production,essai-android; npx cap sync android; cd android; .\gradlew.bat assembleDebug; & $adb install -r app\build\outputs\apk\debug\app-debug.apk; & $adb reverse tcp:8081 tcp:8081; cd ..; Remove-Item Env:CAP_ESSAI
```

4. Ouvrir RSI Home Teacher dans l'émulateur et se connecter avec un compte du Club et le mot de passe de recette.

`adb reverse` relie le port 8081 du téléphone virtuel à l'API de l'ordinateur ; il se refait à chaque démarrage de l'émulateur. Avant de construire l'APK à distribuer (étape 3), vérifier que `CAP_ESSAI` n'est plus défini : la commande ci-dessus le retire à la fin.

**Vérification** : la recette mobile (section 6) passe sur l'émulateur, en particulier les lignes 2 (session conservée) et 4-5 (bouton retour).

---

## 7. Publier une nouvelle version

Le contenu (modules, devoirs, plans) se met à jour **sans** nouvelle version de l'application : il vient de l'API. Une nouvelle version n'est utile que si les écrans changent.

1. Dans `android\app\build.gradle` : augmenter `versionCode` de 1 (2, 3…) et mettre `versionName` à jour (`1.0.1`, `1.1.0`…). Sans cela, Android refuse la mise à jour.
2. Étape 3 (construire), puis étape 4 (mettre en ligne).
3. Les étudiants téléchargent et installent par-dessus l'ancienne version : leurs données ne bougent pas (elles sont sur le serveur).

**Vérification** : sur un téléphone qui a l'ancienne version, l'installation propose **Mettre à jour** (et non « Installer »).

---

## 8. Google Play (facultatif)

Le téléchargement depuis le site suffit pour la promo. Pour le Play Store :

1. Créer un compte **Google Play Console** (25 dollars, une fois) au nom du Club.
2. Construire le format attendu par Google (AAB) au lieu de l'APK, depuis `11_Code\rsi-home-teacher-web\android` :

   ```powershell
   .\gradlew.bat bundleRelease
   ```

   Fichier produit : `android\app\build\outputs\bundle\release\app-release.aab`.
3. Play Console > **Créer une application** > importer l'AAB ; accepter la **signature des applications par Google Play** (la clé de l'étape 2 devient la clé d'importation).
4. Renseigner la fiche : description, captures d'écran, icône 512 × 512 (`assets/icon-only.png` réduite), **politique de confidentialité** (une page publique sur le site, à rédiger), questionnaire « Sécurité des données » (données collectées : nom, adresse e-mail, progression scolaire ; aucune donnée vendue ni partagée).
5. Google impose un test fermé (au moins 12 testeurs pendant 14 jours) avant la publication pour un nouveau compte personnel.

---

## 9. Dépannage

| Symptôme | Cause | Solution |
|---|---|---|
| `keytool introuvable` | JDK 21 absent du chemin attendu | installer le JDK 21 dans `C:\Program Files\Java\jdk-21.0.12`, ou corriger le chemin dans le script |
| `SDK location not found` | SDK Android absent | installer Android Studio (il installe le SDK dans `%LOCALAPPDATA%\Android\Sdk`) |
| `BUILD FAILED`, `Could not resolve …` | dépendances Gradle non téléchargées | relancer connecté à Internet ; la première construction télécharge environ 500 Mo |
| `Keystore was tampered with, or password was incorrect` | mot de passe de `key.properties` erroné | corriger `storePassword` et `keyPassword` dans `android\key.properties` |
| Certificat `CN=Android Debug` | `android\key.properties` absent | étape 2 |
| « Application non installée » | une version signée avec une autre clé est déjà installée (par exemple la version d'essai) | désinstaller l'ancienne version, puis installer |
| « Impossible de joindre le serveur » à la connexion | API pas encore en ligne, ou endormie | vérifier `https://api-hometeacher.ist-club.bf/api/v1/actuator/health` ; tâche cron (guide de mise en ligne, étape 8) |
| Session perdue à chaque ouverture | cookie de session refusé | vérifier sur Render `COOKIE_SECURE=true` et `CORS_ORIGINES=https://hometeacher.ist-club.bf` |
| Écran blanc au démarrage | site non copié dans le projet | relancer l'étape 3 en entier (elle refait la copie) |
