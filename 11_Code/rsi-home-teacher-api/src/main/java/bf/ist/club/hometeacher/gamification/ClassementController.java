package bf.ist.club.hometeacher.gamification;

import bf.ist.club.hometeacher.securite.Courant;
import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class ClassementController {

    private final UtilisateurDepot utilisateurs;
    private final EvenementXpDepot xp;
    private final BadgeDepot badges;
    private final BadgeObtenuDepot obtenus;
    private final Clock horloge;

    public record Ligne(int rang, String nom, String initiales, long xp, boolean moi) {
    }

    public record BadgeDto(String code, String libelle, String description, String icone, boolean obtenu, Instant obtenuLe) {
    }

    @GetMapping("/classement")
    public List<Ligne> classement(@RequestParam(defaultValue = "SEMAINE") String periode) {
        var p = Courant.principal();
        if (p.promotionId() == null) return List.of();
        LocalDate j = LocalDate.now(horloge);
        LocalDate debut = switch (periode) {
            case "MOIS" -> j.withDayOfMonth(1);
            case "ANNEE" -> j.getMonthValue() >= 9 ? LocalDate.of(j.getYear(), 9, 1) : LocalDate.of(j.getYear() - 1, 9, 1);
            default -> j.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        };
        List<Utilisateur> promo = utilisateurs.findByPromotionIdAndStatut(p.promotionId(), Utilisateur.Statut.ACTIF);
        Map<UUID, Long> totaux = new HashMap<>();
        if (!promo.isEmpty()) {
            for (Object[] r : xp.totaux(debut.atStartOfDay(horloge.getZone()).toInstant(), promo.stream().map(Utilisateur::getId).toList())) {
                totaux.put((UUID) r[0], ((Number) r[1]).longValue());
            }
        }
        List<Utilisateur> tries = new ArrayList<>(promo);
        tries.sort(Comparator.comparingLong((Utilisateur u) -> -totaux.getOrDefault(u.getId(), 0L)).thenComparing(Utilisateur::getPrenom));
        List<Ligne> lignes = new ArrayList<>();
        int rang = 0;
        for (Utilisateur u : tries) {
            rang++;
            boolean moi = u.getId().equals(p.id());
            if (u.isMasqueClassement() && !moi) continue;
            lignes.add(new Ligne(rang, u.nomAffiche(), u.initiales(), totaux.getOrDefault(u.getId(), 0L), moi));
        }
        return lignes;
    }

    @GetMapping("/moi/badges")
    public List<BadgeDto> mesBadges() {
        var id = Courant.principal().id();
        Map<String, Instant> mes = obtenus.findByUtilisateurId(id).stream()
                .collect(Collectors.toMap(BadgeObtenu::getBadgeCode, BadgeObtenu::getObtenuLe));
        return badges.findAll().stream()
                .map(b -> new BadgeDto(b.getCode(), b.getLibelle(), b.getDescription(), b.getIcone(), mes.containsKey(b.getCode()), mes.get(b.getCode())))
                .sorted(Comparator.comparing((BadgeDto b) -> !b.obtenu()))
                .toList();
    }
}
