package bf.ist.club.hometeacher.contenu;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface FlashcardDepot extends JpaRepository<Flashcard, UUID> {
    List<Flashcard> findByNiveauIdOrderByOrdre(UUID niveauId);

    List<Flashcard> findByNiveauIdIn(Collection<UUID> niveauIds);

    long countByNiveauIdIn(Collection<UUID> niveauIds);
}
