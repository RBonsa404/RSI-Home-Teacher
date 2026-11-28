package bf.ist.club.hometeacher.contenu;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "choix_reponse")
@Getter
@Setter
@NoArgsConstructor
public class ChoixReponse {
    @Id
    private UUID id = Ids.nouveau();
    private UUID questionId;
    private String libelle;
    private boolean correct;
    private int ordre;
}
