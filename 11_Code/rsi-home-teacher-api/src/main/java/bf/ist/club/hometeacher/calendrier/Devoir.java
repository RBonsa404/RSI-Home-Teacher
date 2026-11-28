package bf.ist.club.hometeacher.calendrier;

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
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "devoir")
@Getter
@Setter
@NoArgsConstructor
public class Devoir {

    public enum Type { DEVOIR, EXAMEN, TP_NOTE, RATTRAPAGE }

    public enum Statut { PROGRAMME, DEPLACE, ANNULE, PASSE }

    @Id
    private UUID id = Ids.nouveau();
    private UUID matiereId;
    private UUID moduleId;
    private UUID saisiPar;
    @Enumerated(EnumType.STRING)
    private Type type = Type.DEVOIR;
    private OffsetDateTime debut;
    private int dureeMinutes = 120;
    private String salle;
    private int coefficient = 1;
    @Enumerated(EnumType.STRING)
    private Statut statut = Statut.PROGRAMME;
    private String commentaire;
    private Instant modifieLe = Instant.now();

    public boolean actif() {
        return statut == Statut.PROGRAMME || statut == Statut.DEPLACE;
    }
}
