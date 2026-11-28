package bf.ist.club.hometeacher.gamification;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "badge")
@Getter
@NoArgsConstructor
public class Badge {
    @Id
    private String code;
    private String libelle;
    private String description;
    private String icone;
}
