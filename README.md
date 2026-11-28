# RSI Home Teacher · Dossier de conception

Application de révision des étudiants RSI de l'IST, projet du Club Informatique de l'IST.
Porteur : Abdoul Rachid BONSA, président du Club. Version du dossier : novembre 2026.

Architecture client-serveur : front **Angular + Tailwind CSS** (web, PWA, Android avec Capacitor), API **Spring Boot**, base **PostgreSQL**. Responsive partout.

## Contenu

| Dossier | Contenu |
|---|---|
| `01_Cahier_des_Charges` | Cahier des charges V2 (Word et PDF) : objectifs, besoins F-xx et NF-xx, contraintes, planning, risques, décisions |
| `02_Specifications_Fonctionnelles` | Spécifications V1 : cas d'utilisation détaillés, règles de gestion RG-xx, planificateur chiffré, écrans, notifications, critères d'acceptation |
| `03_Conception_Technique` | Dossier de conception technique V1 : architecture, organisation Angular et Spring Boot, planificateur, sécurité, données, déploiement, qualité |
| `04_Diagrammes` | 14 diagrammes (SVG et PNG) et leurs sources PlantUML éditables |
| `05_Base_de_Donnees` | Migration Flyway du schéma PostgreSQL (32 tables), identique à celle de l'API |
| `06_Contrat_API` | Contrat OpenAPI 3.1 (63 routes), source de vérité entre le front et l'API |
| `07_Charte_Graphique` | Charte graphique V1 (HTML et PDF, 13 pages) et jetons Tailwind CSS 4 (`Jetons/tokens.css`) |
| `08_Logo` | Logo, icône d'application, icône adaptable Android, favicon (SVG et PNG de 32 à 1640 px) |
| `09_Maquettes` | Prototype interactif (`Prototype/index.html`, 20 écrans) et captures ordinateur, téléphone et thème sombre |
| `10_Recommandations` | Trente évolutions classées par impact, effort et phase |
| `11_Code` | Code de la phase 1 : API Spring Boot et application Angular, avec leur mode d'emploi (`11_Code/README.md`) |
| `Ressources` | Polices (Poppins, Inter, JetBrains Mono), logo et motif de circuit du Club |

## Diagrammes

| N° | Diagramme |
|---|---|
| 01 | Cas d'utilisation général |
| 02 | Classes du domaine |
| 03 à 07 | Séquences : inscription, génération du plan, quiz et replanification, rappels planifiés, publication d'un module |
| 08 | Activité : algorithme du planificateur |
| 09 | États : module et séance |
| 10 | Architecture logicielle |
| 11 | Déploiement |
| 12 | Modèle logique de données |
| 13 | Arborescence de navigation |
| 14 | Feuille de route |

## Ouvrir les maquettes

Ouvrir `09_Maquettes/Prototype/index.html` dans un navigateur. Le menu en bas à droite permet de passer d'un écran à l'autre et de basculer entre thème clair et sombre. Réduire la fenêtre sous 1024 px affiche la version téléphone.

## Reste à trancher

- Sous-domaine : proposition `teacher.informatique.ist-club.bf` (front) et `api-teacher.informatique.ist-club.bf` (API).
- Date du devoir de POO Java, saisie par les délégués.
- Référents de contenu par matière.
