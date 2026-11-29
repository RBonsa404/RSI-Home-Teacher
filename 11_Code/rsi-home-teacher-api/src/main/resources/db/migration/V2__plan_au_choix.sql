-- Plan au choix de l'étudiant : dernier jour de cours, séances déplacées à la main.
ALTER TABLE plan_revision ADD COLUMN cours_jusqu_au date;
ALTER TABLE seance ADD COLUMN fixee boolean NOT NULL DEFAULT false;
