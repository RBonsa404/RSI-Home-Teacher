package bf.ist.club.hometeacher.securite;

import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;

/** Jetons d'accès courts (15 min), signés HMAC-SHA-256. */
@Service
@Slf4j
public class JwtService {

    private final Environment env;
    private final String secret;
    private final Duration duree;
    private SecretKey cle;

    public JwtService(Environment env, @Value("${app.jwt.secret:}") String secret,
                      @Value("${app.jwt.duree-acces-minutes}") long minutes) {
        this.env = env;
        this.secret = secret;
        this.duree = Duration.ofMinutes(minutes);
    }

    @PostConstruct
    void init() {
        byte[] octets;
        if (secret == null || secret.isBlank()) {
            if (env.acceptsProfiles(Profiles.of("prod"))) {
                throw new IllegalStateException("JWT_SECRET est obligatoire en production.");
            }
            log.warn("JWT_SECRET absent : clé aléatoire, les sessions tombent au redémarrage.");
            octets = new byte[64];
            new SecureRandom().nextBytes(octets);
        } else {
            octets = secret.getBytes(StandardCharsets.UTF_8);
            if (octets.length < 32) throw new IllegalStateException("JWT_SECRET doit compter au moins 32 octets.");
        }
        cle = Keys.hmacShaKeyFor(octets);
    }

    public String creer(Utilisateur u) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(u.getId().toString())
                .claim("v", u.getVersionSession())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(duree)))
                .signWith(cle)
                .compact();
    }

    public long dureeSecondes() {
        return duree.toSeconds();
    }

    public record Contenu(UUID utilisateurId, int version) {
    }

    public Optional<Contenu> lire(String jeton) {
        try {
            Claims c = Jwts.parser().verifyWith(cle).build().parseSignedClaims(jeton).getPayload();
            Integer v = c.get("v", Integer.class);
            return Optional.of(new Contenu(UUID.fromString(c.getSubject()), v == null ? 0 : v));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
