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
import java.util.UUID;

@Entity
@Table(name = "entree_carnet")
@IdClass(EntreeCarnet.Cle.class)
@Getter
@Setter
@NoArgsConstructor
public class EntreeCarnet {
    @Id
    private UUID utilisateurId;
    @Id
    private UUID questionId;
    private int nbErreurs;
    private int bonnesSuivies;
    private Instant derniereErreur = Instant.now();
    private boolean resolue;

    public EntreeCarnet(UUID u, UUID q) {
        this.utilisateurId = u;
        this.questionId = q;
    }

    @NoArgsConstructor
    @EqualsAndHashCode
    public static class Cle implements Serializable {
        private UUID utilisateurId;
        private UUID questionId;
    }
}
