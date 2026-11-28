-- =====================================================================
-- RSI Home Teacher · Schéma PostgreSQL initial (V1)
-- Les valeurs énumérées sont stockées en texte et contrôlées par CHECK :
-- le mapping JPA reste simple et l'ajout d'une valeur se fait par migration.
-- =====================================================================

CREATE TABLE promotion (
    id                uuid PRIMARY KEY,
    code              varchar(40)  NOT NULL UNIQUE,
    libelle           varchar(120) NOT NULL,
    filiere           varchar(60)  NOT NULL,
    annee_academique  varchar(9)   NOT NULL,
    code_invitation   varchar(40)  NOT NULL UNIQUE,
    ouverte           boolean      NOT NULL DEFAULT true,
    cree_le           timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE utilisateur (
    id                 uuid PRIMARY KEY,
    promotion_id       uuid REFERENCES promotion(id),
    email              varchar(160) NOT NULL,
    mot_de_passe_hash  varchar(100) NOT NULL,
    nom                varchar(80)  NOT NULL,
    prenom             varchar(80)  NOT NULL,
    statut             varchar(20)  NOT NULL DEFAULT 'A_CONFIRMER' CHECK (statut IN ('A_CONFIRMER', 'ACTIF', 'SUSPENDU')),
    membre_club        boolean      NOT NULL DEFAULT false,
    masque_classement  boolean      NOT NULL DEFAULT false,
    xp_total           integer      NOT NULL DEFAULT 0 CHECK (xp_total >= 0),
    serie_jours        integer      NOT NULL DEFAULT 0,
    derniere_activite  date,
    version_session    integer      NOT NULL DEFAULT 0,
    cree_le            timestamptz  NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX ux_utilisateur_email ON utilisateur (lower(email));
CREATE INDEX ix_utilisateur_promotion ON utilisateur (promotion_id);

CREATE TABLE utilisateur_role (
    utilisateur_id uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    role           varchar(20) NOT NULL CHECK (role IN ('ETUDIANT', 'DELEGUE', 'CONTRIBUTEUR', 'ADMIN')),
    PRIMARY KEY (utilisateur_id, role)
);

CREATE TABLE jeton_rafraichissement (
    id              uuid PRIMARY KEY,
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    empreinte       char(64) NOT NULL UNIQUE,
    expire_le       timestamptz NOT NULL,
    revoque_le      timestamptz,
    cree_le         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE jeton_action (
    id              uuid PRIMARY KEY,
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    objet           varchar(30) NOT NULL,
    empreinte       char(64) NOT NULL UNIQUE,
    expire_le       timestamptz NOT NULL,
    utilise_le      timestamptz
);

CREATE TABLE preferences_revision (
    utilisateur_id    uuid PRIMARY KEY REFERENCES utilisateur(id) ON DELETE CASCADE,
    minutes_par_jour  integer NOT NULL DEFAULT 45 CHECK (minutes_par_jour BETWEEN 15 AND 240),
    heure_rappel      time    NOT NULL DEFAULT '18:00',
    jours_repos       varchar(20) NOT NULL DEFAULT '',          -- ex. "7" ou "6,7" (1 = lundi)
    notifications     boolean NOT NULL DEFAULT true
);

CREATE TABLE disponibilite (
    id              uuid PRIMARY KEY,
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    jour            integer NOT NULL CHECK (jour BETWEEN 1 AND 7),
    heure_debut     time NOT NULL,
    heure_fin       time NOT NULL,
    CHECK (heure_fin > heure_debut)
);
CREATE INDEX ix_disponibilite_utilisateur ON disponibilite (utilisateur_id);

CREATE TABLE matiere (
    id            uuid PRIMARY KEY,
    promotion_id  uuid NOT NULL REFERENCES promotion(id) ON DELETE CASCADE,
    code          varchar(20)  NOT NULL,
    intitule      varchar(120) NOT NULL,
    couleur       char(7)      NOT NULL DEFAULT '#1D4ED8',
    enseignant    varchar(120),
    UNIQUE (promotion_id, code)
);

CREATE TABLE creneau_cours (
    id            uuid PRIMARY KEY,
    promotion_id  uuid NOT NULL REFERENCES promotion(id) ON DELETE CASCADE,
    matiere_id    uuid REFERENCES matiere(id) ON DELETE SET NULL,
    jour          integer NOT NULL CHECK (jour BETWEEN 1 AND 7),
    heure_debut   time NOT NULL,
    heure_fin     time NOT NULL,
    type          varchar(10) NOT NULL DEFAULT 'COURS' CHECK (type IN ('COURS', 'TD', 'TP')),
    salle         varchar(40),
    CHECK (heure_fin > heure_debut)
);
CREATE INDEX ix_creneau_promotion ON creneau_cours (promotion_id, jour);

CREATE TABLE module (
    id            uuid PRIMARY KEY,
    matiere_id    uuid NOT NULL REFERENCES matiere(id),
    auteur_id     uuid NOT NULL REFERENCES utilisateur(id),
    titre         varchar(160) NOT NULL,
    description   text,
    version       integer NOT NULL DEFAULT 1,
    statut        varchar(20) NOT NULL DEFAULT 'BROUILLON' CHECK (statut IN ('BROUILLON', 'EN_RELECTURE', 'PUBLIE', 'ARCHIVE')),
    publie_le     timestamptz,
    cree_le       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_module_matiere_statut ON module (matiere_id, statut);

CREATE TABLE devoir (
    id              uuid PRIMARY KEY,
    matiere_id      uuid NOT NULL REFERENCES matiere(id) ON DELETE CASCADE,
    module_id       uuid REFERENCES module(id) ON DELETE SET NULL,
    saisi_par       uuid NOT NULL REFERENCES utilisateur(id),
    type            varchar(20) NOT NULL DEFAULT 'DEVOIR' CHECK (type IN ('DEVOIR', 'EXAMEN', 'TP_NOTE', 'RATTRAPAGE')),
    debut           timestamptz NOT NULL,
    duree_minutes   integer NOT NULL DEFAULT 120,
    salle           varchar(40),
    coefficient     integer NOT NULL DEFAULT 1 CHECK (coefficient BETWEEN 1 AND 10),
    statut          varchar(20) NOT NULL DEFAULT 'PROGRAMME' CHECK (statut IN ('PROGRAMME', 'DEPLACE', 'ANNULE', 'PASSE')),
    commentaire     varchar(300),
    modifie_le      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_devoir_debut ON devoir (debut) WHERE statut IN ('PROGRAMME', 'DEPLACE');

CREATE TABLE niveau (
    id                 uuid PRIMARY KEY,
    module_id          uuid NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    ordre              integer NOT NULL,
    titre              varchar(160) NOT NULL,
    objectifs          text,
    duree_estimee_min  integer NOT NULL DEFAULT 30,
    seuil_reussite     integer NOT NULL DEFAULT 70 CHECK (seuil_reussite BETWEEN 50 AND 100),
    fiche_md           text NOT NULL DEFAULT '',
    references_pages   varchar(200),
    UNIQUE (module_id, ordre)
);

CREATE TABLE flashcard (
    id         uuid PRIMARY KEY,
    niveau_id  uuid NOT NULL REFERENCES niveau(id) ON DELETE CASCADE,
    ordre      integer NOT NULL DEFAULT 0,
    recto      text NOT NULL,
    verso      text NOT NULL,
    indice     varchar(200)
);
CREATE INDEX ix_flashcard_niveau ON flashcard (niveau_id);

CREATE TABLE question (
    id               uuid PRIMARY KEY,
    module_id        uuid NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    niveau_id        uuid REFERENCES niveau(id) ON DELETE CASCADE,
    type             varchar(20) NOT NULL CHECK (type IN ('QCM', 'VRAI_FAUX', 'TEXTE_A_TROUS', 'REMISE_EN_ORDRE',
                                                          'LECTURE_CODE', 'CODE_A_COMPLETER', 'REDACTION', 'CALCUL')),
    enonce           text NOT NULL,
    extrait_code     text,
    langage          varchar(20),
    reponses_admises text,                     -- réponses acceptées, une par ligne (trous, code, calcul, mots-clés)
    explication      text,
    difficulte       integer NOT NULL DEFAULT 2 CHECK (difficulte BETWEEN 1 AND 3),
    points           integer NOT NULL DEFAULT 1
);
CREATE INDEX ix_question_niveau ON question (niveau_id);

CREATE TABLE choix_reponse (
    id           uuid PRIMARY KEY,
    question_id  uuid NOT NULL REFERENCES question(id) ON DELETE CASCADE,
    libelle      text NOT NULL,
    correct      boolean NOT NULL DEFAULT false,
    ordre        integer NOT NULL
);

CREATE TABLE ressource (
    id              uuid PRIMARY KEY,
    module_id       uuid NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    type            varchar(20) NOT NULL CHECK (type IN ('PDF', 'DIAPORAMA', 'VIDEO', 'DOCUMENT', 'LIEN')),
    titre           varchar(160) NOT NULL,
    chemin_fichier  varchar(400) NOT NULL
);

CREATE TABLE relecture (
    id             uuid PRIMARY KEY,
    module_id      uuid NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    relecteur_id   uuid NOT NULL REFERENCES utilisateur(id),
    decision       varchar(20) NOT NULL CHECK (decision IN ('APPROUVE', 'A_CORRIGER')),
    commentaire    text,
    cree_le        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE plan_revision (
    id              uuid PRIMARY KEY,
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    devoir_id       uuid NOT NULL REFERENCES devoir(id) ON DELETE CASCADE,
    version         integer NOT NULL DEFAULT 1,
    statut          varchar(20) NOT NULL DEFAULT 'ACTIF' CHECK (statut IN ('ACTIF', 'TERMINE', 'ABANDONNE')),
    genere_le       timestamptz NOT NULL DEFAULT now(),
    preparation_prevue integer NOT NULL DEFAULT 0,
    alerte          varchar(300),
    UNIQUE (utilisateur_id, devoir_id)
);

CREATE TABLE seance (
    id            uuid PRIMARY KEY,
    plan_id       uuid NOT NULL REFERENCES plan_revision(id) ON DELETE CASCADE,
    niveau_id     uuid REFERENCES niveau(id) ON DELETE SET NULL,
    date          date NOT NULL,
    heure_debut   time,
    ordre         integer NOT NULL DEFAULT 0,
    duree_min     integer NOT NULL CHECK (duree_min BETWEEN 5 AND 180),
    type          varchar(20) NOT NULL CHECK (type IN ('FICHE', 'FLASHCARDS', 'QUIZ', 'REVISION_CARTES', 'EXAMEN_BLANC', 'VEILLE', 'REPRISE')),
    statut        varchar(20) NOT NULL DEFAULT 'PLANIFIEE' CHECK (statut IN ('PLANIFIEE', 'EN_COURS', 'FAITE', 'MANQUEE', 'REPORTEE')),
    faite_le      timestamptz
);
CREATE INDEX ix_seance_plan_date ON seance (plan_id, date);
CREATE INDEX ix_seance_a_traiter ON seance (date) WHERE statut = 'PLANIFIEE';

CREATE TABLE progression_niveau (
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    niveau_id       uuid NOT NULL REFERENCES niveau(id) ON DELETE CASCADE,
    maitrise        integer NOT NULL DEFAULT 0 CHECK (maitrise BETWEEN 0 AND 4),
    fiche_lue       boolean NOT NULL DEFAULT false,
    meilleur_score  integer NOT NULL DEFAULT 0,
    tentatives      integer NOT NULL DEFAULT 0,
    termine_le      timestamptz,
    PRIMARY KEY (utilisateur_id, niveau_id)
);

CREATE TABLE etat_carte (
    utilisateur_id      uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    flashcard_id        uuid NOT NULL REFERENCES flashcard(id) ON DELETE CASCADE,
    boite               integer NOT NULL DEFAULT 1 CHECK (boite BETWEEN 1 AND 5),
    prochaine_revision  date NOT NULL DEFAULT current_date,
    echecs              integer NOT NULL DEFAULT 0,
    derniere_revision   timestamptz,
    PRIMARY KEY (utilisateur_id, flashcard_id)
);
CREATE INDEX ix_carte_a_revoir ON etat_carte (utilisateur_id, prochaine_revision);

CREATE TABLE tentative (
    id              uuid PRIMARY KEY,
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    module_id       uuid NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    niveau_id       uuid REFERENCES niveau(id) ON DELETE CASCADE,
    type            varchar(20) NOT NULL CHECK (type IN ('QUIZ', 'EXAMEN_BLANC')),
    questions       text NOT NULL,              -- identifiants des questions tirées, séparés par des virgules
    debut           timestamptz NOT NULL DEFAULT now(),
    duree_max_min   integer,
    fin             timestamptz,
    score           integer,
    reussie         boolean
);
CREATE INDEX ix_tentative_utilisateur ON tentative (utilisateur_id, debut DESC);

CREATE TABLE reponse_donnee (
    id            uuid PRIMARY KEY,
    tentative_id  uuid NOT NULL REFERENCES tentative(id) ON DELETE CASCADE,
    question_id   uuid NOT NULL REFERENCES question(id) ON DELETE CASCADE,
    reponse       text NOT NULL,
    correcte      boolean NOT NULL
);

CREATE TABLE entree_carnet (
    utilisateur_id   uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    question_id      uuid NOT NULL REFERENCES question(id) ON DELETE CASCADE,
    nb_erreurs       integer NOT NULL DEFAULT 1,
    bonnes_suivies   integer NOT NULL DEFAULT 0,
    derniere_erreur  timestamptz NOT NULL DEFAULT now(),
    resolue          boolean NOT NULL DEFAULT false,
    PRIMARY KEY (utilisateur_id, question_id)
);

CREATE TABLE note_declaree (
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    devoir_id       uuid NOT NULL REFERENCES devoir(id) ON DELETE CASCADE,
    note            numeric(4,2) NOT NULL CHECK (note BETWEEN 0 AND 20),
    PRIMARY KEY (utilisateur_id, devoir_id)
);

CREATE TABLE badge (
    code         varchar(40) PRIMARY KEY,
    libelle      varchar(80) NOT NULL,
    description  varchar(200) NOT NULL,
    icone        varchar(40) NOT NULL
);

CREATE TABLE badge_obtenu (
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    badge_code      varchar(40) NOT NULL REFERENCES badge(code),
    obtenu_le       timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (utilisateur_id, badge_code)
);

CREATE TABLE evenement_xp (
    id              bigserial PRIMARY KEY,
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    source          varchar(40) NOT NULL,
    points          integer NOT NULL,
    cree_le         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_xp_classement ON evenement_xp (cree_le, utilisateur_id);

CREATE TABLE notification (
    id              uuid PRIMARY KEY,
    utilisateur_id  uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    type            varchar(40) NOT NULL,
    titre           varchar(120) NOT NULL,
    corps           varchar(300) NOT NULL,
    lien            varchar(200),
    cree_le         timestamptz NOT NULL DEFAULT now(),
    lue             boolean NOT NULL DEFAULT false
);
CREATE INDEX ix_notification_utilisateur ON notification (utilisateur_id, cree_le DESC);

CREATE TABLE signalement (
    id           uuid PRIMARY KEY,
    auteur_id    uuid NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    cible_type   varchar(20) NOT NULL CHECK (cible_type IN ('FICHE', 'FLASHCARD', 'QUESTION')),
    cible_id     uuid NOT NULL,
    motif        varchar(500) NOT NULL,
    statut       varchar(20) NOT NULL DEFAULT 'OUVERT' CHECK (statut IN ('OUVERT', 'TRAITE', 'REJETE')),
    traite_par   uuid REFERENCES utilisateur(id),
    cree_le      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE journal_audit (
    id         bigserial PRIMARY KEY,
    acteur_id  uuid REFERENCES utilisateur(id) ON DELETE SET NULL,
    action     varchar(60) NOT NULL,
    entite     varchar(40) NOT NULL,
    entite_id  varchar(40),
    details    text,
    cree_le    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tache_execution (
    nom          varchar(64) PRIMARY KEY,
    derniere_le  timestamptz NOT NULL
);

INSERT INTO badge (code, libelle, description, icone) VALUES
('PREMIER_PAS',     'Premier pas',         'Première fiche lue',                       'footprints'),
('SERIE_7',         'Sept jours',          'Sept jours de révision d''affilée',        'flame'),
('SERIE_30',        'Un mois entier',      'Trente jours de révision d''affilée',      'flame'),
('SANS_FAUTE',      'Sans faute',          'Un quiz réussi à 100 %',                   'target'),
('LEVE_TOT',        'Lève-tôt',            'Une séance terminée avant 7 h',            'sunrise'),
('CHASSEUR_ERREUR', 'Œil de lynx',         'Un signalement d''erreur validé',          'search-check'),
('MODULE_MAITRISE', 'Module maîtrisé',     'Tous les niveaux d''un module maîtrisés',  'graduation-cap'),
('EXAMEN_BLANC_15', 'Prêt pour le jour J', 'Examen blanc réussi avec 15/20 ou plus',   'award');
