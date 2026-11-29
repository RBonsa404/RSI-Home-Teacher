-- L'étudiant peut retirer une séance de son plan.
ALTER TABLE seance DROP CONSTRAINT seance_statut_check;
ALTER TABLE seance ADD CONSTRAINT seance_statut_check CHECK (statut IN ('PLANIFIEE', 'EN_COURS', 'FAITE', 'MANQUEE', 'REPORTEE', 'SUPPRIMEE'));
