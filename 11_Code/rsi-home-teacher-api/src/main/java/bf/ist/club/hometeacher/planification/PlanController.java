package bf.ist.club.hometeacher.planification;

import bf.ist.club.hometeacher.apprentissage.Cartes;
import bf.ist.club.hometeacher.apprentissage.Progression;
import bf.ist.club.hometeacher.calendrier.CreneauCours;
import bf.ist.club.hometeacher.calendrier.CreneauCoursDepot;
import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.contenu.Niveau;
import bf.ist.club.hometeacher.contenu.NiveauDepot;
import bf.ist.club.hometeacher.gamification.EvenementXpDepot;
import bf.ist.club.hometeacher.gamification.Gamification;
import bf.ist.club.hometeacher.promotion.Matiere;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import bf.ist.club.hometeacher.securite.Courant;
import bf.ist.club.hometeacher.securite.Principal;
import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Lecture des devoirs, plans, séances et de l'écran Aujourd'hui. */
@RestController
@RequiredArgsConstructor
public class PlanController {

    private final PlanService service;
    private final PlanRevisionDepot plans;
    private final SeanceDepot seances;
    private final DevoirDepot devoirs;
    private final MatiereDepot matieres;
    private final NiveauDepot niveaux;
    private final CreneauCoursDepot cours;
    private final UtilisateurDepot utilisateurs;
    private final EvenementXpDepot xp;
    private final Progression progression;
    private final Cartes cartes;
    private final Gamification gamification;
    private final Clock horloge;

    public record MatiereResume(UUID id, String intitule, String couleur) {
    }

    public record DevoirDto(UUID id, MatiereResume matiere, String type, OffsetDateTime debut, int dureeMinutes, String salle,
                            int coefficient, String statut, long joursRestants, UUID moduleId, int preparation, UUID planId,
                            String commentaire) {
    }

    public record SeanceDto(UUID id, LocalDate date, LocalTime heureDebut, int dureeMin, String type, String statut, UUID niveauId,
                            String titre, String detail, UUID moduleId, MatiereResume matiere, UUID devoirId) {
    }

    public record PlanDto(UUID id, DevoirDto devoir, int version, Instant genereLe, int preparationActuelle, int preparationPrevue,
                          String alerte, long seancesFaites, long seancesAVenir, long seancesManquees, List<SeanceDto> seances, LocalDate coursJusquAu) {
    }

    public record Aujourdhui(LocalDate date, String prenom, String message, List<SeanceDto> seances, long cartesDues,
                             List<DevoirDto> prochainsDevoirs, int serieJours, long xpSemaine, int xpTotal, String rang,
                             DevoirDto devoirPrincipal) {
    }

    public record CoursDto(int jour, LocalTime heureDebut, LocalTime heureFin, String matiere, String couleur, String type, String salle) {
    }

    public record Semaine(LocalDate debut, List<SeanceDto> seances, List<CoursDto> cours, List<DevoirDto> devoirs) {
    }

    public record Action(@NotBlank String action, LocalDate date) {
    }

    public record Choix(LocalDate coursJusquAu) {
    }

    @GetMapping("/devoirs")
    @Transactional(readOnly = true)
    public List<DevoirDto> aVenir() {
        Principal p = Courant.principal();
        if (p.promotionId() == null) return List.of();
        return devoirs.aVenir(p.promotionId(), debutDuJour()).stream().map(d -> dto(p, d)).toList();
    }

    @GetMapping("/devoirs/passes")
    @Transactional(readOnly = true)
    public List<DevoirDto> passes() {
        Principal p = Courant.principal();
        if (p.promotionId() == null) return List.of();
        return devoirs.passes(p.promotionId(), debutDuJour()).stream().limit(30).map(d -> dto(p, d)).toList();
    }

    @PostMapping("/devoirs/{id}/plan")
    @ResponseStatus(HttpStatus.CREATED)
    public PlanDto creer(@PathVariable UUID id) {
        Principal p = Courant.principal();
        PlanRevision plan = service.creer(p.id(), id);
        return detail(p, plan.getId());
    }

    @GetMapping("/plans")
    @Transactional(readOnly = true)
    public List<PlanDto> mesPlans() {
        Principal p = Courant.principal();
        return plans.findByUtilisateurIdAndStatut(p.id(), "ACTIF").stream().map(x -> resume(p, x, false))
                .sorted(Comparator.comparing(x -> x.devoir().debut())).toList();
    }

    @GetMapping("/plans/{id}")
    @Transactional(readOnly = true)
    public PlanDto detail(@PathVariable UUID id) {
        return detail(Courant.principal(), id);
    }

    @PostMapping("/plans/{id}/recalculer")
    public PlanDto recalculer(@PathVariable UUID id) {
        Principal p = Courant.principal();
        plan(p, id);
        service.recalculer(p.id());
        return detail(p, id);
    }

    @DeleteMapping("/plans/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void abandonner(@PathVariable UUID id) {
        PlanRevision plan = plan(Courant.principal(), id);
        plan.setStatut("ABANDONNE");
        seances.supprimerAVenir(List.of(plan.getId()), LocalDate.now(horloge));
    }

    @PatchMapping("/plans/{id}")
    public void choisir(@PathVariable UUID id, @RequestBody Choix c) {
        service.choisirFinDuCours(Courant.principal().id(), id, c.coursJusquAu());
    }

    @PatchMapping("/seances/{id}")
    public SeanceDto agir(@PathVariable UUID id, @RequestBody Action a) {
        Principal p = Courant.principal();
        Seance s = ("DEPLACER".equals(a.action()) ? service.deplacer(p.id(), id, a.date()) : service.agir(p.id(), id, a.action()));
        return seancesDto(p, List.of(s)).get(0);
    }

    @GetMapping("/aujourdhui")
    @Transactional(readOnly = true)
    public Aujourdhui aujourdhui() {
        Principal p = Courant.principal();
        Utilisateur u = utilisateurs.findById(p.id()).orElseThrow();
        LocalDate j = LocalDate.now(horloge);
        List<UUID> ids = plans.findByUtilisateurIdAndStatut(p.id(), "ACTIF").stream().map(PlanRevision::getId).toList();
        List<SeanceDto> duJour = ids.isEmpty() ? List.of() : seancesDto(p, seances.findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(ids, j, j));
        List<DevoirDto> prochains = p.promotionId() == null ? List.of()
                : devoirs.aVenir(p.promotionId(), debutDuJour()).stream().limit(4).map(d -> dto(p, d)).toList();
        long dues = cartes.nombreDues(p.id());
        Instant lundi = j.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).atStartOfDay(horloge.getZone()).toInstant();
        long xpSemaine = xp.totaux(lundi, List.of(p.id())).stream().mapToLong(r -> ((Number) r[1]).longValue()).sum();
        DevoirDto principal = prochains.stream().filter(d -> d.planId() != null).findFirst()
                .orElse(prochains.stream().filter(d -> d.moduleId() != null).findFirst().orElse(null));
        return new Aujourdhui(j, u.getPrenom(), message(duJour, dues, principal), duJour, dues, prochains,
                gamification.serieCourante(u), xpSemaine, u.getXpTotal(), bf.ist.club.hometeacher.utilisateur.Profils.rang(u.getXpTotal()), principal);
    }

    @GetMapping("/semaine")
    @Transactional(readOnly = true)
    public Semaine semaine(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut) {
        Principal p = Courant.principal();
        LocalDate lundi = (debut == null ? LocalDate.now(horloge) : debut).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        List<UUID> ids = plans.findByUtilisateurIdAndStatut(p.id(), "ACTIF").stream().map(PlanRevision::getId).toList();
        List<SeanceDto> s = ids.isEmpty() ? List.of() : seancesDto(p, seances.findByPlanIdInAndDateBetweenOrderByDateAscOrdreAsc(ids, lundi, lundi.plusDays(6)));
        List<CoursDto> c = new ArrayList<>();
        if (p.promotionId() != null) {
            Map<UUID, Matiere> mats = matieres.findByPromotionIdOrderByIntitule(p.promotionId()).stream().collect(Collectors.toMap(Matiere::getId, Function.identity()));
            for (CreneauCours x : cours.findByPromotionIdOrderByJourAscHeureDebutAsc(p.promotionId())) {
                Matiere m = x.getMatiereId() == null ? null : mats.get(x.getMatiereId());
                c.add(new CoursDto(x.getJour(), x.getHeureDebut(), x.getHeureFin(), m == null ? "Cours" : m.getIntitule(),
                        m == null ? "#94A3B8" : m.getCouleur(), x.getType(), x.getSalle()));
            }
        }
        List<DevoirDto> dvs = p.promotionId() == null ? List.of() : devoirs.aVenir(p.promotionId(), debutDuJour()).stream()
                .filter(d -> !d.getDebut().toLocalDate().isAfter(lundi.plusDays(6))).map(d -> dto(p, d)).toList();
        return new Semaine(lundi, s, c, dvs);
    }

    @GetMapping(value = "/plans/{id}/calendrier.ics", produces = "text/calendar")
    @Transactional(readOnly = true)
    public ResponseEntity<String> ics(@PathVariable UUID id) {
        Principal p = Courant.principal();
        PlanDto d = detail(p, id);
        DateTimeFormatter f = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'");
        StringBuilder sb = new StringBuilder("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Club Informatique IST//RSI Home Teacher//FR\r\nCALSCALE:GREGORIAN\r\n");
        for (SeanceDto s : d.seances()) {
            if (s.date().isBefore(LocalDate.now(horloge)) || s.heureDebut() == null) continue;
            var debut = s.date().atTime(s.heureDebut()).atZone(horloge.getZone()).withZoneSameInstant(ZoneOffset.UTC);
            sb.append("BEGIN:VEVENT\r\nUID:").append(s.id()).append("@hometeacher\r\nDTSTAMP:").append(f.format(OffsetDateTime.now(ZoneOffset.UTC)))
                    .append("\r\nDTSTART:").append(f.format(debut)).append("\r\nDTEND:").append(f.format(debut.plusMinutes(s.dureeMin())))
                    .append("\r\nSUMMARY:").append(s.titre().replace(",", "\\,")).append("\r\nEND:VEVENT\r\n");
        }
        sb.append("END:VCALENDAR\r\n");
        return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=plan-revision.ics")
                .contentType(MediaType.parseMediaType("text/calendar; charset=utf-8")).body(sb.toString());
    }

    // ---------- assemblage ----------

    private PlanDto detail(Principal p, UUID id) {
        return resume(p, plan(p, id), true);
    }

    private PlanRevision plan(Principal p, UUID id) {
        return plans.findById(id).filter(x -> x.getUtilisateurId().equals(p.id())).orElseThrow(() -> MetierException.introuvable("Plan"));
    }

    private PlanDto resume(Principal p, PlanRevision plan, boolean avecSeances) {
        Devoir d = devoirs.findById(plan.getDevoirId()).orElseThrow();
        List<Seance> ss = seances.findByPlanIdOrderByDateAscOrdreAsc(plan.getId());
        LocalDate j = LocalDate.now(horloge);
        return new PlanDto(plan.getId(), dto(p, d), plan.getVersion(), plan.getGenereLe(),
                d.getModuleId() == null ? 0 : progression.preparation(p.id(), d.getModuleId()), plan.getPreparationPrevue(), plan.getAlerte(),
                ss.stream().filter(s -> "FAITE".equals(s.getStatut())).count(),
                ss.stream().filter(s -> !s.getDate().isBefore(j) && "PLANIFIEE".equals(s.getStatut())).count(),
                ss.stream().filter(s -> "MANQUEE".equals(s.getStatut())).count(),
                avecSeances ? seancesDto(p, ss) : List.of(), plan.getCoursJusquAu());
    }

    private DevoirDto dto(Principal p, Devoir d) {
        Matiere m = matieres.findById(d.getMatiereId()).orElseThrow();
        Optional<PlanRevision> plan = plans.findByUtilisateurIdAndDevoirId(p.id(), d.getId()).filter(x -> "ACTIF".equals(x.getStatut()));
        long jours = ChronoUnit.DAYS.between(LocalDate.now(horloge), d.getDebut().atZoneSameInstant(horloge.getZone()).toLocalDate());
        return new DevoirDto(d.getId(), new MatiereResume(m.getId(), m.getIntitule(), m.getCouleur()), d.getType().name(), d.getDebut(),
                d.getDureeMinutes(), d.getSalle(), d.getCoefficient(), d.getStatut().name(), jours, d.getModuleId(),
                d.getModuleId() == null ? 0 : progression.preparation(p.id(), d.getModuleId()), plan.map(PlanRevision::getId).orElse(null),
                d.getCommentaire());
    }

    private List<SeanceDto> seancesDto(Principal p, List<Seance> ss) {
        Map<UUID, PlanRevision> pl = plans.findAllById(ss.stream().map(Seance::getPlanId).distinct().toList()).stream()
                .collect(Collectors.toMap(PlanRevision::getId, Function.identity()));
        Map<UUID, Devoir> dv = devoirs.findAllById(pl.values().stream().map(PlanRevision::getDevoirId).distinct().toList()).stream()
                .collect(Collectors.toMap(Devoir::getId, Function.identity()));
        Map<UUID, Matiere> ma = matieres.findAllById(dv.values().stream().map(Devoir::getMatiereId).distinct().toList()).stream()
                .collect(Collectors.toMap(Matiere::getId, Function.identity()));
        Map<UUID, Niveau> nv = niveaux.findAllById(ss.stream().map(Seance::getNiveauId).filter(x -> x != null).distinct().toList()).stream()
                .collect(Collectors.toMap(Niveau::getId, Function.identity()));
        return ss.stream().map(s -> {
            Devoir d = dv.get(pl.get(s.getPlanId()).getDevoirId());
            Matiere m = ma.get(d.getMatiereId());
            Niveau n = s.getNiveauId() == null ? null : nv.get(s.getNiveauId());
            String titre = switch (s.getType()) {
                case "FICHE" -> "Fiche · niveau " + n.getOrdre() + " · " + n.getTitre();
                case "FLASHCARDS" -> "Cartes · niveau " + n.getOrdre() + " · " + n.getTitre();
                case "QUIZ" -> "Quiz · niveau " + n.getOrdre() + " · " + n.getTitre();
                case "REPRISE" -> "Reprise · niveau " + n.getOrdre() + " · " + n.getTitre();
                case "EXAMEN_BLANC" -> "Examen blanc";
                case "VEILLE" -> "Veille d'examen";
                default -> "Cartes à revoir";
            };
            String detail = switch (s.getType()) {
                case "FICHE" -> "Lire la fiche et ses encadrés";
                case "FLASHCARDS" -> "Retourner les cartes du niveau";
                case "QUIZ" -> "Objectif : " + (n == null ? 70 : n.getSeuilReussite()) + " % pour débloquer la suite";
                case "REPRISE" -> "Relire la fiche puis retenter le quiz";
                case "EXAMEN_BLANC" -> "Dans les conditions du devoir";
                case "VEILLE" -> "L'essentiel du module et ton carnet d'erreurs";
                default -> "Répétition espacée, toutes matières";
            };
            return new SeanceDto(s.getId(), s.getDate(), s.getHeureDebut(), s.getDureeMin(), s.getType(), s.getStatut(), s.getNiveauId(),
                    titre, detail, d.getModuleId(), new MatiereResume(m.getId(), m.getIntitule(), m.getCouleur()), d.getId());
        }).toList();
    }

    private String message(List<SeanceDto> duJour, long dues, DevoirDto principal) {
        List<SeanceDto> reste = duJour.stream().filter(s -> "PLANIFIEE".equals(s.statut()) || "EN_COURS".equals(s.statut())).toList();
        if (!reste.isEmpty()) {
            int min = reste.stream().mapToInt(SeanceDto::dureeMin).sum();
            SeanceDto s = reste.stream().filter(x -> x.niveauId() != null).findFirst().orElse(reste.get(0));
            return s.titre().replace(" · ", " : ").replaceFirst(" : niveau", ", niveau") + ". " + min + " min et c'est bouclé.";
        }
        if (!duJour.isEmpty()) return "Tout est fait pour aujourd'hui. Bien joué camarade.";
        if (principal != null && principal.planId() == null) return "Crée ton plan pour le devoir de " + principal.matiere().intitule() + ".";
        if (dues > 0) return dues + " cartes à revoir, quelques minutes suffisent.";
        return "Rien de prévu aujourd'hui. Profite, ou prends de l'avance.";
    }

    private OffsetDateTime debutDuJour() {
        return LocalDate.now(horloge).atStartOfDay(horloge.getZone()).toOffsetDateTime();
    }
}
