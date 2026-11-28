package bf.ist.club.hometeacher.utilisateur;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface DisponibiliteDepot extends JpaRepository<Disponibilite, UUID> {
    List<Disponibilite> findByUtilisateurIdOrderByJourAscHeureDebutAsc(UUID utilisateurId);

    @Modifying
    @Query("delete from Disponibilite d where d.utilisateurId = ?1")
    void supprimerTout(UUID utilisateurId);
}
