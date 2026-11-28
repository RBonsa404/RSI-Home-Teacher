package bf.ist.club.hometeacher.contenu;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ChoixReponseDepot extends JpaRepository<ChoixReponse, UUID> {
    List<ChoixReponse> findByQuestionIdInOrderByOrdre(Collection<UUID> questionIds);
}
