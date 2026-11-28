# Guide de test en local : RSI Home Teacher

Ce guide fait tourner RSI Home Teacher sur l'ordinateur, étape par étape, de deux façons : le mode **développement** (comptes fictifs, pour travailler) et le mode **recette** (exactement ce qui partira en ligne). Chaque étape se termine par une **vérification** : ne passez à la suivante que lorsqu'elle est verte.

Aucun mot de passe n'est écrit dans ce document ni dans le dépôt : le mot de passe provisoire des comptes du Club se saisit au lancement et se conserve dans le gestionnaire de mots de passe.

Durée : 15 minutes la première fois, 2 minutes ensuite.

---

## 0. Comprendre l'ensemble

```
            Navigateur
                │
   http://localhost:4200 (développement)  ou  http://localhost:4300 (recette)
                │  appels /api/v1, relayés par le serveur de développement Angular
                ▼
   API Spring Boot : port 8080 (développement)  ou  8081 (recette)
                │
                ▼
   PostgreSQL local, port 5433 : base rsi_home_teacher (développement) ou rsi_recette (recette)
```

| | Développement | Recette |
|---|---|---|
| But | Travailler, montrer l'application | Vérifier la version qui partira en ligne |
| Profil de l'API | `dev` | `prod`, le même que sur Render |
| Base | `rsi_home_teacher` | `rsi_recette` (séparée, se recrée à volonté) |
| Comptes | Comptes fictifs (`@demo.ist-club.bf`) | Les 11 comptes du Club (`@informatique.ist-club.bf`) |
| Données | Données de démonstration (faux devoirs, emploi du temps) | Calendrier réel : 4 devoirs passés, 3 à venir, 2 modules publiés |
| Adresses | API 8080, site 4200 | API 8081, site 4300 |
| Lanceur de l'API | `lancer-dev.cmd` | `lancer-recette.cmd` |

Les deux modes peuvent tourner en même temps.

---

## 1. Vérifier les prérequis

Dans **PowerShell** (menu Démarrer > PowerShell) :

```powershell
& "C:\Program Files\Java\jdk-21.0.12\bin\java.exe" -version
```

```powershell
mvn -v
```

```powershell
node -v
```

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" --version
```

| Outil | Version attendue | Si absent |
|---|---|---|
| Java | 21 | installer le JDK 21 (Temurin ou Oracle) dans `C:\Program Files\Java\jdk-21.0.12` |
| Maven | 3.9 ou plus | installer Maven et l'ajouter au PATH |
| Node.js | 24 | installer Node.js 24 LTS |
| PostgreSQL | 18 | installer PostgreSQL 18 |

**Vérification** : les quatre commandes affichent une version.

---

## 2. Démarrer la base locale

La base de travail vit dans `11_Code\.pgdata`, sur le port **5433** (le port 5432 reste libre pour une autre installation).

**Première fois seulement** : suivre la section « Lancer en local » de `11_Code\README.md` (création du dossier `.pgdata` et de la base `rsi_home_teacher`).

**Ensuite, à chaque session**, dans PowerShell, depuis le dossier `11_Code` :

```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D .pgdata -l pg.log start
```

**Vérification** :

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -p 5433 -U rsi -d postgres -c "select 1"
```

La commande affiche un tableau avec `1`. Si elle répond « Connection refused », relire `11_Code\pg.log`.

---

## 3. Mode développement

### 3.1 L'API

```powershell
.\rsi-home-teacher-api\lancer-dev.cmd
```

Laisser la fenêtre ouverte. Le démarrage prend 15 à 30 secondes ; la dernière ligne utile contient `Started RsiHomeTeacherApplication`.

### 3.2 Le site

Dans une **seconde** fenêtre PowerShell, depuis `11_Code` :

```powershell
cd rsi-home-teacher-web; npm install; npm start
```

`npm install` n'est utile que la première fois ou après une mise à jour des dépendances.

### 3.3 Se connecter

Ouvrir http://localhost:4200. Les comptes fictifs (président administrateur, délégué, étudiante) et leur mot de passe commun sont dans `rsi-home-teacher-api\src\main\resources\application-dev.yml`. Ils n'existent qu'en local.

**Vérification** : la connexion mène à l'écran « Aujourd'hui » ; la documentation de l'API s'ouvre sur http://localhost:8080/api/v1/documentation.

---

## 4. Mode recette : la version qui partira en ligne

Le mode recette lance l'API avec **le profil de production** et l'amorçage réel : promotion RSI L3, 11 comptes du Club, 7 matières, 7 devoirs, 2 modules publiés. Seules différences avec la mise en ligne : la base est locale, les courriels ne partent pas (ils s'affichent dans la fenêtre de l'API), le cookie de session n'exige pas HTTPS.

### 4.1 L'API de recette

```powershell
.\rsi-home-teacher-api\lancer-recette.cmd
```

Le script crée la base `rsi_recette` si elle n'existe pas, puis demande :

```
Mot de passe provisoire des comptes du Club (12 caracteres au moins) :
```

Saisir un mot de passe d'essai de **12 caractères au moins** et appuyer sur Entrée. Il sert à tous les comptes du Club, **en local seulement** : l'enregistrer sous « RSI Home Teacher : recette locale ».

Dans les journaux, attendre ces lignes, dans cet ordre :

| Ligne | Sens |
|---|---|
| `Started RsiHomeTeacherApplication` | l'API répond sur le port 8081 |
| `Promotion RSI-L3-2026 créée` | première fois seulement |
| `Compte créé : president@informatique.ist-club.bf` (et les 10 suivants) | première fois seulement |
| `Module publié : Programmation orientée objet (Java)` | première fois seulement |
| `Module publié : Conduite de projet Intranet et Extranet` | première fois seulement |
| `Amorçage de la plateforme terminé` | à chaque démarrage |

Aux démarrages suivants, seule la dernière ligne apparaît : l'amorçage ne recrée rien de ce qui existe.

### 4.2 Le site de recette

Dans une seconde fenêtre, depuis `11_Code` :

```powershell
cd rsi-home-teacher-web; npm run start:recette
```

### 4.3 Se connecter

Ouvrir http://localhost:4300 > **Se connecter** : `president@informatique.ist-club.bf` et le mot de passe saisi à l'étape 4.1.

**Vérification** : l'écran « Aujourd'hui » s'ouvre ; le menu de gauche montre « Espace délégué », « Atelier de contenu » et « Administration ».

---

## 5. Recette : la liste de contrôle

Cocher chaque ligne en mode recette avant toute mise en ligne.

| # | Où | Action | Résultat attendu |
|---|---|---|---|
| 1 | Devoirs > À venir | ouvrir l'onglet | Architecture des ordinateurs (mardi 1er décembre), HTML et Dreamweaver (jeudi 3), CCNA 3 (samedi 5), à 8 h, 2 h, coefficient 2, « Module en préparation par le Club » |
| 2 | Devoirs > Passés | ouvrir l'onglet | Conduite de projet Intranet et Extranet, Méthode orientée objet, Programmation orientée objet, Informatique et droit |
| 3 | Modules | ouvrir la page | « Programmation orientée objet (Java) » et « Conduite de projet Intranet et Extranet » |
| 4 | Module Intranet | Labo et atelier TD | un exercice se génère ; « Voir la correction » remplit les cases et affiche les étapes |
| 5 | Module Intranet | niveau 1 > Fiche, Cartes, Quiz | fiche lisible (listes numérotées, tableaux), cartes qui se retournent, quiz corrigé |
| 6 | Administration | ouvrir | « 11 comptes actifs », « 2 modules publiés », « 3 devoirs à venir » ; rôles conformes au tableau du guide de mise en ligne (section 10.1) |
| 7 | Espace délégué | ajouter un devoir d'essai, puis l'annuler | le devoir apparaît dans « Devoirs », puis passe à l'état annulé ; la promo reçoit une notification |
| 8 | Se déconnecter, puis « Mot de passe oublié » | saisir `secretariat@informatique.ist-club.bf` | le lien de réinitialisation s'affiche dans la fenêtre de l'API (en ligne, il part par courriel) |
| 9 | Se connecter avec `dsi@informatique.ist-club.bf` | | « Administration » visible, « Atelier de contenu » absent |
| 10 | Thème | bouton Thème sombre | tout reste lisible ; le choix est gardé au rechargement |
| 11 | Première connexion d'un compte | se connecter avec un compte jamais utilisé | la visite guidée se lance ; « Mon profil » > **Revoir la visite guidée** la relance |

**Vérification** : les onze lignes sont conformes.

---

## 6. Construire le site pour o2switch

Depuis `11_Code\rsi-home-teacher-web` :

```powershell
npm run build:o2switch
```

La commande construit le site pour l'adresse `https://hometeacher.ist-club.bf` (l'API visée est `https://api-hometeacher.ist-club.bf`), ajoute le `.htaccess` (HTTPS, routes, en-têtes de sécurité, cache) et produit l'archive :

```
12_Deploiement\hometeacher.ist-club.bf\site-hometeacher-ist-club.zip
```

**Vérification** : la commande se termine par `Site prêt : …site-hometeacher-ist-club.zip`. Cette archive ne fonctionne qu'en ligne (elle appelle l'API de Render) : ne pas l'ouvrir en local.

---

## 7. Tout remettre à zéro

| Besoin | Commande (PowerShell, dossier `11_Code`) |
|---|---|
| Arrêter l'API ou le site | Ctrl + C dans sa fenêtre, puis `O` |
| Recommencer la recette de zéro | arrêter l'API de recette, puis la commande ci-dessous, puis relancer l'étape 4 |
| Arrêter la base | `& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D .pgdata stop` |

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -p 5433 -U rsi -d postgres -c "drop database rsi_recette"
```

La base de développement `rsi_home_teacher` n'est jamais touchée par la recette.

---

## 8. Dépannage

| Symptôme | Cause | Solution |
|---|---|---|
| `Port 8080 was already in use` (ou 8081) | une API tourne déjà | fermer l'autre fenêtre, ou Gestionnaire des tâches > `java.exe` > Fin de tâche |
| `Connection to localhost:5433 refused` | base arrêtée | étape 2 |
| `database "rsi_recette" does not exist` | création refusée | lancer à la main : `psql … -c "create database rsi_recette"` (étape 7, en remplaçant `drop` par `create`) |
| Aucune ligne `Compte créé` | mot de passe provisoire de moins de 12 caractères : la ligne `Comptes du Club non créés` l'indique | arrêter, recommencer l'étape 7 puis 4.1 avec un mot de passe plus long |
| « Identifiants incorrects » en recette | mot de passe différent de celui saisi en 4.1 | utiliser celui de 4.1, ou remettre à zéro (étape 7) |
| `Could not resolve dependencies` ou mode hors ligne Maven | dépendance pas encore téléchargée | lancer une fois `mvn -q dependency:go-offline` dans `rsi-home-teacher-api`, connecté à Internet |
| Page blanche sur 4200 ou 4300 | compilation Angular en cours ou en erreur | lire la fenêtre du site ; attendre `Application bundle generation complete` |
| `JAVA_HOME` incorrect, `release version 21 not supported` | Maven utilise un autre JDK | vérifier le chemin du JDK 21 dans les deux lanceurs `.cmd` |
