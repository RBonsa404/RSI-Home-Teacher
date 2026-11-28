package bf.ist.club.hometeacher.apprentissage;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.UUID;

public interface TentativeDepot extends JpaRepository<Tentative, UUID> {
    long countByFinAfter(Instant apres);
}
