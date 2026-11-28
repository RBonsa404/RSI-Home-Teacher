package bf.ist.club.hometeacher.securite;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface JetonActionDepot extends JpaRepository<JetonAction, UUID> {
    Optional<JetonAction> findByEmpreinte(String empreinte);
}
