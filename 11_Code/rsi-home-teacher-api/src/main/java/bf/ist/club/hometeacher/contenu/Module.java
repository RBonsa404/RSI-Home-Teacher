package bf.ist.club.hometeacher.contenu;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "module")
@Getter
@Setter
@NoArgsConstructor
public class Module {

    public enum Statut { BROUILLON, EN_RELECTURE, PUBLIE, ARCHIVE }

    @Id
    private UUID id = Ids.nouveau();
    private UUID matiereId;
    private UUID auteurId;
    private String titre;
    private String description;
    private int version = 1;
    @Enumerated(EnumType.STRING)
    private Statut statut = Statut.BROUILLON;
    private Instant publieLe;
    private Instant creeLe = Instant.now();
}
