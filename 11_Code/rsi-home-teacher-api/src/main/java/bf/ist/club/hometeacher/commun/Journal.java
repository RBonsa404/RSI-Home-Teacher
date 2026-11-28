package bf.ist.club.hometeacher.commun;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

/** Écrit dans le journal d'audit. */
@Service
@RequiredArgsConstructor
public class Journal {
    private final JournalAuditDepot depot;

    public void noter(UUID acteur, String action, String entite, Object entiteId, String details) {
        depot.save(new JournalAudit(acteur, action, entite, entiteId == null ? null : entiteId.toString(), details));
    }
}
