package bf.ist.club.hometeacher.commun;

import java.util.UUID;

/** Événements internes qui déclenchent les recalculs de plans et les mises à jour de séances. */
public final class Evenements {
    private Evenements() {
    }

    /** Les données d'un étudiant ont changé : ses plans doivent être recalculés. */
    public record RecalculEtudiant(UUID utilisateurId) {
    }

    /** Le calendrier d'une promo a changé : tous les plans de la promo doivent être recalculés. */
    public record RecalculPromo(UUID promotionId) {
    }

    /** Une activité de révision est terminée (fiche, cartes, quiz, examen blanc). */
    public record ActiviteTerminee(UUID utilisateurId, UUID niveauId, UUID moduleId, String type, boolean reussie) {
    }
}
