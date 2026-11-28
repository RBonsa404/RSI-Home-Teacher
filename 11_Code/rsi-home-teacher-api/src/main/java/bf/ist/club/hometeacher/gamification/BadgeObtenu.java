package bf.ist.club.hometeacher.gamification;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "badge_obtenu")
@IdClass(BadgeObtenu.Cle.class)
@Getter
@Setter
@NoArgsConstructor
public class BadgeObtenu {
    @Id
    private UUID utilisateurId;
    @Id
    private String badgeCode;
    private Instant obtenuLe = Instant.now();

    @NoArgsConstructor
    @EqualsAndHashCode
    public static class Cle implements Serializable {
        private UUID utilisateurId;
        private String badgeCode;
    }

    public BadgeObtenu(UUID u, String code) {
        this.utilisateurId = u;
        this.badgeCode = code;
    }
}
