package bf.ist.club.hometeacher.contenu;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RelectureDepot extends JpaRepository<Relecture, UUID> {
    List<Relecture> findByModuleIdOrderByCreeLeDesc(UUID moduleId);
}
