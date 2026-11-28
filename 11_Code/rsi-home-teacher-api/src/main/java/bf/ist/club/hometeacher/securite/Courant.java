package bf.ist.club.hometeacher.securite;

import bf.ist.club.hometeacher.commun.MetierException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/** Accès à l'utilisateur courant. */
public final class Courant {
    private Courant() {
    }

    public static Principal principal() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a == null || !(a.getPrincipal() instanceof Principal p)) {
            throw new MetierException(HttpStatus.UNAUTHORIZED, "Non connecté", "Connecte-toi pour continuer.");
        }
        return p;
    }
}
