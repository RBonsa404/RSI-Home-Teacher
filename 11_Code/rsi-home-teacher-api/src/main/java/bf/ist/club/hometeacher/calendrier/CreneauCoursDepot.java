package bf.ist.club.hometeacher.calendrier;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CreneauCoursDepot extends JpaRepository<CreneauCours, UUID> {
    List<CreneauCours> findByPromotionIdOrderByJourAscHeureDebutAsc(UUID promotionId);
}
