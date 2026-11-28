package bf.ist.club.hometeacher.gamification;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "evenement_xp")
@Getter
@Setter
@NoArgsConstructor
public class EvenementXp {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private UUID utilisateurId;
    private String source;
    private int points;
    private Instant creeLe = Instant.now();

    public EvenementXp(UUID utilisateurId, String source, int points) {
        this.utilisateurId = utilisateurId;
        this.source = source;
        this.points = points;
    }
}
