package bf.ist.club.hometeacher.planification;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlanRevisionDepot extends JpaRepository<PlanRevision, UUID> {
    List<PlanRevision> findByUtilisateurIdAndStatut(UUID utilisateurId, String statut);

    Optional<PlanRevision> findByUtilisateurIdAndDevoirId(UUID utilisateurId, UUID devoirId);

    List<PlanRevision> findByDevoirIdIn(List<UUID> devoirs);

    List<PlanRevision> findByStatut(String statut);

    List<PlanRevision> findByUtilisateurId(UUID utilisateurId);
}
