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
@Table(name = "niveau")
@Getter
@Setter
@NoArgsConstructor
public class Niveau {
    @Id
    private UUID id = Ids.nouveau();
    private UUID moduleId;
    private int ordre;
    private String titre;
    private String objectifs;
    private int dureeEstimeeMin = 30;
    private int seuilReussite = 70;
    private String ficheMd = "";
    private String referencesPages;
}
