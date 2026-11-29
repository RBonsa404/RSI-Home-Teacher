package bf.ist.club.hometeacher.securite;

import bf.ist.club.hometeacher.commun.Ids;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.promotion.Promotion;
import bf.ist.club.hometeacher.promotion.PromotionDepot;
import bf.ist.club.hometeacher.utilisateur.Preferences;
import bf.ist.club.hometeacher.utilisateur.PreferencesDepot;
import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Base64;
import java.util.Deque;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/** Inscription, connexion, rafraîchissement et réinitialisation du mot de passe. */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UtilisateurDepot utilisateurs;
    private final PromotionDepot promotions;
    private final PreferencesDepot preferences;
    private final JetonRafraichissementDepot jetons;
    private final JetonActionDepot actions;
    private final PasswordEncoder encodeur;
    private final JwtService jwt;
    private final ObjectProvider<JavaMailSender> mail;

    @Value("${app.inscription.confirmation-email}")
    private boolean confirmationEmail;
    @Value("${app.jwt.duree-rafraichissement-jours}")
    private long joursRafraichissement;
    @Value("${app.front-url}")
    private String frontUrl;
    @Value("${spring.mail.host:}")
    private String smtp;
    @Value("${app.mail.expediteur:}")
    private String expediteur;

    private static final SecureRandom ALEA = new SecureRandom();
    private final Map<String, Deque<Instant>> echecs = new ConcurrentHashMap<>();

    public record Session(String jetonAcces, long expireDans, String jetonRafraichissement, UUID utilisateurId) {
    }

    @Transactional
    public Utilisateur inscrire(String prenom, String nom, String email, String motDePasse, String code) {
        Promotion promo = promotions.parCodeInvitation(code.trim().replace(" ", ""))
                .filter(Promotion::isOuverte)
                .orElseThrow(() -> MetierException.invalide("Code inconnu. Vérifie-le auprès de ton délégué."));
        verifierMotDePasse(motDePasse);
        if (utilisateurs.parEmail(email.trim()).isPresent()) {
            throw MetierException.conflit("Adresse déjà utilisée",
                    "Un compte existe déjà avec cette adresse. Connecte-toi ou réinitialise ton mot de passe.");
        }
        Utilisateur u = new Utilisateur();
        u.setPrenom(prenom.trim());
        u.setNom(nom.trim());
        u.setEmail(email.trim().toLowerCase());
        u.setMotDePasseHash(encodeur.encode(motDePasse));
        u.setPromotionId(promo.getId());
        u.setStatut(confirmationEmail ? Utilisateur.Statut.A_CONFIRMER : Utilisateur.Statut.ACTIF);
        utilisateurs.save(u);
        preferences.save(new Preferences(u.getId()));
        if (confirmationEmail) {
            String jeton = creerJetonAction(u.getId(), "CONFIRMATION", Duration.ofHours(24));
            envoyer(u.getEmail(), "Confirme ton compte RSI Home Teacher",
                    "Bonjour " + u.getPrenom() + ",\n\nConfirme ton adresse en ouvrant ce lien (valable 24 h) :\n"
                            + frontUrl + "/confirmer?jeton=" + jeton + "\n\nLe Club Informatique de l'IST");
        }
        return u;
    }

    @Transactional
    public Session confirmer(String jeton) {
        JetonAction a = utiliserJetonAction(jeton, "CONFIRMATION");
        Utilisateur u = utilisateurs.findById(a.getUtilisateurId()).orElseThrow();
        u.setStatut(Utilisateur.Statut.ACTIF);
        return ouvrirSession(u);
    }

    @Transactional
    public Session connecter(String email, String motDePasse) {
        String cle = email.trim().toLowerCase();
        Deque<Instant> liste = echecs.computeIfAbsent(cle, k -> new ArrayDeque<>());
        synchronized (liste) {
            liste.removeIf(t -> t.isBefore(Instant.now().minus(Duration.ofMinutes(15))));
            if (liste.size() >= 5) {
                throw new MetierException(HttpStatus.TOO_MANY_REQUESTS, "Trop de tentatives",
                        "Trop d'essais. Réessaie dans 15 minutes.");
            }
        }
        Utilisateur u = utilisateurs.parEmail(cle).orElse(null);
        if (u == null || !encodeur.matches(motDePasse, u.getMotDePasseHash())) {
            synchronized (liste) {
                liste.add(Instant.now());
            }
            throw new MetierException(HttpStatus.UNAUTHORIZED, "Identifiants incorrects", "Adresse ou mot de passe incorrect.");
        }
        echecs.remove(cle);
        if (u.getStatut() == Utilisateur.Statut.A_CONFIRMER) {
            throw new MetierException(HttpStatus.FORBIDDEN, "Adresse non confirmée", "Confirme ton adresse e-mail avec le lien reçu.");
        }
        if (u.getStatut() == Utilisateur.Statut.SUSPENDU) {
            throw MetierException.interdit("Ce compte est suspendu. Contacte le bureau du Club.");
        }
        return ouvrirSession(u);
    }

    @Transactional
    public Session rafraichir(String jeton) {
        if (jeton == null || jeton.isBlank()) {
            throw new MetierException(HttpStatus.UNAUTHORIZED, "Session expirée", "Reconnecte-toi.");
        }
        JetonRafraichissement j = jetons.findByEmpreinte(empreinte(jeton))
                .filter(x -> x.getRevoqueLe() == null && x.getExpireLe().isAfter(Instant.now()))
                .orElseThrow(() -> new MetierException(HttpStatus.UNAUTHORIZED, "Session expirée", "Reconnecte-toi."));
        j.setRevoqueLe(Instant.now());
        Utilisateur u = utilisateurs.findById(j.getUtilisateurId())
                .filter(x -> x.getStatut() == Utilisateur.Statut.ACTIF)
                .orElseThrow(() -> new MetierException(HttpStatus.UNAUTHORIZED, "Session expirée", "Reconnecte-toi."));
        return ouvrirSession(u);
    }

    @Transactional
    public void deconnecter(String jeton) {
        if (jeton == null) return;
        jetons.findByEmpreinte(empreinte(jeton)).ifPresent(j -> j.setRevoqueLe(Instant.now()));
    }

    @Transactional
    public void oubli(String email) {
        utilisateurs.parEmail(email.trim()).ifPresent(u -> {
            String jeton = creerJetonAction(u.getId(), "MOT_DE_PASSE", Duration.ofHours(1));
            envoyer(u.getEmail(), "Nouveau mot de passe RSI Home Teacher",
                    "Bonjour " + u.getPrenom() + ",\n\nChoisis un nouveau mot de passe avec ce lien (valable 1 h) :\n"
                            + frontUrl + "/mot-de-passe?jeton=" + jeton + "\n\nSi tu n'as rien demandé, ignore ce message.");
        });
    }

    @Transactional
    public void reinitialiser(String jeton, String motDePasse) {
        verifierMotDePasse(motDePasse);
        JetonAction a = utiliserJetonAction(jeton, "MOT_DE_PASSE");
        Utilisateur u = utilisateurs.findById(a.getUtilisateurId()).orElseThrow();
        u.setMotDePasseHash(encodeur.encode(motDePasse));
        u.setVersionSession(u.getVersionSession() + 1);
        jetons.revoquerTout(u.getId(), Instant.now());
    }

    public long dureeRafraichissementSecondes() {
        return Duration.ofDays(joursRafraichissement).toSeconds();
    }

    private Session ouvrirSession(Utilisateur u) {
        String brut = aleatoire();
        JetonRafraichissement j = new JetonRafraichissement();
        j.setUtilisateurId(u.getId());
        j.setEmpreinte(empreinte(brut));
        j.setExpireLe(Instant.now().plus(Duration.ofDays(joursRafraichissement)));
        jetons.save(j);
        return new Session(jwt.creer(u), jwt.dureeSecondes(), brut, u.getId());
    }

    private void verifierMotDePasse(String m) {
        if (m == null || m.length() < 8 || m.chars().noneMatch(Character::isDigit)) {
            throw MetierException.invalide("Le mot de passe doit compter 8 caractères au moins, dont un chiffre.");
        }
    }

    private String creerJetonAction(UUID utilisateur, String objet, Duration duree) {
        String brut = aleatoire();
        JetonAction a = new JetonAction();
        a.setId(Ids.nouveau());
        a.setUtilisateurId(utilisateur);
        a.setObjet(objet);
        a.setEmpreinte(empreinte(brut));
        a.setExpireLe(Instant.now().plus(duree));
        actions.save(a);
        return brut;
    }

    private JetonAction utiliserJetonAction(String brut, String objet) {
        JetonAction a = actions.findByEmpreinte(empreinte(brut == null ? "" : brut))
                .filter(x -> x.getObjet().equals(objet) && x.getUtiliseLe() == null)
                .orElseThrow(() -> new MetierException(HttpStatus.GONE, "Lien invalide", "Ce lien n'est plus valable."));
        if (a.getExpireLe().isBefore(Instant.now())) {
            throw new MetierException(HttpStatus.GONE, "Lien expiré", "Ce lien a expiré. Demande-en un nouveau.");
        }
        a.setUtiliseLe(Instant.now());
        return a;
    }

    private void envoyer(String a, String sujet, String texte) {
        JavaMailSender m = mail.getIfAvailable();
        if (smtp == null || smtp.isBlank() || m == null) {
            log.info("E-mail non envoyé (SMTP non configuré) pour {} : {}\n{}", a, sujet, texte);
            return;
        }
        try {
            var msg = m.createMimeMessage();
            var aide = new org.springframework.mail.javamail.MimeMessageHelper(msg, true, "UTF-8");
            if (expediteur != null && !expediteur.isBlank()) aide.setFrom(expediteur);
            aide.setTo(a);
            aide.setSubject(sujet);
            aide.setText(texte, enHtml(texte));
            m.send(msg);
        } catch (Exception e) {
            log.warn("Échec d'envoi d'e-mail à {} : {}", a, e.getMessage());
        }
    }

    /** Version HTML du courriel : les adresses deviennent un bouton cliquable, suivi du lien en clair. */
    static String enHtml(String texte) {
        String sur = texte.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
        String liens = sur.replaceAll("(https?://\\S+)",
                "<br><a href=\"$1\" style=\"display:inline-block;margin:10px 0;padding:12px 22px;background:#1d4ed8;color:#ffffff;"
                        + "border-radius:8px;text-decoration:none;font-weight:bold\">Ouvrir le lien</a><br>"
                        + "<a href=\"$1\" style=\"color:#1d4ed8;font-size:12px;word-break:break-all\">$1</a>");
        return "<div style=\"font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#0f172a\">"
                + liens.replace("\n", "<br>") + "</div>";
    }

    static String aleatoire() {
        byte[] b = new byte[32];
        ALEA.nextBytes(b);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    static String empreinte(String brut) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(brut.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
