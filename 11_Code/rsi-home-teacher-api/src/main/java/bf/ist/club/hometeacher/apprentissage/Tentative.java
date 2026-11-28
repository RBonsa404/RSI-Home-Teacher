package bf.ist.club.hometeacher.apprentissage;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "tentative")
@Getter
@Setter
@NoArgsConstructor
public class Tentative {
    @Id
    private UUID id = Ids.nouveau();
    private UUID utilisateurId;
    private UUID moduleId;
    private UUID niveauId;
    private String type;
    private String questions;
    private Instant debut = Instant.now();
    private Integer dureeMaxMin;
    private Instant fin;
    private Integer score;
    private Boolean reussie;

    public List<UUID> idsQuestions() {
        return Arrays.stream(questions.split(",")).filter(s -> !s.isBlank()).map(UUID::fromString).toList();
    }
}
