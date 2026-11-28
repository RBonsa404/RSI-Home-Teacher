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
@Table(name = "flashcard")
@Getter
@Setter
@NoArgsConstructor
public class Flashcard {
    @Id
    private UUID id = Ids.nouveau();
    private UUID niveauId;
    private int ordre;
    private String recto;
    private String verso;
    private String indice;
}
