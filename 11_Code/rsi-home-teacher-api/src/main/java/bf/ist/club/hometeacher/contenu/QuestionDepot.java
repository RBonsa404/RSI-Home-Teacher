package bf.ist.club.hometeacher.contenu;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface QuestionDepot extends JpaRepository<Question, UUID> {
    List<Question> findByNiveauId(UUID niveauId);

    List<Question> findByModuleId(UUID moduleId);

    long countByModuleId(UUID moduleId);

    long countByNiveauIdIn(Collection<UUID> niveauIds);
}
