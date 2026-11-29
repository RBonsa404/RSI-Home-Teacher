# Tutoriel de mise en ligne : RSI Home Teacher sur o2switch + Render + Supabase

Ce tutoriel met RSI Home Teacher en ligne, étape par étape, avec la même méthode que la plateforme du Club Informatique et sans abonnement supplémentaire. Chaque étape se termine par une **vérification** : ne passez à la suivante que lorsqu'elle est verte.

Aucun mot de passe ni aucune clé n'est écrit dans ce document ni dans le dépôt : ils se saisissent uniquement dans les tableaux de bord (cPanel, Render, Supabase, Brevo) et se conservent dans le gestionnaire de mots de passe.

Prérequis : la recette locale est conforme (`Guide_Test_Local_V1.md`, section 5), et le code est à jour sur GitHub, dépôt `RBonsa404/RSI-Home-Teacher`, branche `main` (Render construit ce qui est sur GitHub, pas ce qui est sur ton ordinateur).

Durée totale : environ 1 h 30, dont une bonne part d'attente (construction, certificats, propagation DNS).

---

## 0. Comprendre l'ensemble

```
                    Étudiant
                       │
        https://hometeacher.ist-club.bf  (site, o2switch)
                       │  appels d'API
                       ▼
        https://api-hometeacher.ist-club.bf  (API Spring Boot, Render)
              │                         │
              ▼                         ▼
   Base PostgreSQL (Supabase)     Courriels automatiques (Brevo, compte du Club)
```

| Adresse | Rôle | Hébergeur | Dossier o2switch |
|---|---|---|---|
| `hometeacher.ist-club.bf` | Le site que voient les étudiants | o2switch | `hometeacher.ist-club.bf` |
| `api-hometeacher.ist-club.bf` | L'API (comptes, devoirs, plans, modules, quiz) | Render, offre gratuite | aucun |
| (pas d'adresse publique) | Base de données | Supabase, offre gratuite (nouveau projet) | aucun |
| (pas d'adresse publique) | Envoi des courriels (mot de passe oublié, confirmation d'inscription) | Brevo, compte du Club déjà en place | aucun |

Ce qui est **déjà en place** grâce au Club et sert tel quel : le domaine `ist-club.bf` et son cPanel, les boîtes `@informatique.ist-club.bf` des comptes du bureau, le compte Brevo et son expéditeur vérifié `ne-pas-repondre@informatique.ist-club.bf`.

Pourquoi ce découpage (identique au Club) :
- o2switch exécute PHP, Node.js, Python et Ruby, mais **pas Java** : l'API tourne donc chez Render.
- La base PostgreSQL d'o2switch n'accepte pas les connexions venant de l'extérieur : la base est chez Supabase. Elle ne contient que du texte : les 500 Mo gratuits suffisent largement.
- Le site et l'API sont sur le même domaine `ist-club.bf` : la session des étudiants (cookie) fonctionne sans réglage particulier.
- RSI Home Teacher n'a **pas de coffre à fichiers** : il ne stocke aucun document déposé par les utilisateurs.

### Les fichiers à envoyer (préparés dans le dossier `12_Deploiement`)

```
12_Deploiement/
├── hometeacher.ist-club.bf/site-hometeacher-ist-club.zip   → le site (construit par npm run build:o2switch)
└── render/variables-render.env                             → variables de l'API (à compléter, puis supprimer)
```

Le fichier `.htaccess` du site est **dans** l'archive. Les fichiers commençant par un point sont cachés par défaut, dans Windows comme dans cPanel : pensez à afficher les fichiers cachés.

---

## 1. Préparer deux clés secrètes

Il faut deux longues chaînes aléatoires : une pour les sessions (`JWT_SECRET`), une pour les tâches internes de l'API (`TACHES_JETON`). Dans **PowerShell**, coller cette commande et appuyer sur Entrée, **deux fois** :

```powershell
$b = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); -join ($b | ForEach-Object { $_.ToString('x2') })
```

Enregistrer la première sous « Home Teacher : JWT_SECRET » et la seconde sous « Home Teacher : jeton des tâches ». **Ne pas reprendre les clés du Club** : chaque plateforme a les siennes.

Choisir aussi le **mot de passe provisoire** des comptes du Club sur Home Teacher (12 caractères au moins, différent de celui du Club) et l'enregistrer sous « Home Teacher : mot de passe provisoire ».

**Vérification** : deux clés différentes de 96 caractères et un mot de passe provisoire, enregistrés.

---

## 2. Base de données : Supabase

1. supabase.com > se connecter avec le compte du Club (celui du projet `club-informatique`).
2. **New project** :
   - Name : `rsi-home-teacher` ;
   - Database Password : **Generate a password**, puis l'enregistrer (« Home Teacher : mot de passe base Supabase ») ;
   - Region : la même que le projet du Club (Europe) ;
   - plan **Free**. Valider et attendre 1 à 2 minutes.
3. Une fois le projet prêt : **Connect** (en haut de la page) > **Session pooler**. Ce mode est obligatoire : Render ne sait pas joindre l'autre mode (IPv6).
4. Relever, sans les modifier :
   - **host** : de la forme `aws-1-eu-west-3.pooler.supabase.com` ;
   - **port** : `5432` ;
   - **user** : `postgres.` suivi de l'identifiant du **nouveau** projet (il diffère de celui du Club).

L'offre gratuite accepte deux projets actifs : celui du Club et celui-ci. Les tables se créent automatiquement au premier démarrage de l'API : rien à importer.

**Attention :** Supabase **met en pause un projet gratuit après une semaine sans activité**. UptimeRobot (étape 8) interroge l'API toutes les 5 minutes, et l'API interroge la base à chaque fois : le projet reste actif. Si un jour le site affiche des erreurs et que Supabase montre le projet « Paused » : Supabase > projet > **Restore project**, attendre 2 minutes, puis Render > **Manual Deploy** > **Restart service**.

**Vérification** : vous avez l'hôte, l'utilisateur `postgres.…` du nouveau projet et son mot de passe.

---

## 3. o2switch : sous-domaine et certificat

### 3.1 Créer le sous-domaine

cPanel > **Domaines** > **Créer un domaine** (ou **Sous-domaines** selon la présentation) :

| Sous-domaine | Racine du document |
|---|---|
| `hometeacher.ist-club.bf` | `hometeacher.ist-club.bf` |

Décocher « Partager la racine du document » si la case est proposée. Corriger la racine si cPanel en propose une autre. **Soumettre**.

`api-hometeacher.ist-club.bf` ne se crée **pas** ici : il pointera vers Render (étape 6).

### 3.2 Certificat HTTPS

cPanel > **Statut SSL/TLS** : cocher `hometeacher.ist-club.bf`, puis **Exécuter AutoSSL**. Recharger la page jusqu'au cadenas vert.

**Vérification** : cPanel > Domaines liste `hometeacher.ist-club.bf` avec la bonne racine ; le cadenas est vert.

---

## 4. Courriels : une clé SMTP Brevo pour Home Teacher

Le compte Brevo du Club, son domaine authentifié et son expéditeur `ne-pas-repondre@informatique.ist-club.bf` servent tels quels. Il faut seulement une **clé SMTP dédiée**, pour pouvoir la révoquer sans toucher au Club.

1. brevo.com > se connecter avec `contact@informatique.ist-club.bf`.
2. Menu du compte > **SMTP et API** > onglet **SMTP** :
   - relever l'**Identifiant** (Login), de la forme `xxxxxx@smtp-brevo.com` (le même que pour le Club) ;
   - **Générer une nouvelle clé SMTP**, la nommer `render-hometeacher`, et l'enregistrer aussitôt (« Home Teacher : clé SMTP Brevo ») : elle ne s'affiche qu'une fois.

Le quota gratuit (300 courriels par jour) est partagé avec le Club : largement suffisant, Home Teacher n'envoie que des liens de confirmation et de réinitialisation.

**Vérification** : vous avez l'identifiant SMTP et la clé `render-hometeacher`.

---

## 5. API : Render

Render construit l'API à partir du dépôt GitHub, dans un conteneur Docker (le `Dockerfile` est déjà dans le dépôt), et la met en ligne. Compter 30 minutes, dont 10 d'attente pour la première construction.

### 5.1 Un espace de travail à part

Render accorde **750 heures gratuites par mois et par espace de travail** (workspace). L'API du Club, gardée éveillée en permanence, en consomme déjà 744. Home Teacher doit donc vivre dans **son propre espace de travail** :

1. dashboard.render.com > se connecter (compte GitHub du président) ;
2. en haut du panneau de gauche, ouvrir la liste déroulante des espaces de travail > **+ New Workspace** > nom `RSI Home Teacher` > offre **Hobby** (gratuite) > **Create Workspace** (Render peut demander un moyen de paiement : l'offre Hobby n'est pas débitée ; on peut avoir jusqu'à 5 espaces Hobby) ;
3. vérifier que cet espace est sélectionné avant de continuer.

Si Render ne propose pas de nouvel espace gratuit, créer un compte Render distinct avec une autre adresse du Club (par exemple `dsi@informatique.ist-club.bf`) et y connecter le même compte GitHub.

### 5.2 Rassembler les valeurs

Ouvrir `12_Deploiement/render/variables-render.env` avec le Bloc-notes. Remplacer chaque `A_REMPLIR` :

| Variable | Valeur |
|---|---|
| `JDBC_URL` | remplacer `A_REMPLIR` par l'hôte Supabase (étape 2) : `jdbc:postgresql://aws-1-…pooler.supabase.com:5432/postgres?sslmode=require` |
| `DB_USER` | `postgres.` suivi de l'identifiant du projet `rsi-home-teacher` (étape 2) |
| `DB_PASSWORD` | mot de passe de la base Supabase (étape 2) |
| `JWT_SECRET` | première clé de l'étape 1 |
| `TACHES_JETON` | seconde clé de l'étape 1 |
| `SMTP_USER` | identifiant SMTP Brevo (étape 4) |
| `SMTP_PASSWORD` | clé SMTP `render-hometeacher` (étape 4) |
| `APP_COMPTES_MOT_DE_PASSE` | mot de passe provisoire de l'étape 1 (12 caractères au moins) |

Règles de saisie : coller la valeur juste après le `=`, sans espace, sans guillemet ni apostrophe, sans espace en fin de ligne. Enregistrer (Ctrl + S). Les autres lignes sont déjà remplies : ne pas les modifier.

### 5.3 Créer le service web

1. Espace `RSI Home Teacher` > **+ New** > **Web Service**.
2. Source : onglet **Git Provider**. Si `RSI-Home-Teacher` n'apparaît pas : **Configure account** > GitHub > **Repository access** > **Only select repositories** > ajouter `RSI-Home-Teacher` > **Save**.
3. **Connect** à côté de `RBonsa404/RSI-Home-Teacher`.
4. Remplir le formulaire :

| Champ | Valeur | Remarque |
|---|---|---|
| **Name** | `rsi-home-teacher-api` | donne l'adresse provisoire `rsi-home-teacher-api.onrender.com` |
| **Language** | **Docker** | obligatoire |
| **Branch** | `main` | |
| **Region** | **Frankfurt (EU Central)** | proche de Supabase et d'o2switch |
| **Root Directory** | `11_Code/rsi-home-teacher-api` | dossier de l'API dans le dépôt (si le champ n'est pas visible, il est dans la section **Advanced**) |
| **Dockerfile Path** | `./Dockerfile` | si Render propose `11_Code/rsi-home-teacher-api/Dockerfile`, garder sa proposition |
| **Instance Type** | **Free** (512 MB, 0.1 CPU) | |

5. **Environment Variables** > **Add from .env** : coller tout le contenu du fichier rempli. Contrôle : **17 variables** ; aucune ne vaut `A_REMPLIR`.
6. **Advanced** :
   - **Health Check Path** : `/api/v1/actuator/health` ;
   - **Auto-Deploy** : **On Commit** ;
   - rien dans *Docker Command*, *Pre-Deploy Command*, *Secret Files*, *Disk*.
7. **Create Web Service**.

### 5.4 Suivre la construction et le démarrage

| Moment | Ce que montrent les journaux | Durée |
|---|---|---|
| Récupération du code | `Cloning from https://github.com/RBonsa404/RSI-Home-Teacher` | quelques secondes |
| Construction | lignes Docker, `RUN mvn …`, téléchargement des dépendances | 5 à 10 minutes la première fois |
| Démarrage | migrations Flyway (`Migrating schema "public" to version "1 - schema initial"`), puis `Started RsiHomeTeacherApplication` | 1 à 3 minutes (le processeur gratuit est lent) |
| Amorçage | `Promotion RSI-L3-2026 créée`, 11 lignes `Compte créé : …@informatique.ist-club.bf`, `Module publié : …` (2 lignes), `Amorçage de la plateforme terminé` | quelques secondes |
| Mise en ligne | `Your service is live`, état **Live** (vert) | |

Tester ensuite, dans le navigateur :

```
https://rsi-home-teacher-api.onrender.com/api/v1/actuator/health
```

Réponse attendue : `{"status":"UP"}`.

### 5.5 Si le déploiement échoue

Onglet **Events** > déploiement en échec > lire le premier message d'erreur :

| Message | Cause | Solution |
|---|---|---|
| `failed to read dockerfile` | chemin du Dockerfile | Settings > Build & Deploy > **Dockerfile Path** : essayer `11_Code/rsi-home-teacher-api/Dockerfile` (ou l'inverse : `./Dockerfile`) |
| `password authentication failed for user` | utilisateur ou mot de passe de la base | vérifier `DB_USER` (avec `postgres.` devant) et `DB_PASSWORD` |
| `Tenant or user not found` | identifiant du projet absent ou celui du Club | `DB_USER` = `postgres.` + identifiant du projet `rsi-home-teacher` |
| `Connection refused`, `UnknownHost` | adresse de la base | `JDBC_URL` doit contenir `pooler.supabase.com:5432` |
| `JWT_SECRET est obligatoire en production` ou `JWT_SECRET doit compter au moins 32 octets` | clé absente ou tronquée | recoller la clé de 96 caractères de l'étape 1 dans `JWT_SECRET` |
| `Comptes du Club non créés` | mot de passe provisoire absent ou trop court | corriger `APP_COMPTES_MOT_DE_PASSE`, **Save and deploy** |
| `OutOfMemoryError`, redémarrages en boucle | mémoire de l'offre gratuite | **Manual Deploy** > **Restart service** ; si cela se répète, transmettre le journal |
| `Timed out` sur le health check | démarrage lent | **Manual Deploy** > **Deploy latest commit** |

Modifier une variable : **Environment** > crayon > nouvelle valeur > **Save Changes** > **Save and deploy**.

**Vérification** : état **Live**, et `{"status":"UP"}` sur l'adresse `onrender.com`.

---

## 6. Relier `api-hometeacher.ist-club.bf` à Render

### 6.1 Déclarer le domaine chez Render

Service > **Settings** > **Custom Domains** > **+ Add Custom Domain** > `api-hometeacher.ist-club.bf` > **Save**. Copier la **cible** affichée, de la forme `rsi-home-teacher-api.onrender.com`.

### 6.2 Créer l'enregistrement DNS chez o2switch

cPanel > **Zone Editor** (Éditeur de zone) > ligne `ist-club.bf` > **Gérer** > **+ Ajouter un enregistrement** (selon la version : flèche à côté de « Add Record », puis « Add CNAME Record ») :

| Champ | Valeur |
|---|---|
| Nom | `api-hometeacher.ist-club.bf.` |
| TTL | valeur proposée |
| Type | **CNAME** |
| Cible | la cible copiée chez Render |

**Save Record**. Ne créer ni `A` ni `AAAA` pour `api-hometeacher`.

### 6.3 Vérifier

```powershell
nslookup api-hometeacher.ist-club.bf 1.1.1.1
```

La réponse doit mentionner `onrender.com`. Puis Render > Custom Domains > **Verify** : l'état passe à **Verified**, puis « Certificate issued ».

**Vérification** : `https://api-hometeacher.ist-club.bf/api/v1/actuator/health` répond `{"status":"UP"}`, avec un cadenas. Une erreur 502 juste après la vérification disparaît en une ou deux minutes.

---

## 7. Le site

### 7.1 Construction (déjà faite pour la première mise en ligne)

L'archive `12_Deploiement/hometeacher.ist-club.bf/site-hometeacher-ist-club.zip` est prête. Pour la reconstruire après une modification du site, depuis `11_Code/rsi-home-teacher-web` :

```powershell
npm ci
```

```powershell
npm run build:o2switch
```

### 7.2 Envoi

1. cPanel > **Gestionnaire de fichiers** > **Paramètres** > cocher **Afficher les fichiers cachés (dotfiles)** > Enregistrer.
2. Dossier `hometeacher.ist-club.bf` : le vider s'il contient des fichiers d'exemple (après les avoir regardés).
3. **Charger** `site-hometeacher-ist-club.zip`, puis clic droit > **Extract** dans ce même dossier.
4. Vérifier la présence, à la racine du dossier, de `index.html`, `.htaccess`, `manifest.webmanifest` et des dossiers `fonts`, `icons`, `img` et `telechargement` (l'application Android, voir `Guide_Application_Android_V1.md`). Supprimer ensuite l'archive.

**Vérification** :
- `https://hometeacher.ist-club.bf` affiche l'accueil, avec un cadenas ;
- `http://hometeacher.ist-club.bf/connexion` mène à `https://hometeacher.ist-club.bf/connexion` (HTTPS forcé, page de connexion, pas d'erreur 404) ;
- touche F12 > **Console** : aucune erreur rouge mentionnant « CORS » ou « Content Security Policy ».

---

## 8. Garder l'API éveillée

L'offre gratuite de Render endort l'API après 15 minutes sans visite ; le réveil prend jusqu'à une minute. Comme pour le Club, **UptimeRobot** l'interroge toutes les 5 minutes et l'en empêche. Rien à faire dans cPanel.

1. uptimerobot.com > se connecter avec le compte utilisé pour le Club.
2. **+ New monitor** (ou **Add New Monitor**) et remplir :

| Champ | Valeur |
|---|---|
| Type | **HTTP(s)** |
| Nom (Friendly name) | `RSI Home Teacher API` |
| URL | `https://api-hometeacher.ist-club.bf/api/v1/actuator/health` |
| Intervalle (Monitoring interval) | **5 minutes** |
| Alertes | cocher ton adresse e-mail : tu es prévenu si l'API tombe |

3. **Create monitor**. Après quelques minutes, le moniteur passe à **Up** (vert).

Si le moniteur reste **Down** alors que l'adresse répond `{"status":"UP"}` dans le navigateur : modifier le moniteur, type **Keyword**, mot-clé `UP`, alerte quand le mot-clé est absent.

Les tâches internes de l'API (séances manquées, devoirs passés, rappels J-7 et J-2) tournent d'elles-mêmes toutes les 15 minutes tant qu'elle est éveillée : rien d'autre à planifier.

**Vérification** : le moniteur est **Up** dans UptimeRobot ; après 30 minutes sans visite, le site répond immédiatement.

---

## 9. Recette en ligne

1. `https://hometeacher.ist-club.bf` > **Se connecter** : `president@informatique.ist-club.bf` et le mot de passe provisoire (étape 1). Recharger la page : la session est conservée.
2. **Devoirs** > À venir : Architecture des ordinateurs (1er décembre), HTML et Dreamweaver (3), CCNA 3 (5), à 8 h. Onglet Passés : les quatre devoirs déjà faits.
3. **Modules** : « Programmation orientée objet (Java) » et « Conduite de projet Intranet et Extranet ».
4. Se déconnecter > **Mot de passe oublié** > `president@informatique.ist-club.bf` : le courriel arrive dans la boîte du président (vérifier aussi les spams). Suivre le lien et choisir le mot de passe personnel.
5. À la première connexion de chaque compte, la **visite guidée** se lance (12 étapes, 13 pour les responsables, « Passer » pour l'ignorer) ; elle se relance depuis « Mon profil » > **Revoir la visite guidée**.
6. Refaire la liste de contrôle du guide de test local (section 5), en ligne.

Si un courriel n'arrive pas : Brevo > **Statistiques** > **E-mails transactionnels** > **Journaux** ; les journaux Render signalent les erreurs d'authentification SMTP (`Échec d'envoi d'e-mail`).

**Vérification** : les six points sont conformes.

---

## 10. Comptes du Club

### 10.1 Comptes créés automatiquement

Au premier démarrage, l'API crée les comptes du bureau qui n'existent pas encore, tous en `@informatique.ist-club.bf`, rattachés à la promotion RSI Licence 3 :

| Adresse | Titulaire | Rôles sur Home Teacher |
|---|---|---|
| `president@` | Abdoul Rachid BONSA | étudiant, contributeur, administrateur |
| `vice-president@` | Prince Henri Junior PAMOUSSO | étudiant, contributeur, administrateur |
| `secretariat@` | Hannifah OUEDRAOGO | étudiant, contributeur |
| `tresorerie@` | Fode Sandrine KI | étudiant, contributeur |
| `formation@` | Giles Christ-Orient SALOU | étudiant, contributeur |
| `projets@` | Tony Darel ZONGO | étudiant, contributeur |
| `communication@` | Davy Arnaud OUARE | étudiant, contributeur |
| `partenariats@` | Ramatou SIDIBE | étudiant, contributeur |
| `dsi@` | Soumaïla SANKARA | étudiant, administrateur |
| `sawadogof@`, `sawadogom@` | Francis SAWADOGO, Moses Wilfried SAWADOGO | étudiant, administrateur |

Les rôles suivent ceux du Club : le président et le vice-président administrent et rédigent, les membres du bureau formateurs rédigent les modules (contributeurs), l'équipe DSI administre. Les administrateurs ont aussi les droits du délégué (devoirs, emploi du temps). Un vrai délégué de promo se désigne ensuite depuis **Administration** > tableau **Comptes et rôles** : cliquer sur le badge **DELEGUE** de la ligne de l'étudiant (le badge passe en bleu).

Les boîtes existent déjà (créées pour le Club) : « mot de passe oublié » fonctionne pour chacun.

### 10.2 Remettre les accès

1. Transmettre à chaque titulaire, en privé, l'adresse du site, son identifiant et le mot de passe provisoire.
2. Chacun se connecte une première fois, puis choisit son mot de passe personnel par **Mot de passe oublié** (étape 9.4). La plateforme n'impose pas ce changement : le rappeler dans le message.
3. Une fois tous les comptes utilisés, Render > **Environment** : **supprimer** `APP_COMPTES_MOT_DE_PASSE`, **Save and deploy**. Un compte existant n'est jamais modifié par l'amorçage.

### 10.3 Les étudiants de la promo

Les autres étudiants s'inscrivent eux-mêmes sur `https://hometeacher.ist-club.bf/inscription` avec le **code de promo** `RSI-L3-2026`, puis confirment leur adresse par le lien reçu. La plateforme ne propose pas encore d'écran pour créer une autre promotion : pour une autre filière ou une autre année, ce sera un ajout à faire.

---

## 11. Le calendrier et les prochains modules

### 11.1 Ce que l'amorçage a mis en place

| Matière | Devoir | État |
|---|---|---|
| Informatique et droit | 21 novembre, 8 h | passé |
| Programmation orientée objet (Java) | 24 novembre, 8 h | passé, module publié |
| Méthode orientée objet | 26 novembre, 8 h | passé |
| Conduite de projet Intranet et Extranet | 29 novembre, 8 h | passé, module publié |
| Architecture des ordinateurs | mardi 1er décembre, 8 h, 2 h, coef. 2 | à venir, module en préparation |
| HTML et Dreamweaver | jeudi 3 décembre, 8 h, 2 h, coef. 2 | à venir, module en préparation |
| CCNA 3 | samedi 5 décembre, 8 h, 2 h, coef. 2 | à venir, module en préparation |

Les dates des devoirs passés sont indicatives. Toute date, heure, salle ou coefficient se corrige dans **Espace délégué** ; les étudiants sont prévenus et leurs plans se recalculent.

### 11.2 Publier un nouveau module

Dès qu'un module est prêt (format d'import JSON) : **Atelier de contenu** > **Importer un module (JSON)** > **Envoyer en relecture** ; un autre contributeur clique **Approuver** ; puis **Publier**. La publication relie le module au devoir de sa matière, prévient la promo et lance les plans de révision.

---

## 12. Mises à jour

| Modification | Que faire |
|---|---|
| API | Envoyer le code sur `main` : Render redéploie seul (environ 5 minutes). Si le nouveau ne démarre pas, Render garde l'ancien en service. |
| Site | `npm run build:o2switch`, puis remplacer le contenu du dossier `hometeacher.ist-club.bf` (étape 7.2). |
| Modules de démonstration | Modifier l'outil source, relancer l'export (`node exporter_plateforme.cjs`), envoyer sur `main`. L'amorçage n'importe un module que si sa matière n'en a pas encore : pour une nouvelle version d'un module déjà publié, passer par l'atelier. |
| Sauvegarde de la base | Supabase > Database > Backups (quotidiennes, conservées peu de temps) ; pour une copie durable : `pg_dump` avec l'adresse du pooler. |

---

## 13. Aide-mémoire des valeurs

| Valeur | Où elle sert | Où la retrouver |
|---|---|---|
| `JWT_SECRET`, `TACHES_JETON` | Render | gestionnaire de mots de passe |
| Hôte, utilisateur, mot de passe de la base | Render (`JDBC_URL`, `DB_USER`, `DB_PASSWORD`) | Supabase > projet `rsi-home-teacher` > Connect > Session pooler ; gestionnaire |
| Identifiant et clé SMTP | Render (`SMTP_USER`, `SMTP_PASSWORD`) | Brevo > SMTP et API ; gestionnaire |
| Mot de passe provisoire | Render (`APP_COMPTES_MOT_DE_PASSE`), à supprimer après usage | gestionnaire |
| Cible CNAME de l'API | Éditeur de zone | Render > Settings > Custom Domains |
| Code de promo | page d'inscription | `RSI-L3-2026` |
