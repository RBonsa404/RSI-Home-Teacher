package bf.ist.club.hometeacher.notification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface NotificationDepot extends JpaRepository<Notification, UUID> {
    List<Notification> findTop50ByUtilisateurIdOrderByCreeLeDesc(UUID utilisateurId);

    long countByUtilisateurIdAndLueFalse(UUID utilisateurId);

    boolean existsByUtilisateurIdAndTypeAndCreeLeAfter(UUID utilisateurId, String type, Instant apres);

    boolean existsByUtilisateurIdAndTypeAndLienAndCreeLeAfter(UUID utilisateurId, String type, String lien, Instant apres);

    @Modifying
    @Query("update Notification n set n.lue = true where n.utilisateurId = ?1 and n.lue = false")
    void toutLire(UUID utilisateurId);
}
