package bf.ist.club.hometeacher.apprentissage;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface EntreeCarnetDepot extends JpaRepository<EntreeCarnet, EntreeCarnet.Cle> {
    List<EntreeCarnet> findByUtilisateurIdAndResolueOrderByNbErreursDescDerniereErreurDesc(UUID utilisateurId, boolean resolue);

    List<EntreeCarnet> findByUtilisateurIdAndQuestionIdIn(UUID utilisateurId, Collection<UUID> questions);

    long countByUtilisateurIdAndResolue(UUID utilisateurId, boolean resolue);
}
