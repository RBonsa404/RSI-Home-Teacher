package bf.ist.club.hometeacher.promotion;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.UUID;

public interface PromotionDepot extends JpaRepository<Promotion, UUID> {
    @Query("select p from Promotion p where upper(p.codeInvitation) = upper(?1)")
    Optional<Promotion> parCodeInvitation(String code);

    Optional<Promotion> findByCode(String code);
}
