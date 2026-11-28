package bf.ist.club.hometeacher.apprentissage;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface EtatCarteDepot extends JpaRepository<EtatCarte, EtatCarte.Cle> {
    List<EtatCarte> findByUtilisateurIdAndProchaineRevisionLessThanEqualOrderByProchaineRevision(UUID utilisateurId, LocalDate jour);

    long countByUtilisateurIdAndProchaineRevisionLessThanEqual(UUID utilisateurId, LocalDate jour);

    List<EtatCarte> findByUtilisateurIdAndFlashcardIdIn(UUID utilisateurId, Collection<UUID> cartes);
}
