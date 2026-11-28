package bf.ist.club.hometeacher.gamification;

import bf.ist.club.hometeacher.notification.NotificationService;
import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

/** Points d'expérience, série de jours et badges (barème des spécifications, section 4.6). */
@Service
@RequiredArgsConstructor
public class Gamification {

    public static final int XP_FICHE = 10, XP_CARTE = 1, XP_QUIZ = 30, XP_QUIZ_BONUS = 10, XP_SEANCE = 20,
            XP_EXAMEN = 50, XP_SIGNALEMENT = 30, PLAFOND_CARTES_JOUR = 20;

    private final UtilisateurDepot utilisateurs;
    private final EvenementXpDepot xp;
    private final BadgeObtenuDepot obtenus;
    private final BadgeDepot badges;
    private final NotificationService notifications;
    private final Clock horloge;

    /** Ajoute des points, met à jour la série et renvoie les points réellement ajoutés. */
    @Transactional
    public int ajouter(UUID utilisateurId, String source, int points) {
        Utilisateur u = utilisateurs.findById(utilisateurId).orElseThrow();
        LocalDate aujourdhui = LocalDate.now(horloge);
        if ("CARTE".equals(source)) {
            long deja = xp.somme(utilisateurId, "CARTE", aujourdhui.atStartOfDay(horloge.getZone()).toInstant());
            points = (int) Math.max(0, Math.min(points, PLAFOND_CARTES_JOUR - deja));
        }
        if (points > 0) {
            xp.save(new EvenementXp(utilisateurId, source, points));
            u.setXpTotal(u.getXpTotal() + points);
        }
        marquerActivite(u, aujourdhui);
        return points;
    }

    private void marquerActivite(Utilisateur u, LocalDate jour) {
        if (jour.equals(u.getDerniereActivite())) return;
        u.setSerieJours(jour.minusDays(1).equals(u.getDerniereActivite()) ? u.getSerieJours() + 1 : 1);
        u.setDerniereActivite(jour);
        if (u.getSerieJours() >= 7) attribuer(u.getId(), "SERIE_7");
        if (u.getSerieJours() >= 30) attribuer(u.getId(), "SERIE_30");
    }

    /** Attribue un badge s'il n'est pas déjà obtenu ; renvoie vrai si c'est nouveau. */
    @Transactional
    public boolean attribuer(UUID utilisateurId, String code) {
        if (obtenus.existsByUtilisateurIdAndBadgeCode(utilisateurId, code)) return false;
        obtenus.save(new BadgeObtenu(utilisateurId, code));
        badges.findById(code).ifPresent(b -> notifications.creer(utilisateurId, "BADGE",
                "Badge obtenu : " + b.getLibelle(), "Bien joué camarade. " + b.getDescription() + ".", "/classement"));
        return true;
    }

    /** Série affichée : remise à zéro si la dernière activité date d'avant-hier ou plus. */
    public int serieCourante(Utilisateur u) {
        LocalDate j = LocalDate.now(horloge);
        if (u.getDerniereActivite() == null) return 0;
        return u.getDerniereActivite().isBefore(j.minusDays(1)) ? 0 : u.getSerieJours();
    }

    public ZoneId zone() {
        return horloge.getZone();
    }
}
