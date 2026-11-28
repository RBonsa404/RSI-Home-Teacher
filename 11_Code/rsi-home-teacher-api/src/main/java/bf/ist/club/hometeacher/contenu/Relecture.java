package bf.ist.club.hometeacher.contenu;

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
@Table(name = "relecture")
@Getter
@Setter
@NoArgsConstructor
public class Relecture {
    @Id
    private UUID id = Ids.nouveau();
    private UUID moduleId;
    private UUID relecteurId;
    private String decision;
    private String commentaire;
    private Instant creeLe = Instant.now();
}
