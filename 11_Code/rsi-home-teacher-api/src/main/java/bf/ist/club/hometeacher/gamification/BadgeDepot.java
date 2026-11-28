package bf.ist.club.hometeacher.gamification;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BadgeDepot extends JpaRepository<Badge, String> {
}
