<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="08_Logo/PNG/Logo_Horizontal_Sombre_1640px.png" />
  <img src="08_Logo/PNG/Logo_Horizontal_Clair_1640px.png" alt="RSI Home Teacher" width="460" />
</picture>

### La plateforme de révision des étudiants RSI de l'IST

Un projet du Club Informatique de l'Institut Supérieur de Technologie, Ouagadougou

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)
![Flyway](https://img.shields.io/badge/Flyway-migrations-CC0200?logo=flyway&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Render-2496ED?logo=docker&logoColor=white)

**[hometeacher.ist-club.bf](https://hometeacher.ist-club.bf)**

</div>

---

## Sommaire

- [Présentation](#présentation)
- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Démarrage rapide](#démarrage-rapide)
- [Configuration](#configuration)
- [Tests](#tests)
- [Déploiement](#déploiement)
- [Structure du dépôt](#structure-du-dépôt)
- [Documentation](#documentation)
- [Contact](#contact)

## Présentation

RSI Home Teacher connaît le calendrier des devoirs, découpe chaque cours en niveaux courts et indique à chaque étudiant quoi réviser chaque jour : fiches, flashcards, quiz et examens blancs.

Trois principes guident le projet :

- **L'étudiant décide.** Le plan est proposé, puis chacun l'adapte : dernier jour consacré au cours, séances déplacées ou retirées.
- **Des droits appliqués par le serveur.** Chaque rôle n'accède qu'à ce qui lui revient ; les quiz sont corrigés par l'API.
- **Aucun secret dans le dépôt.** La configuration de production passe par des variables d'environnement.

## Aperçu

Écrans issus des maquettes du projet.

| Aujourd'hui | Plan de révision | Quiz |
|---|---|---|
| ![Écran Aujourd'hui](09_Maquettes/Captures/Bureau/04_Aujourdhui.png) | ![Plan de révision](09_Maquettes/Captures/Bureau/05_Plan_de_Revision.png) | ![Quiz](09_Maquettes/Captures/Bureau/11_Quiz.png) |

## Fonctionnalités

| Espace | Ce qu'on y trouve |
|---|---|
| Étudiant | écran du jour, plan de révision à la semaine, export vers l'agenda, devoirs avec préparation estimée |
| Apprentissage | parcours de niveaux, fiches avec code coloré, flashcards en répétition espacée, quiz, examen blanc chronométré, carnet d'erreurs |
| Motivation | points d'expérience, séries de jours, badges, classement de la promo |
| Délégué | devoirs et emploi du temps |
| Contributeur | import de modules, relecture, publication, signalements |
| Administrateur | indicateurs, rôles, journal d'audit |

**Le planificateur** répartit le temps libre de chaque jour entre les devoirs selon leur proximité, leur coefficient et le niveau de maîtrise. Il réserve un examen blanc et une révision de veille, programme une reprise après un quiz raté et se recalcule quand la situation change.

**Sécurité :** session courte renouvelée par cookie `HttpOnly`, mots de passe hachés, origines autorisées explicites, journal d'audit.

## Architecture

```mermaid
flowchart LR
    N[Navigateur] -->|HTTPS| F["Site Angular<br/>o2switch"]
    N -->|"API REST /api/v1"| B["Spring Boot<br/>Render (Docker)"]
    B --> D[("PostgreSQL<br/>Supabase")]
    B -->|SMTP| M[Brevo]
    U[UptimeRobot] -.->|surveillance| B
```

| Composant | Technologies |
|---|---|
| Interface web | Angular 22, signaux, Tailwind CSS 4, responsive et installable |
| API | Java 21, Spring Boot 3.5, Spring Security, JWT, Spring Data JPA, Flyway |
| Base | PostgreSQL |
| Hébergement | o2switch (site), Render (API), Supabase (base) |

## Démarrage rapide

Prérequis : JDK 21, Maven, Node.js 24 et PostgreSQL 18.

```bash
git clone https://github.com/RBonsa404/RSI-Home-Teacher.git
```

La création de la base de développement (port 5433), le lancement de l'API et celui du site sont détaillés pas à pas dans [11_Code/README.md](11_Code/README.md). Une fois lancés :

| Service | Adresse |
|---|---|
| Site | http://localhost:4200 |
| Documentation de l'API | http://localhost:8080/api/v1/documentation |

## Configuration

Les variables de production de l'API sont listées, avec leur explication, dans [12_Deploiement/render/variables-render.env](12_Deploiement/render/variables-render.env).

| Famille | Variables |
|---|---|
| Base | `JDBC_URL`, `DB_USER`, `DB_PASSWORD` |
| Sécurité | `JWT_SECRET`, `TACHES_JETON`, `COOKIE_SECURE` |
| Adresses | `FRONT_URL`, `CORS_ORIGINES` |
| Courriels | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` |
| Démarrage | `SPRING_PROFILES_ACTIVE`, `APP_AMORCAGE`, `APP_COMPTES_MOT_DE_PASSE` |

## Tests

```bash
cd 11_Code/rsi-home-teacher-api && mvn test
```

Les tests couvrent le planificateur, la répétition espacée et la correction des réponses.

## Déploiement

| Étape | Guide |
|---|---|
| Essayer la version de production en local | [Guide de test local](12_Deploiement/Guide_Test_Local_V1.md) |
| Mettre en ligne | [Guide de déploiement](12_Deploiement/Guide_Deploiement_O2switch_V1.md) |

## Structure du dépôt

```
11_Code/
  rsi-home-teacher-api/   API Spring Boot
  rsi-home-teacher-web/   site Angular
12_Deploiement/           guides et configuration de mise en ligne
01 à 10                   dossier de conception
Ressources/               polices et identité du Club
```

## Documentation

| Dossier | Contenu |
|---|---|
| [01_Cahier_des_Charges](01_Cahier_des_Charges) | objectifs, besoins, contraintes, planning, risques |
| [02_Specifications_Fonctionnelles](02_Specifications_Fonctionnelles) | cas d'utilisation, règles de gestion, écrans, critères d'acceptation |
| [03_Conception_Technique](03_Conception_Technique) | architecture, planificateur, sécurité, données, qualité |
| [04_Diagrammes](04_Diagrammes) | 14 diagrammes et leurs sources PlantUML |
| [05_Base_de_Donnees](05_Base_de_Donnees) | schéma PostgreSQL initial |
| [06_Contrat_API](06_Contrat_API) | contrat OpenAPI 3.1 |
| [07_Charte_Graphique](07_Charte_Graphique) | charte graphique et jetons de design |
| [08_Logo](08_Logo) | logo et icônes |
| [09_Maquettes](09_Maquettes) | prototype interactif et captures |
| [10_Recommandations](10_Recommandations) | évolutions envisagées |

## Contact

**Abdoul Rachid BONSA**, président du Club et porteur du projet

Club Informatique de l'IST, Institut Supérieur de Technologie, Ouagadougou, Burkina Faso
Courriel : [clubinformatique.ist@gmail.com](mailto:clubinformatique.ist@gmail.com)
