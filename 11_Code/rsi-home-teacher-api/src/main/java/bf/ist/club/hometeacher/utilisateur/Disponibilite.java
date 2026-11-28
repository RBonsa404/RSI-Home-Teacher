package bf.ist.club.hometeacher.utilisateur;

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
@Table(name = "disponibilite")
@Getter
@Setter
@NoArgsConstructor
public class Disponibilite {
    @Id
    private UUID id = Ids.nouveau();
    private UUID utilisateurId;
    private int jour;
    private LocalTime heureDebut;
    private LocalTime heureFin;

    public Disponibilite(UUID utilisateurId, int jour, LocalTime debut, LocalTime fin) {
        this.utilisateurId = utilisateurId;
        this.jour = jour;
        this.heureDebut = debut;
        this.heureFin = fin;
    }
}
