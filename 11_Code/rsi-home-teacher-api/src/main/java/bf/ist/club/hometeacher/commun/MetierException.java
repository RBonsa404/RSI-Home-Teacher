package bf.ist.club.hometeacher.commun;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/** Erreur métier traduite en réponse Problem Details, avec un message lisible par l'étudiant. */
@Getter
public class MetierException extends RuntimeException {

    private final HttpStatus statut;
    private final String titre;

    public MetierException(HttpStatus statut, String titre, String detail) {
        super(detail);
        this.statut = statut;
        this.titre = titre;
    }

    public static MetierException introuvable(String quoi) {
        return new MetierException(HttpStatus.NOT_FOUND, "Introuvable", quoi + " introuvable.");
    }

    public static MetierException interdit(String detail) {
        return new MetierException(HttpStatus.FORBIDDEN, "Accès refusé", detail);
    }

    public static MetierException conflit(String titre, String detail) {
        return new MetierException(HttpStatus.CONFLICT, titre, detail);
    }

    public static MetierException invalide(String detail) {
        return new MetierException(HttpStatus.UNPROCESSABLE_ENTITY, "Données invalides", detail);
    }
}
