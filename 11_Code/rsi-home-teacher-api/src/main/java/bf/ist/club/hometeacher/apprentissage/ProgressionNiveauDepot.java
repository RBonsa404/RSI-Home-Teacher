package bf.ist.club.hometeacher.apprentissage;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ProgressionNiveauDepot extends JpaRepository<ProgressionNiveau, ProgressionNiveau.Cle> {
    List<ProgressionNiveau> findByUtilisateurIdAndNiveauIdIn(UUID utilisateurId, Collection<UUID> niveauIds);
}
