package bf.ist.club.hometeacher.promotion;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MatiereDepot extends JpaRepository<Matiere, UUID> {
    List<Matiere> findByPromotionIdOrderByIntitule(UUID promotionId);

    Optional<Matiere> findByPromotionIdAndCode(UUID promotionId, String code);
}
