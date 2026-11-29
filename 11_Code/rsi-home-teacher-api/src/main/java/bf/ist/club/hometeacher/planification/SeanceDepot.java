package bf.ist.club.hometeacher.planification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface SeanceDepot extends JpaRepository<Seance, UUID> {
    List<Seance> findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(Collection<UUID> plans, LocalDate du, LocalDate au);

    List<Seance> findByPlanIdOrderByDateAscOrdreAsc(UUID planId);

    @Modifying
    @Query("delete from Seance s where s.planId in ?1 and s.date >= ?2 and s.statut in ('PLANIFIEE', 'REPORTEE') and s.fixee = false")
    void supprimerAVenir(Collection<UUID> plans, LocalDate depuis);

    @Query("select s from Seance s where s.date < ?1 and s.statut in ('PLANIFIEE', 'EN_COURS')")
    List<Seance> echues(LocalDate avant);

    long countByStatut(String statut);

    @Query("select s.date, count(s) from Seance s where s.statut = 'FAITE' and s.date >= ?1 group by s.date")
    List<Object[]> faitesParJour(LocalDate depuis);
}
