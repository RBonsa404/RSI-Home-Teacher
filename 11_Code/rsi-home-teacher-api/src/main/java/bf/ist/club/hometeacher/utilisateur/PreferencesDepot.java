package bf.ist.club.hometeacher.utilisateur;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface PreferencesDepot extends JpaRepository<Preferences, UUID> {
}
