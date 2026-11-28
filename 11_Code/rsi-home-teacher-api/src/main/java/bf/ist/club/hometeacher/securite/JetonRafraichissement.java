package bf.ist.club.hometeacher.securite;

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
@Table(name = "jeton_rafraichissement")
@Getter
@Setter
@NoArgsConstructor
public class JetonRafraichissement {
    @Id
    private UUID id = Ids.nouveau();
    private UUID utilisateurId;
    private String empreinte;
    private Instant expireLe;
    private Instant revoqueLe;
    private Instant creeLe = Instant.now();
}
