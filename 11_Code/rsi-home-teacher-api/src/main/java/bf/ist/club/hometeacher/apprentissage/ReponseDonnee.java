package bf.ist.club.hometeacher.apprentissage;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "reponse_donnee")
@Getter
@Setter
@NoArgsConstructor
public class ReponseDonnee {
    @Id
    private UUID id = Ids.nouveau();
    private UUID tentativeId;
    private UUID questionId;
    private String reponse;
    private boolean correcte;
}
