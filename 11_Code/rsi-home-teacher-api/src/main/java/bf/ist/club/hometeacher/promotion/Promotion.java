package bf.ist.club.hometeacher.promotion;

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
@Table(name = "promotion")
@Getter
@Setter
@NoArgsConstructor
public class Promotion {
    @Id
    private UUID id = Ids.nouveau();
    private String code;
    private String libelle;
    private String filiere;
    private String anneeAcademique;
    private String codeInvitation;
    private boolean ouverte = true;
    private Instant creeLe = Instant.now();
}
