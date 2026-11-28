package bf.ist.club.hometeacher.apprentissage;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ReponseDonneeDepot extends JpaRepository<ReponseDonnee, UUID> {
}
