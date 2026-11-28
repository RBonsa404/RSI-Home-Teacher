package bf.ist.club.hometeacher.securite;

import bf.ist.club.hometeacher.utilisateur.Role;

import java.util.Set;
import java.util.UUID;

/** Utilisateur authentifié, porté par le contexte de sécurité. */
public record Principal(UUID id, UUID promotionId, Set<Role> roles) {
    public boolean a(Role r) {
        return roles.contains(r) || (r == Role.CONTRIBUTEUR && roles.contains(Role.ADMIN));
    }
}
