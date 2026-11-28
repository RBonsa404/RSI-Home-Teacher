package bf.ist.club.hometeacher.gamification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface EvenementXpDepot extends JpaRepository<EvenementXp, Long> {

    @Query("select coalesce(sum(e.points), 0) from EvenementXp e where e.utilisateurId = ?1 and e.source = ?2 and e.creeLe >= ?3")
    long somme(UUID utilisateurId, String source, Instant depuis);

    @Query("select e.utilisateurId, sum(e.points) from EvenementXp e where e.creeLe >= ?1 and e.utilisateurId in ?2 group by e.utilisateurId")
    List<Object[]> totaux(Instant depuis, List<UUID> utilisateurs);
}
