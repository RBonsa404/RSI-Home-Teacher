package bf.ist.club.hometeacher.calendrier;

import bf.ist.club.hometeacher.commun.Evenements;
import bf.ist.club.hometeacher.commun.Journal;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.notification.NotificationService;
import bf.ist.club.hometeacher.promotion.Matiere;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import bf.ist.club.hometeacher.securite.Courant;
import bf.ist.club.hometeacher.securite.Principal;
import bf.ist.club.hometeacher.utilisateur.Role;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/** Saisie du calendrier de la promo par les délégués (UC-12). La lecture enrichie est dans PlanController. */
@RestController
@RequiredArgsConstructor
public class CalendrierController {

    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("EEEE d MMMM 'à' H'h'mm", Locale.FRENCH);

    private final DevoirDepot devoirs;
    private final MatiereDepot matieres;
    private final CreneauCoursDepot creneaux;
    private final NotificationService notifications;
    private final ApplicationEventPublisher evenements;
    private final Journal journal;

    public record DevoirSaisie(@NotNull UUID matiereId, Devoir.Type type, @NotNull OffsetDateTime debut,
                               @Min(15) @Max(480) Integer dureeMinutes, String salle, @Min(1) @Max(10) Integer coefficient,
                               String commentaire, Boolean prevenirLaPromo) {
    }

    public record CreneauSaisie(UUID matiereId, @Min(1) @Max(7) int jour, @NotNull LocalTime heureDebut,
                                @NotNull LocalTime heureFin, String type, String salle) {
    }

    public record CreneauDto(UUID id, UUID matiereId, String matiere, String couleur, int jour, LocalTime heureDebut,
                             LocalTime heureFin, String type, String salle) {
    }

    @PostMapping("/devoirs")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public UUID programmer(@Valid @RequestBody DevoirSaisie s) {
        Principal p = delegue();
        Matiere m = matiereDeLaPromo(s.matiereId(), p);
        Devoir d = new Devoir();
        d.setMatiereId(m.getId());
        d.setSaisiPar(p.id());
        appliquer(d, s);
        devoirs.save(d);
        journal.noter(p.id(), "DEVOIR_PROGRAMME", "devoir", d.getId(), m.getIntitule());
        if (!Boolean.FALSE.equals(s.prevenirLaPromo())) {
            notifications.creerPourPromo(p.promotionId(), p.id(), "DEVOIR_PROGRAMME", "Nouveau devoir : " + m.getIntitule(),
                    "Programmé " + FORMAT.format(d.getDebut()) + ". Crée ton plan de révision dès maintenant.", "/devoirs");
        }
        evenements.publishEvent(new Evenements.RecalculPromo(p.promotionId()));
        return d.getId();
    }

    @PutMapping("/devoirs/{id}")
    @Transactional
    public void modifier(@PathVariable UUID id, @Valid @RequestBody DevoirSaisie s) {
        Principal p = delegue();
        Devoir d = devoirs.findById(id).orElseThrow(() -> MetierException.introuvable("Devoir"));
        Matiere m = matiereDeLaPromo(d.getMatiereId(), p);
        OffsetDateTime avant = d.getDebut();
        appliquer(d, s);
        boolean deplace = !avant.isEqual(d.getDebut());
        if (deplace) d.setStatut(Devoir.Statut.DEPLACE);
        d.setModifieLe(Instant.now());
        journal.noter(p.id(), "DEVOIR_MODIFIE", "devoir", d.getId(), m.getIntitule());
        if (deplace && !Boolean.FALSE.equals(s.prevenirLaPromo())) {
            notifications.creerPourPromo(p.promotionId(), p.id(), "PLAN_RECALCULE", "Changement de date : " + m.getIntitule(),
                    "Le devoir passe au " + FORMAT.format(d.getDebut()) + ". Ton plan a été recalculé.", "/devoirs");
        }
        evenements.publishEvent(new Evenements.RecalculPromo(p.promotionId()));
    }

    @DeleteMapping("/devoirs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void annuler(@PathVariable UUID id) {
        Principal p = delegue();
        Devoir d = devoirs.findById(id).orElseThrow(() -> MetierException.introuvable("Devoir"));
        Matiere m = matiereDeLaPromo(d.getMatiereId(), p);
        d.setStatut(Devoir.Statut.ANNULE);
        journal.noter(p.id(), "DEVOIR_ANNULE", "devoir", d.getId(), m.getIntitule());
        notifications.creerPourPromo(p.promotionId(), p.id(), "PLAN_RECALCULE", "Devoir annulé : " + m.getIntitule(),
                "Le devoir prévu " + FORMAT.format(d.getDebut()) + " est annulé.", "/devoirs");
        evenements.publishEvent(new Evenements.RecalculPromo(p.promotionId()));
    }

    @GetMapping("/emploi-du-temps")
    public List<CreneauDto> emploiDuTemps() {
        UUID promo = Courant.principal().promotionId();
        if (promo == null) return List.of();
        var mats = matieres.findByPromotionIdOrderByIntitule(promo);
        return creneaux.findByPromotionIdOrderByJourAscHeureDebutAsc(promo).stream().map(c -> {
            var m = mats.stream().filter(x -> x.getId().equals(c.getMatiereId())).findFirst();
            return new CreneauDto(c.getId(), c.getMatiereId(), m.map(Matiere::getIntitule).orElse("Cours"),
                    m.map(Matiere::getCouleur).orElse("#94A3B8"), c.getJour(), c.getHeureDebut(), c.getHeureFin(), c.getType(), c.getSalle());
        }).toList();
    }

    @PostMapping("/emploi-du-temps/creneaux")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public UUID ajouterCreneau(@Valid @RequestBody CreneauSaisie s) {
        Principal p = delegue();
        if (!s.heureFin().isAfter(s.heureDebut())) throw MetierException.invalide("Le créneau doit finir après son début.");
        if (s.matiereId() != null) matiereDeLaPromo(s.matiereId(), p);
        CreneauCours c = new CreneauCours();
        c.setPromotionId(p.promotionId());
        c.setMatiereId(s.matiereId());
        c.setJour(s.jour());
        c.setHeureDebut(s.heureDebut());
        c.setHeureFin(s.heureFin());
        c.setType(s.type() == null ? "COURS" : s.type());
        c.setSalle(s.salle());
        creneaux.save(c);
        evenements.publishEvent(new Evenements.RecalculPromo(p.promotionId()));
        return c.getId();
    }

    @DeleteMapping("/emploi-du-temps/creneaux/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void supprimerCreneau(@PathVariable UUID id) {
        Principal p = delegue();
        CreneauCours c = creneaux.findById(id).filter(x -> x.getPromotionId().equals(p.promotionId()))
                .orElseThrow(() -> MetierException.introuvable("Créneau"));
        creneaux.delete(c);
        evenements.publishEvent(new Evenements.RecalculPromo(p.promotionId()));
    }

    private void appliquer(Devoir d, DevoirSaisie s) {
        if (s.type() != null) d.setType(s.type());
        d.setDebut(s.debut());
        if (s.dureeMinutes() != null) d.setDureeMinutes(s.dureeMinutes());
        d.setSalle(s.salle());
        if (s.coefficient() != null) d.setCoefficient(s.coefficient());
        d.setCommentaire(s.commentaire());
    }

    private Principal delegue() {
        Principal p = Courant.principal();
        if (!p.a(Role.DELEGUE) && !p.a(Role.ADMIN)) throw MetierException.interdit("Réservé aux délégués de la promo.");
        if (p.promotionId() == null) throw MetierException.invalide("Ton compte n'est rattaché à aucune promo.");
        return p;
    }

    private Matiere matiereDeLaPromo(UUID id, Principal p) {
        return matieres.findById(id).filter(m -> m.getPromotionId().equals(p.promotionId()))
                .orElseThrow(() -> MetierException.introuvable("Matière"));
    }
}
