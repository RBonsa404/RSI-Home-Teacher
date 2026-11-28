package bf.ist.club.hometeacher.utilisateur;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UtilisateurDepot extends JpaRepository<Utilisateur, UUID> {

    @Query("select u from Utilisateur u where lower(u.email) = lower(?1)")
    Optional<Utilisateur> parEmail(String email);

    List<Utilisateur> findByPromotionIdAndStatut(UUID promotionId, Utilisateur.Statut statut);

    @Query("select count(u) from Utilisateur u join u.roles r where u.promotionId = ?1 and r = ?2")
    long compterParRole(UUID promotionId, Role role);

    @Query("select u from Utilisateur u where lower(u.nom) like lower(concat('%', ?1, '%')) "
            + "or lower(u.prenom) like lower(concat('%', ?1, '%')) or lower(u.email) like lower(concat('%', ?1, '%')) order by u.nom")
    List<Utilisateur> rechercher(String q);

    long countByStatut(Utilisateur.Statut statut);

    long countByPromotionIdAndStatut(UUID promotionId, Utilisateur.Statut statut);
}
