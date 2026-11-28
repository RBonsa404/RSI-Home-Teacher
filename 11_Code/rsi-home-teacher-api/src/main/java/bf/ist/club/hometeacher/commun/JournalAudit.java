package bf.ist.club.hometeacher.commun;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/** Entrée du journal d'audit des actions sensibles. */
@Entity
@Table(name = "journal_audit")
@Getter
@NoArgsConstructor
public class JournalAudit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private UUID acteurId;
    private String action;
    private String entite;
    private String entiteId;
    private String details;
    private Instant creeLe = Instant.now();

    JournalAudit(UUID acteurId, String action, String entite, String entiteId, String details) {
        this.acteurId = acteurId;
        this.action = action;
        this.entite = entite;
        this.entiteId = entiteId;
        this.details = details;
    }
}
