package bf.ist.club.hometeacher.contenu;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface NiveauDepot extends JpaRepository<Niveau, UUID> {
    List<Niveau> findByModuleIdOrderByOrdre(UUID moduleId);

    List<Niveau> findByModuleIdInOrderByOrdre(Collection<UUID> moduleIds);
}
