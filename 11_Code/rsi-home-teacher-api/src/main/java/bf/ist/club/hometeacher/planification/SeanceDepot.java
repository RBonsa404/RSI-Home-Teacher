package bf.ist.club.hometeacher.planification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface SeanceDepot extends JpaRepository<Seance, UUID> {
    // les séances supprimées par l'étudiant restent en base pour ne pas être replanifiées, mais ne s'affichent plus
    @Query("select s from Seance s where s.planId in ?1 and s.date between ?2 and ?3 and s.statut <> 'SUPPRIMEE' order by s.date, s.ordre")
    List<Seance> findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(Collection<UUID> plans, LocalDate du, LocalDate au);

    @Query("select s from Seance s where s.planId = ?1 and s.statut <> 'SUPPRIMEE' order by s.date, s.ordre")
    List<Seance> findByPlanIdOrderByDateAscOrdreAsc(UUID planId);

    @Query("select s from Seance s where s.planId in ?1")
    List<Seance> toutes(Collection<UUID> plans);

    @Modifying
    @Query("delete from Seance s where s.planId in ?1 and s.date >= ?2 and s.statut in ('PLANIFIEE', 'REPORTEE') and s.fixee = false")
    void supprimerAVenir(Collection<UUID> plans, LocalDate depuis);

    @Query("select s from Seance s where s.date < ?1 and s.statut in ('PLANIFIEE', 'EN_COURS')")
    List<Seance> echues(LocalDate avant);

    long countByStatut(String statut);

    @Query("select s.date, count(s) from Seance s where s.statut = 'FAITE' and s.date >= ?1 group by s.date")
    List<Object[]> faitesParJour(LocalDate depuis);
}
