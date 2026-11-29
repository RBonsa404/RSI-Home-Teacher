package bf.ist.club.hometeacher.planification;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "seance")
@Getter
@Setter
@NoArgsConstructor
public class Seance {
    @Id
    private UUID id = Ids.nouveau();
    private UUID planId;
    private UUID niveauId;
    private LocalDate date;
    private LocalTime heureDebut;
    private int ordre;
    private int dureeMin;
    private String type;
    private String statut = "PLANIFIEE";
    private Instant faiteLe;
    private boolean fixee;
}
