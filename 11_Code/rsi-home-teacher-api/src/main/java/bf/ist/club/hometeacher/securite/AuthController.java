package bf.ist.club.hometeacher.securite;

import bf.ist.club.hometeacher.utilisateur.Profils;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    static final String COOKIE = "rht_session";

    private final AuthService auth;
    private final Profils profils;

    @Value("${app.cookie.secure}")
    private boolean cookieSecure;

    public record Inscription(@NotBlank @Size(max = 80) String prenom, @NotBlank @Size(max = 80) String nom,
                              @NotBlank @Email String email, @NotBlank String motDePasse, @NotBlank String codeInvitation) {
    }

    public record Connexion(@NotBlank @Email String email, @NotBlank String motDePasse) {
    }

    public record Jeton(@NotBlank String jeton) {
    }

    public record Reinitialisation(@NotBlank String jeton, @NotBlank String motDePasse) {
    }

    public record DemandeOubli(@NotBlank String email) {
    }

    public record SessionDto(String jetonAcces, long expireDans, Profils.Profil profil) {
    }

    @PostMapping("/inscription")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> inscription(@Valid @RequestBody Inscription i, HttpServletResponse rep) {
        var u = auth.inscrire(i.prenom(), i.nom(), i.email(), i.motDePasse(), i.codeInvitation());
        if (u.getStatut() == bf.ist.club.hometeacher.utilisateur.Utilisateur.Statut.ACTIF) {
            return Map.of("confirmationRequise", false, "session", repondre(auth.connecter(i.email(), i.motDePasse()), rep));
        }
        return Map.of("confirmationRequise", true);
    }

    @PostMapping("/confirmer")
    public SessionDto confirmer(@Valid @RequestBody Jeton j, HttpServletResponse rep) {
        return repondre(auth.confirmer(j.jeton()), rep);
    }

    @PostMapping("/connexion")
    public SessionDto connexion(@Valid @RequestBody Connexion c, HttpServletResponse rep) {
        return repondre(auth.connecter(c.email(), c.motDePasse()), rep);
    }

    @PostMapping("/rafraichir")
    public SessionDto rafraichir(@CookieValue(name = COOKIE, required = false) String jeton, HttpServletResponse rep) {
        return repondre(auth.rafraichir(jeton), rep);
    }

    @PostMapping("/deconnexion")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deconnexion(@CookieValue(name = COOKIE, required = false) String jeton, HttpServletResponse rep) {
        auth.deconnecter(jeton);
        rep.addHeader(HttpHeaders.SET_COOKIE, cookie("", 0).toString());
    }

    @PostMapping("/mot-de-passe/oubli")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void oubli(@Valid @RequestBody DemandeOubli e) {
        auth.oubli(e.email());
    }

    @PostMapping("/mot-de-passe/reinitialiser")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reinitialiser(@Valid @RequestBody Reinitialisation r) {
        auth.reinitialiser(r.jeton(), r.motDePasse());
    }

    private SessionDto repondre(AuthService.Session s, HttpServletResponse rep) {
        rep.addHeader(HttpHeaders.SET_COOKIE, cookie(s.jetonRafraichissement(), auth.dureeRafraichissementSecondes()).toString());
        return new SessionDto(s.jetonAcces(), s.expireDans(), profils.de(s.utilisateurId()));
    }

    private ResponseCookie cookie(String valeur, long age) {
        return ResponseCookie.from(COOKIE, valeur).httpOnly(true).secure(cookieSecure).sameSite("Strict")
                .path("/api/v1/auth").maxAge(age).build();
    }
}
