package bf.ist.club.hometeacher.securite;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface JetonRafraichissementDepot extends JpaRepository<JetonRafraichissement, UUID> {
    Optional<JetonRafraichissement> findByEmpreinte(String empreinte);

    @Modifying
    @Query("update JetonRafraichissement j set j.revoqueLe = ?2 where j.utilisateurId = ?1 and j.revoqueLe is null")
    void revoquerTout(UUID utilisateurId, Instant quand);

    @Modifying
    @Query("delete from JetonRafraichissement j where j.expireLe < ?1")
    int purger(Instant avant);
}
