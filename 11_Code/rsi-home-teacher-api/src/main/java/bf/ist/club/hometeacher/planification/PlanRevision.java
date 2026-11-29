package bf.ist.club.hometeacher.planification;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "plan_revision")
@Getter
@Setter
@NoArgsConstructor
public class PlanRevision {
    @Id
    private UUID id = Ids.nouveau();
    private UUID utilisateurId;
    private UUID devoirId;
    private int version;
    private String statut = "ACTIF";
    private Instant genereLe = Instant.now();
    private int preparationPrevue;
    private String alerte;
    private java.time.LocalDate coursJusquAu;
}
