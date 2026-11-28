package bf.ist.club.hometeacher.securite;

import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.EnumSet;

/** Lit le jeton d'accès de l'en-tête Authorization et ouvre le contexte de sécurité. */
@Component
@RequiredArgsConstructor
public class JwtFiltre extends OncePerRequestFilter {

    private final JwtService jwt;
    private final UtilisateurDepot utilisateurs;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse rep, FilterChain chaine)
            throws ServletException, IOException {
        String h = req.getHeader("Authorization");
        if (h != null && h.startsWith("Bearer ")) {
            jwt.lire(h.substring(7)).flatMap(c -> utilisateurs.findById(c.utilisateurId())
                            .filter(u -> u.getStatut() == Utilisateur.Statut.ACTIF && u.getVersionSession() == c.version()))
                    .ifPresent(u -> {
                        var roles = u.getRoles().isEmpty() ? EnumSet.noneOf(bf.ist.club.hometeacher.utilisateur.Role.class) : EnumSet.copyOf(u.getRoles());
                        var p = new Principal(u.getId(), u.getPromotionId(), roles);
                        var auth = new UsernamePasswordAuthenticationToken(p, null,
                                roles.stream().map(r -> new SimpleGrantedAuthority("ROLE_" + r.name())).toList());
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    });
        }
        chaine.doFilter(req, rep);
    }
}
