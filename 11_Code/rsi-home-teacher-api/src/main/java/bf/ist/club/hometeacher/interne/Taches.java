package bf.ist.club.hometeacher.interne;

import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.notification.NotificationDepot;
import bf.ist.club.hometeacher.notification.NotificationService;
import bf.ist.club.hometeacher.planification.PlanRevision;
import bf.ist.club.hometeacher.planification.PlanRevisionDepot;
import bf.ist.club.hometeacher.planification.PlanService;
import bf.ist.club.hometeacher.planification.Seance;
import bf.ist.club.hometeacher.planification.SeanceDepot;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import bf.ist.club.hometeacher.utilisateur.Preferences;
import bf.ist.club.hometeacher.utilisateur.PreferencesDepot;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.Collectors;

/** Tâches planifiées (UC-18) : séances manquées, devoirs passés, rappels du jour, rappels J-7 et J-2. */
@Service
@EnableScheduling
@RequiredArgsConstructor
@Slf4j
public class Taches {

    private final SeanceDepot seances;
    private final PlanRevisionDepot plans;
    private final PlanService planService;
    private final DevoirDepot devoirs;
    private final MatiereDepot matieres;
    private final PreferencesDepot preferences;
    private final NotificationService notifications;
    private final NotificationDepot notifDepot;
    private final TransactionTemplate tx;
    private final Clock horloge;
    private final ReentrantLock verrou = new ReentrantLock();

    @Scheduled(cron = "0 */15 * * * *")
    public void planifie() {
        executer();
    }

    public Map<String, Object> executer() {
        Map<String, Object> bilan = new LinkedHashMap<>();
        if (!verrou.tryLock()) {
            bilan.put("ignore", "déjà en cours");
            return bilan;
        }
        try {
            LocalDate j = LocalDate.now(horloge);
            Set<UUID> aRecalculer = new HashSet<>();
            tx.executeWithoutResult(s -> {
                List<Seance> echues = seances.echues(j);
                echues.forEach(x -> x.setStatut("MANQUEE"));
                plans.findAllById(echues.stream().map(Seance::getPlanId).distinct().toList()).forEach(p -> aRecalculer.add(p.getUtilisateurId()));
                bilan.put("seancesManquees", echues.size());
                List<Devoir> passes = devoirs.echus(j.atStartOfDay(horloge.getZone()).toOffsetDateTime(), DevoirDepot_ACTIFS());
                passes.forEach(d -> d.setStatut(Devoir.Statut.PASSE));
                bilan.put("devoirsPasses", passes.size());
            });
            for (UUID u : aRecalculer) {
                tx.executeWithoutResult(s -> planService.recalculer(u));
            }
            bilan.put("plansRecalcules", aRecalculer.size());
            int rappels = tx.execute(s -> rappels(j));
            bilan.put("rappels", rappels);
        } catch (Exception e) {
            log.error("Échec des tâches planifiées", e);
            bilan.put("erreur", e.getMessage());
        } finally {
            verrou.unlock();
        }
        return bilan;
    }

    private static List<Devoir.Statut> DevoirDepot_ACTIFS() {
        return List.of(Devoir.Statut.PROGRAMME, Devoir.Statut.DEPLACE);
    }

    private int rappels(LocalDate j) {
        int n = 0;
        Instant debutJour = j.atStartOfDay(horloge.getZone()).toInstant();
        LocalTime maintenant = LocalTime.now(horloge);
        if (maintenant.isBefore(LocalTime.of(6, 0)) || maintenant.isAfter(LocalTime.of(22, 0))) return 0;
        List<PlanRevision> actifs = plans.findByStatut("ACTIF");
        Map<UUID, List<PlanRevision>> parUtilisateur = actifs.stream().collect(Collectors.groupingBy(PlanRevision::getUtilisateurId));
        for (var e : parUtilisateur.entrySet()) {
            UUID u = e.getKey();
            Preferences pref = preferences.findById(u).orElse(null);
            if (pref == null || !pref.isNotifications()) continue;
            if (!maintenant.isBefore(pref.getHeureRappel()) && !notifDepot.existsByUtilisateurIdAndTypeAndCreeLeAfter(u, "SEANCE_DU_JOUR", debutJour)) {
                List<Seance> duJour = seances.findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(e.getValue().stream().map(PlanRevision::getId).toList(), j, j)
                        .stream().filter(s -> "PLANIFIEE".equals(s.getStatut())).toList();
                if (!duJour.isEmpty()) {
                    int min = duJour.stream().mapToInt(Seance::getDureeMin).sum();
                    notifications.creer(u, "SEANCE_DU_JOUR", "Ta séance du jour t'attend",
                            duJour.size() + (duJour.size() > 1 ? " séances" : " séance") + ", " + min + " min en tout.", "/aujourdhui");
                    n++;
                }
            }
            for (PlanRevision p : e.getValue()) {
                Devoir d = devoirs.findById(p.getDevoirId()).orElse(null);
                if (d == null) continue;
                long jours = ChronoUnit.DAYS.between(j, d.getDebut().atZoneSameInstant(horloge.getZone()).toLocalDate());
                if (jours != 7 && jours != 2) continue;
                String type = jours == 7 ? "DEVOIR_J7" : "DEVOIR_J2";
                String lien = "/devoirs#" + d.getId();
                if (notifDepot.existsByUtilisateurIdAndTypeAndLienAndCreeLeAfter(u, type, lien, debutJour.minus(3, ChronoUnit.DAYS))) continue;
                String matiere = matieres.findById(d.getMatiereId()).map(m -> m.getIntitule()).orElse("");
                notifications.creer(u, type, "Devoir de " + matiere + " dans " + jours + " jours",
                        jours == 7 ? "Une semaine pour boucler ton plan. Tu tiens le rythme." : "Examen blanc et veille d'examen sont prévus. Tu y es presque.", lien);
                n++;
            }
        }
        return n;
    }
}
