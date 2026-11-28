package bf.ist.club.hometeacher.calendrier;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public interface DevoirDepot extends JpaRepository<Devoir, UUID> {

    List<Devoir.Statut> ACTIFS = List.of(Devoir.Statut.PROGRAMME, Devoir.Statut.DEPLACE);

    @Query("select d from Devoir d, Matiere m where m.id = d.matiereId and m.promotionId = ?1 "
            + "and d.debut >= ?2 and d.statut in ?3 order by d.debut")
    List<Devoir> aVenir(UUID promotionId, OffsetDateTime depuis, List<Devoir.Statut> statuts);

    default List<Devoir> aVenir(UUID promotionId, OffsetDateTime depuis) {
        return aVenir(promotionId, depuis, ACTIFS);
    }

    @Query("select d from Devoir d, Matiere m where m.id = d.matiereId and m.promotionId = ?1 "
            + "and (d.debut < ?2 or d.statut not in ?3) order by d.debut desc")
    List<Devoir> passes(UUID promotionId, OffsetDateTime avant, List<Devoir.Statut> statuts);

    default List<Devoir> passes(UUID promotionId, OffsetDateTime avant) {
        return passes(promotionId, avant, ACTIFS);
    }

    @Query("select d from Devoir d where d.debut < ?1 and d.statut in ?2")
    List<Devoir> echus(OffsetDateTime avant, List<Devoir.Statut> statuts);

    List<Devoir> findByMatiereIdAndModuleIdIsNull(UUID matiereId);

    long countByStatutIn(List<Devoir.Statut> statuts);
}
