package bf.ist.club.hometeacher.planification;

import bf.ist.club.hometeacher.apprentissage.Cartes;
import bf.ist.club.hometeacher.apprentissage.Progression;
import bf.ist.club.hometeacher.apprentissage.ProgressionNiveau;
import bf.ist.club.hometeacher.calendrier.CreneauCours;
import bf.ist.club.hometeacher.calendrier.CreneauCoursDepot;
import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.commun.Evenements;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.contenu.Niveau;
import bf.ist.club.hometeacher.contenu.NiveauDepot;
import bf.ist.club.hometeacher.gamification.Gamification;
import bf.ist.club.hometeacher.promotion.Matiere;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import bf.ist.club.hometeacher.utilisateur.Disponibilite;
import bf.ist.club.hometeacher.utilisateur.DisponibiliteDepot;
import bf.ist.club.hometeacher.utilisateur.Preferences;
import bf.ist.club.hometeacher.utilisateur.PreferencesDepot;
import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/** Charge les données, appelle le planificateur et enregistre les séances (dossier technique, section 4.3). */
@Service
@RequiredArgsConstructor
@Slf4j
public class PlanService {

    private final PlanRevisionDepot plans;
    private final SeanceDepot seances;
    private final DevoirDepot devoirs;
    private final MatiereDepot matieres;
    private final NiveauDepot niveaux;
    private final CreneauCoursDepot cours;
    private final PreferencesDepot preferences;
    private final DisponibiliteDepot disponibilites;
    private final UtilisateurDepot utilisateurs;
    private final Progression progression;
    private final Cartes cartes;
    private final Gamification gamification;
    private final Clock horloge;
    private final Planificateur planificateur = new Planificateur();

    record Fenetre(LocalTime debut, LocalTime fin) {
        int minutes() {
            return (int) java.time.Duration.between(debut, fin).toMinutes();
        }
    }

    @Transactional
    public PlanRevision creer(UUID utilisateurId, UUID devoirId) {
        Utilisateur u = utilisateurs.findById(utilisateurId).orElseThrow();
        Devoir d = devoirs.findById(devoirId).orElseThrow(() -> MetierException.introuvable("Devoir"));
        Matiere m = matieres.findById(d.getMatiereId()).orElseThrow();
        if (!m.getPromotionId().equals(u.getPromotionId())) throw MetierException.introuvable("Devoir");
        if (!d.actif() || d.getDebut().toLocalDate().isBefore(LocalDate.now(horloge))) {
            throw MetierException.conflit("Devoir passé", "Ce devoir est passé ou annulé.");
        }
        if (d.getModuleId() == null) {
            throw MetierException.conflit("Module en préparation", "Le module de cette matière n'est pas encore publié par le Club.");
        }
        PlanRevision p = plans.findByUtilisateurIdAndDevoirId(utilisateurId, devoirId).orElseGet(() -> {
            PlanRevision n = new PlanRevision();
            n.setUtilisateurId(utilisateurId);
            n.setDevoirId(devoirId);
            return n;
        });
        p.setStatut("ACTIF");
        plans.save(p);
        recalculer(utilisateurId);
        return p;
    }

    /** Recalcule tous les plans actifs d'un étudiant, en arbitrant entre ses devoirs (RG-23, RG-25). */
    @Transactional
    public void recalculer(UUID utilisateurId) {
        LocalDate aujourdhui = LocalDate.now(horloge);
        List<PlanRevision> actifs = new ArrayList<>(plans.findByUtilisateurIdAndStatut(utilisateurId, "ACTIF"));
        Map<UUID, Devoir> dv = devoirs.findAllById(actifs.stream().map(PlanRevision::getDevoirId).toList()).stream()
                .collect(Collectors.toMap(Devoir::getId, x -> x));
        actifs.removeIf(p -> {
            Devoir d = dv.get(p.getDevoirId());
            if (d == null || !d.actif() || d.getDebut().toLocalDate().isBefore(aujourdhui) || d.getModuleId() == null) {
                p.setStatut(d != null && d.getStatut() == Devoir.Statut.ANNULE ? "ABANDONNE" : "TERMINE");
                return true;
            }
            return false;
        });
        if (actifs.isEmpty()) return;
        List<UUID> idsPlans = actifs.stream().map(PlanRevision::getId).toList();
        seances.supprimerAVenir(idsPlans, aujourdhui);
        seances.flush();

        Utilisateur u = utilisateurs.findById(utilisateurId).orElseThrow();
        Preferences pref = preferences.findById(utilisateurId).orElseGet(() -> preferences.save(new Preferences(utilisateurId)));
        LocalDate dernier = actifs.stream().map(p -> dv.get(p.getDevoirId()).getDebut().toLocalDate()).max(Comparator.naturalOrder()).orElse(aujourdhui);
        Map<LocalDate, List<Fenetre>> libres = fenetresLibres(u, pref, aujourdhui, dernier);
        Map<LocalDate, Integer> capacite = new HashMap<>();
        libres.forEach((j, f) -> capacite.put(j, Math.min(pref.getMinutesParJour(), f.stream().mapToInt(Fenetre::minutes).sum())));
        // le temps déjà passé aujourd'hui sur des séances faites est décompté
        int faitAujourdhui = seances.findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(idsPlans, aujourdhui, aujourdhui).stream()
                .filter(s -> !"PLANIFIEE".equals(s.getStatut()) && !"REPORTEE".equals(s.getStatut())).mapToInt(Seance::getDureeMin).sum();
        capacite.computeIfPresent(aujourdhui, (k, v) -> Math.max(0, v - faitAujourdhui));
        seances.findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(idsPlans, aujourdhui, dernier).stream()
                .filter(s -> s.isFixee() && "PLANIFIEE".equals(s.getStatut()))
                .forEach(s -> capacite.computeIfPresent(s.getDate(), (k, v) -> Math.max(0, v - s.getDureeMin())));

        List<Planificateur.DevoirPlan> entrees = new ArrayList<>();
        for (PlanRevision p : actifs) {
            Devoir d = dv.get(p.getDevoirId());
            Matiere m = matieres.findById(d.getMatiereId()).orElseThrow();
            List<Niveau> ns = niveaux.findByModuleIdOrderByOrdre(d.getModuleId());
            Map<UUID, ProgressionNiveau> pr = progression.pour(utilisateurId, ns.stream().map(Niveau::getId).toList());
            entrees.add(new Planificateur.DevoirPlan(d.getId(), m.getIntitule(), d.getDebut().toLocalDate(), d.getCoefficient(),
                    d.getDureeMinutes(), ns.stream().map(n -> {
                        ProgressionNiveau x = pr.get(n.getId());
                        return new Planificateur.NiveauPlan(n.getId(), n.getOrdre(), n.getTitre(), n.getDureeEstimeeMin(),
                                x == null ? 0 : x.getMaitrise(), x != null && x.isFicheLue(), x == null ? 0 : x.getMeilleurScore());
                    }).toList(), p.getCoursJusquAu()));
        }
        boolean cartesDues = cartes.nombreDues(utilisateurId) > 0;
        Planificateur.Resultat r = planificateur.generer(new Planificateur.Entree(aujourdhui, entrees, capacite, true, pref.getMinutesParJour()));

        Map<UUID, PlanRevision> parDevoir = actifs.stream().collect(Collectors.toMap(PlanRevision::getDevoirId, x -> x));
        // Séances déplacées à la main : elles restent à leur date et ne sont pas replanifiées une seconde fois.
        List<Seance> fixees = seances.findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(idsPlans, aujourdhui, dernier).stream()
                .filter(s -> s.isFixee() && "PLANIFIEE".equals(s.getStatut())).toList();
        List<Planificateur.SeancePlan> proposees = new ArrayList<>(r.seances());
        for (Seance x : seances.toutes(idsPlans)) {
            java.util.function.Predicate<Planificateur.SeancePlan> meme = s -> parDevoir.get(s.devoirId()).getId().equals(x.getPlanId())
                    && Objects.equals(s.niveauId(), x.getNiveauId()) && s.type().equals(x.getType());
            boolean finDeParcours = "EXAMEN_BLANC".equals(x.getType()) || "VEILLE".equals(x.getType());
            if ("SUPPRIMEE".equals(x.getStatut()) || finDeParcours && ("EN_COURS".equals(x.getStatut()) || "FAITE".equals(x.getStatut()))) {
                proposees.removeIf(meme);   // supprimée, ou examen blanc déjà commencé : ne pas en proposer un second
            } else if ("EN_COURS".equals(x.getStatut()) && !x.getDate().isBefore(aujourdhui)) {
                proposees.stream().filter(meme).findFirst().ifPresent(proposees::remove);
            }
        }
        for (Seance f : fixees) {
            proposees.stream().filter(s -> parDevoir.get(s.devoirId()).getId().equals(f.getPlanId())
                            && Objects.equals(s.niveauId(), f.getNiveauId()) && s.type().equals(f.getType()))
                    .findFirst().ifPresent(proposees::remove);
        }
        Map<LocalDate, List<Planificateur.SeancePlan>> parJour;
        // un cours déplacé à la main après l'examen blanc proposé repousse celui-ci (et la veille)
        for (Seance f : fixees) {
            if (f.getNiveauId() == null) continue;
            proposees.replaceAll(s -> parDevoir.get(s.devoirId()).getId().equals(f.getPlanId()) && Planificateur.rang(s.type()) > 0
                    && s.date().isBefore(f.getDate())
                    ? new Planificateur.SeancePlan(f.getDate(), s.devoirId(), null, s.type(), s.minutes(), s.titre()) : s);
        }
        parJour = proposees.stream()
                .filter(s -> cartesDues || !"REVISION_CARTES".equals(s.type()) || !s.date().equals(aujourdhui))
                .sorted(Comparator.comparingInt(s -> Planificateur.rang(s.type())))
                .collect(Collectors.groupingBy(Planificateur.SeancePlan::date));
        LocalTime maintenant = LocalTime.now(horloge);
        Map<LocalDate, List<Planificateur.SeancePlan>> jours = parJour;
        fixees.forEach(f -> jours.computeIfAbsent(f.getDate(), k -> new ArrayList<>()));
        jours.forEach((jour, liste) -> {
            List<Fenetre> fen = libres.getOrDefault(jour, List.of());
            int ordre = 0;
            int curseurFenetre = 0;
            LocalTime curseur = fen.isEmpty() ? LocalTime.of(18, 0) : fen.get(0).debut();
            if (jour.equals(aujourdhui) && curseur.isBefore(maintenant)) curseur = arrondirQuart(maintenant);
            for (Seance f : fixees.stream().filter(f -> f.getDate().equals(jour)).toList()) {
                f.setHeureDebut(curseur);
                f.setOrdre(ordre++);
                curseur = curseur.plusMinutes(f.getDureeMin() + 5);
            }
            for (Planificateur.SeancePlan sp : liste) {
                while (curseurFenetre < fen.size() && !curseur.plusMinutes(Math.min(sp.minutes(), 30)).isBefore(fen.get(curseurFenetre).fin())
                        && curseurFenetre + 1 < fen.size()) {
                    curseurFenetre++;
                    if (curseur.isBefore(fen.get(curseurFenetre).debut())) curseur = fen.get(curseurFenetre).debut();
                }
                Seance s = new Seance();
                s.setPlanId(parDevoir.get(sp.devoirId()).getId());
                s.setNiveauId(sp.niveauId());
                s.setDate(jour);
                s.setHeureDebut(curseur);
                s.setOrdre(ordre++);
                s.setDureeMin(sp.minutes());
                s.setType(sp.type());
                seances.save(s);
                LocalTime suivant = curseur.plusMinutes(sp.minutes() + 5);
                curseur = suivant.isBefore(curseur) ? LocalTime.of(23, 30) : suivant;
            }
        });
        for (PlanRevision p : actifs) {
            p.setVersion(p.getVersion() + 1);
            p.setGenereLe(Instant.now());
            p.setPreparationPrevue(r.preparationPrevue().getOrDefault(p.getDevoirId(), 0));
            p.setAlerte(r.alertes().get(p.getDevoirId()));
        }
        log.debug("Plans recalculés pour {} : {} séances", utilisateurId, r.seances().size());
    }

    /** Créneaux libres de chaque jour : disponibilités moins les cours de la promo (RG-20). */
    Map<LocalDate, List<Fenetre>> fenetresLibres(Utilisateur u, Preferences pref, LocalDate du, LocalDate au) {
        Set<DayOfWeek> repos = pref.repos();
        List<Disponibilite> dispos = disponibilites.findByUtilisateurIdOrderByJourAscHeureDebutAsc(u.getId());
        List<CreneauCours> cr = u.getPromotionId() == null ? List.of() : cours.findByPromotionIdOrderByJourAscHeureDebutAsc(u.getPromotionId());
        Map<LocalDate, List<Fenetre>> res = new HashMap<>();
        for (LocalDate j = du; !j.isAfter(au); j = j.plusDays(1)) {
            int jour = j.getDayOfWeek().getValue();
            if (repos.contains(j.getDayOfWeek())) {
                res.put(j, List.of());
                continue;
            }
            List<Fenetre> f = new ArrayList<>();
            List<Disponibilite> duJour = dispos.stream().filter(d -> d.getJour() == jour).toList();
            if (dispos.isEmpty()) {
                f.add(new Fenetre(LocalTime.of(18, 0), LocalTime.of(18, 0).plusMinutes(Math.max(pref.getMinutesParJour(), 60))));
            } else {
                for (Disponibilite d : duJour) f.add(new Fenetre(d.getHeureDebut(), d.getHeureFin()));
            }
            for (CreneauCours c : cr.stream().filter(c -> c.getJour() == jour).toList()) {
                List<Fenetre> n = new ArrayList<>();
                for (Fenetre x : f) {
                    if (!c.getHeureFin().isAfter(x.debut()) || !c.getHeureDebut().isBefore(x.fin())) {
                        n.add(x);
                        continue;
                    }
                    if (c.getHeureDebut().isAfter(x.debut())) n.add(new Fenetre(x.debut(), c.getHeureDebut()));
                    if (c.getHeureFin().isBefore(x.fin())) n.add(new Fenetre(c.getHeureFin(), x.fin()));
                }
                f = n;
            }
            f.sort(Comparator.comparing(Fenetre::debut));
            res.put(j, f);
        }
        return res;
    }

    private static LocalTime arrondirQuart(LocalTime t) {
        int m = ((t.getMinute() + 14) / 15) * 15;
        LocalTime r = t.withMinute(0).withSecond(0).withNano(0).plusMinutes(m);
        return r.isBefore(t.withSecond(0).withNano(0)) ? LocalTime.of(23, 30) : r;
    }

    @Transactional
    public void recalculerPromo(UUID promotionId) {
        utilisateurs.findByPromotionIdAndStatut(promotionId, Utilisateur.Statut.ACTIF).forEach(u -> {
            if (!plans.findByUtilisateurIdAndStatut(u.getId(), "ACTIF").isEmpty()) recalculer(u.getId());
        });
    }

    /** Une activité terminée valide la séance correspondante du jour (RG-30) ; un quiz relance le calcul. */
    @Transactional
    public void activiteTerminee(Evenements.ActiviteTerminee a) {
        LocalDate j = LocalDate.now(horloge);
        List<UUID> ids = plans.findByUtilisateurIdAndStatut(a.utilisateurId(), "ACTIF").stream().map(PlanRevision::getId).toList();
        if (!ids.isEmpty()) {
            List<String> types = switch (a.type()) {
                case "QUIZ" -> List.of("QUIZ", "REPRISE");
                case "EXAMEN_BLANC" -> List.of("EXAMEN_BLANC", "VEILLE");
                default -> List.of(a.type());
            };
            seances.findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(ids, j, j).stream()
                    .filter(s -> ("PLANIFIEE".equals(s.getStatut()) || "EN_COURS".equals(s.getStatut()))
                            && types.contains(s.getType()) && (a.niveauId() == null ? s.getNiveauId() == null || "EXAMEN_BLANC".equals(a.type())
                            : Objects.equals(a.niveauId(), s.getNiveauId())))
                    .findFirst().ifPresent(s -> {
                        s.setStatut("FAITE");
                        s.setFaiteLe(Instant.now());
                        gamification.ajouter(a.utilisateurId(), "SEANCE", Gamification.XP_SEANCE);
                        if (LocalDateTime.now(horloge).getHour() < 7) gamification.attribuer(a.utilisateurId(), "LEVE_TOT");
                    });
        }
        if ("QUIZ".equals(a.type()) || "EXAMEN_BLANC".equals(a.type())) recalculer(a.utilisateurId());
    }

    /** L'étudiant pose une séance au jour qui lui convient ; le reste du plan s'organise autour. */
    @Transactional
    public Seance deplacer(UUID utilisateurId, UUID seanceId, LocalDate date) {
        Seance s = seances.findById(seanceId).orElseThrow(() -> MetierException.introuvable("Séance"));
        PlanRevision p = plans.findById(s.getPlanId()).filter(x -> x.getUtilisateurId().equals(utilisateurId))
                .orElseThrow(() -> MetierException.introuvable("Séance"));
        verifierDate(p, date);
        if ("FAITE".equals(s.getStatut())) throw MetierException.invalide("Une séance faite ne se déplace pas.");
        s.setDate(date);
        s.setFixee(true);
        s.setStatut("PLANIFIEE");
        seances.saveAndFlush(s);
        recalculer(utilisateurId);
        return s;
    }

    @Transactional
    public void choisirFinDuCours(UUID utilisateurId, UUID planId, LocalDate date) {
        PlanRevision p = plans.findById(planId).filter(x -> x.getUtilisateurId().equals(utilisateurId))
                .orElseThrow(() -> MetierException.introuvable("Plan"));
        if (date != null) verifierDate(p, date);
        p.setCoursJusquAu(date);
        plans.saveAndFlush(p);
        recalculer(utilisateurId);
    }

    private void verifierDate(PlanRevision p, LocalDate date) {
        LocalDate devoir = devoirs.findById(p.getDevoirId()).orElseThrow().getDebut().toLocalDate();
        if (date == null || date.isBefore(LocalDate.now(horloge)) || !date.isBefore(devoir)) {
            throw MetierException.invalide("Choisis une date entre aujourd'hui et la veille du devoir.");
        }
    }

    @Transactional
    public Seance agir(UUID utilisateurId, UUID seanceId, String action) {
        Seance s = seances.findById(seanceId).orElseThrow(() -> MetierException.introuvable("Séance"));
        PlanRevision p = plans.findById(s.getPlanId()).filter(x -> x.getUtilisateurId().equals(utilisateurId))
                .orElseThrow(() -> MetierException.introuvable("Séance"));
        if ("EXAMEN_BLANC".equals(s.getType()) && ("COMMENCER".equals(action) || "TERMINER".equals(action))) {
            long reste = seances.toutes(List.of(p.getId())).stream()
                    .filter(x -> x.getNiveauId() != null && !x.getDate().isAfter(s.getDate())
                            && List.of("PLANIFIEE", "EN_COURS", "REPORTEE").contains(x.getStatut()))
                    .count();
            if (reste > 0) throw MetierException.invalide("Termine d'abord le cours prévu : encore " + reste + " séance(s) avant l'examen blanc.");
        }
        switch (action) {
            case "COMMENCER" -> {
                if ("PLANIFIEE".equals(s.getStatut())) s.setStatut("EN_COURS");
            }
            case "TERMINER" -> {
                if (!"FAITE".equals(s.getStatut())) {
                    s.setStatut("FAITE");
                    s.setFaiteLe(Instant.now());
                    gamification.ajouter(utilisateurId, "SEANCE", Gamification.XP_SEANCE);
                }
            }
            case "SUPPRIMER" -> {
                if ("FAITE".equals(s.getStatut())) throw MetierException.invalide("Une séance faite ne se supprime pas.");
                // les séances jumelles qui restent sont gardées telles quelles
                seances.toutes(List.of(p.getId())).stream()
                        .filter(x -> !x.getId().equals(s.getId()) && "PLANIFIEE".equals(x.getStatut())
                                && Objects.equals(x.getNiveauId(), s.getNiveauId()) && x.getType().equals(s.getType()))
                        .forEach(x -> x.setFixee(true));
                s.setStatut("SUPPRIMEE");
            }
            case "REPORTER" -> {
                s.setStatut("REPORTEE");
                seances.flush();
                recalculer(p.getUtilisateurId());
            }
            default -> throw MetierException.invalide("Action inconnue : " + action);
        }
        return s;
    }

    // ---------- écoute des événements, après validation de la transaction d'origine ----------

    @TransactionalEventListener(fallbackExecution = true)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void surRecalculEtudiant(Evenements.RecalculEtudiant e) {
        recalculer(e.utilisateurId());
    }

    @TransactionalEventListener(fallbackExecution = true)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void surRecalculPromo(Evenements.RecalculPromo e) {
        recalculerPromo(e.promotionId());
    }

    @TransactionalEventListener(fallbackExecution = true)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void surActivite(Evenements.ActiviteTerminee e) {
        activiteTerminee(e);
    }
}
