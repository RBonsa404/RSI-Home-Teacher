package bf.ist.club.hometeacher.promotion;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "matiere")
@Getter
@Setter
@NoArgsConstructor
public class Matiere {
    @Id
    private UUID id = Ids.nouveau();
    private UUID promotionId;
    private String code;
    private String intitule;
    private String couleur = "#1D4ED8";
    private String enseignant;
}
