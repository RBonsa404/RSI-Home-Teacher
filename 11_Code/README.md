# RSI Home Teacher · Code de la phase 1

Deux projets, une architecture client-serveur :

| Dossier | Rôle | Technologies |
|---|---|---|
| `rsi-home-teacher-api` | API REST `/api/v1` | Spring Boot 3.5.16, Java 21, Spring Security (JWT + cookie de rafraîchissement), JPA, Flyway, PostgreSQL |
| `rsi-home-teacher-web` | Application web et mobile (responsive, installable) | Angular 22, signaux, Tailwind CSS 4, jetons de la charte graphique |

## Ce qui fonctionne

- Inscription avec le code de promo, connexion, session de 15 min renouvelée par cookie httpOnly, mot de passe oublié.
- Écran Aujourd'hui, plan de révision à la semaine, export iCal, devoirs avec préparation estimée.
- Planificateur par règles métier (RG-20 à RG-29) : capacité par jour, arbitrage entre devoirs, examen blanc à J-2, veille à J-1, reprise après un quiz raté, recalcul automatique.
- Parcours de niveaux, fiches en Markdown avec code Java coloré, flashcards Leitner, quiz corrigés par le serveur (QCM, vrai ou faux, lecture de code, texte à trous, code à compléter, remise en ordre, question de cours auto-évaluée), examen blanc chronométré, carnet d'erreurs.
- XP, séries de jours, badges, classement de promo, notifications dans l'application.
- Espace délégué (devoirs, emploi du temps), atelier (import JSON, relecture, publication, signalements), administration (indicateurs, rôles, journal d'audit).
- Tâches toutes les 15 minutes : séances manquées, devoirs passés, rappels du jour, rappels J-7 et J-2.
- Module « Programmation orientée objet (Java) » : 9 niveaux, 69 cartes, 75 questions, d'après le cours et le TD 2026-2027 (`rsi-home-teacher-api/src/main/resources/demo/module-poo-java.json`).

## Lancer en local

Prérequis : JDK 21, Maven, Node.js 24, PostgreSQL 18.

1. Base de développement (une seule fois), port 5433 :

```powershell
& "C:\Program Files\PostgreSQL\18\bin\initdb.exe" -D .pgdata -U rsi -A trust -E UTF8
```

```powershell
Add-Content .pgdata\postgresql.conf "port = 5433"
```

```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D .pgdata -l pg.log start
```

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -p 5433 -U rsi -d postgres -c "create database rsi_home_teacher"
```

2. API (profil `dev`, données de démonstration chargées au premier démarrage) :

```powershell
.\rsi-home-teacher-api\lancer-dev.cmd
```

3. Front, dans un autre terminal :

```powershell
cd rsi-home-teacher-web; npm install; npm start
```

Ouvrir http://localhost:4200. Les comptes de démonstration (président administrateur, délégué, étudiante) et leur mot de passe commun sont définis dans `rsi-home-teacher-api/src/main/resources/application-dev.yml`. Ils n'existent qu'en local.

La documentation interactive de l'API est sur http://localhost:8080/api/v1/documentation.

## Tests

```powershell
cd rsi-home-teacher-api; mvn test
```

14 tests unitaires : planificateur (réservations J-2 et J-1, capacité, ordre des niveaux, reprise, alerte de temps, arbitrage entre devoirs, jours de repos), règle de Leitner et correction des réponses, dont les calculs (virgule, espaces, unité, tolérance).

## Module « Conduite de projet Intranet et Extranet »

Deuxième module de démonstration : 20 niveaux couvrant les 63 slides du cours, 183 cartes, 207 questions dont des calculs corrigés avec tolérance (type `CALCUL`, réponses admises : valeur, `tolerance=`, `unite=`). Il est chargé automatiquement au démarrage en profil dev, y compris sur une base déjà remplie (matière `CP-INTRANET`, devoir le lendemain à 8 h, module publié, plans recalculés).

Le module a aussi sa page « Labo et atelier TD » (`/modules/:id/outils`) : exercices chiffrés générés à l'infini, simulateur du TD WENDPENGA (dimensionnement, devis, planning, CAPEX, OPEX, TCO), formulaire et pièges.

Le contenu vient de l'outil autonome `Revision_Internet_Extranet`. Après une modification du contenu, relancer l'export depuis ce dossier :

```powershell
node exporter_plateforme.cjs
```

Il régénère `rsi-home-teacher-api/src/main/resources/demo/module-intranet-extranet.json`, `rsi-home-teacher-web/src/app/core/outils-intranet.ts` et `outils-intranet-donnees.ts`.

## Production

Mise en ligne sur o2switch (site), Render (API) et Supabase (base), comme la plateforme du Club : voir `../12_Deploiement/Guide_Deploiement_O2switch_V1.md`. Tester d'abord la même version en local (mode recette, profil `prod`, comptes du Club) : `../12_Deploiement/Guide_Test_Local_V1.md`.


Variables d'environnement de l'API : `SPRING_PROFILES_ACTIVE=prod`, `JDBC_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` (32 caractères au moins), `CORS_ORIGINES`, `FRONT_URL`, `TACHES_JETON`, `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`. Le cron cPanel appelle `POST /api/v1/interne/taches` avec l'en-tête `X-Jeton-Taches`.

Front : `npm run build` produit `dist/rsi-home-teacher-web/browser`, à déposer sur o2switch avec un `.htaccess` qui renvoie toutes les routes vers `index.html`.

## Reste à faire

- Notifications push (Web Push VAPID) et service worker hors ligne : les notifications existent déjà dans l'application.
- Application Android avec Capacitor.
