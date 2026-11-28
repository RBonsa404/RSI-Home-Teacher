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
@Table(name = "progression_niveau")
@IdClass(ProgressionNiveau.Cle.class)
@Getter
@Setter
@NoArgsConstructor
public class ProgressionNiveau {
    @Id
    private UUID utilisateurId;
    @Id
    private UUID niveauId;
    private int maitrise;
    private boolean ficheLue;
    private int meilleurScore;
    private int tentatives;
    private Instant termineLe;

    public ProgressionNiveau(UUID u, UUID n) {
        this.utilisateurId = u;
        this.niveauId = n;
    }

    @NoArgsConstructor
    @lombok.AllArgsConstructor
    @EqualsAndHashCode
    public static class Cle implements Serializable {
        private UUID utilisateurId;
        private UUID niveauId;
    }
}
