package bf.ist.club.hometeacher.securite;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "jeton_action")
@Getter
@Setter
@NoArgsConstructor
public class JetonAction {
    @Id
    private UUID id;
    private UUID utilisateurId;
    private String objet;
    private String empreinte;
    private Instant expireLe;
    private Instant utiliseLe;
}
