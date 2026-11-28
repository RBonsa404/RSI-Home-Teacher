package bf.ist.club.hometeacher.calendrier;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "creneau_cours")
@Getter
@Setter
@NoArgsConstructor
public class CreneauCours {
    @Id
    private UUID id = Ids.nouveau();
    private UUID promotionId;
    private UUID matiereId;
    private int jour;
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private String type = "COURS";
    private String salle;
}
