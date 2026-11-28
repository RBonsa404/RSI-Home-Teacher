package bf.ist.club.hometeacher.notification;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notification")
@Getter
@Setter
@NoArgsConstructor
public class Notification {
    @Id
    private UUID id = Ids.nouveau();
    private UUID utilisateurId;
    private String type;
    private String titre;
    private String corps;
    private String lien;
    private Instant creeLe = Instant.now();
    private boolean lue;
}
