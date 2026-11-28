package bf.ist.club.hometeacher.moderation;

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
@Table(name = "signalement")
@Getter
@Setter
@NoArgsConstructor
public class Signalement {
    @Id
    private UUID id = Ids.nouveau();
    private UUID auteurId;
    private String cibleType;
    private UUID cibleId;
    private String motif;
    private String statut = "OUVERT";
    private UUID traitePar;
    private Instant creeLe = Instant.now();
}
