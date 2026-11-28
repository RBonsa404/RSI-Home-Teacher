package bf.ist.club.hometeacher.gamification;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface BadgeObtenuDepot extends JpaRepository<BadgeObtenu, BadgeObtenu.Cle> {
    List<BadgeObtenu> findByUtilisateurId(UUID utilisateurId);

    boolean existsByUtilisateurIdAndBadgeCode(UUID utilisateurId, String badgeCode);
}
