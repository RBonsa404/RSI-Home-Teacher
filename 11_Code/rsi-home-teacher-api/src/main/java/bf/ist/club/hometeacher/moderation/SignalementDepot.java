package bf.ist.club.hometeacher.moderation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SignalementDepot extends JpaRepository<Signalement, UUID> {
    List<Signalement> findByStatutOrderByCreeLeDesc(String statut);

    long countByStatut(String statut);
}
