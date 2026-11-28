package bf.ist.club.hometeacher.apprentissage;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "etat_carte")
@IdClass(EtatCarte.Cle.class)
@Getter
@Setter
@NoArgsConstructor
public class EtatCarte {
    @Id
    private UUID utilisateurId;
    @Id
    private UUID flashcardId;
    private int boite = 1;
    private LocalDate prochaineRevision;
    private int echecs;
    private Instant derniereRevision;

    public EtatCarte(UUID u, UUID f, LocalDate aujourdhui) {
        this.utilisateurId = u;
        this.flashcardId = f;
        this.prochaineRevision = aujourdhui;
    }

    @NoArgsConstructor
    @EqualsAndHashCode
    public static class Cle implements Serializable {
        private UUID utilisateurId;
        private UUID flashcardId;
    }
}
