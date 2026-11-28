package bf.ist.club.hometeacher.contenu;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface ModuleDepot extends JpaRepository<Module, UUID> {

    @Query("select mo from Module mo, Matiere ma where ma.id = mo.matiereId "
            + "and ma.promotionId = ?1 and mo.statut = ?2 order by mo.titre")
    List<Module> parPromoEtStatut(UUID promotionId, Module.Statut statut);

    default List<Module> publiesDeLaPromo(UUID promotionId) {
        return parPromoEtStatut(promotionId, Module.Statut.PUBLIE);
    }

    List<Module> findAllByOrderByCreeLeDesc();

    long countByStatut(Module.Statut statut);
}
