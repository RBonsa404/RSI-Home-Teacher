package bf.ist.club.hometeacher.administration;

import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.commun.Journal;
import bf.ist.club.hometeacher.commun.JournalAudit;
import bf.ist.club.hometeacher.commun.JournalAuditDepot;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.contenu.Module;
import bf.ist.club.hometeacher.contenu.ModuleDepot;
import bf.ist.club.hometeacher.moderation.SignalementDepot;
import bf.ist.club.hometeacher.planification.SeanceDepot;
import bf.ist.club.hometeacher.promotion.Promotion;
import bf.ist.club.hometeacher.promotion.PromotionDepot;
import bf.ist.club.hometeacher.securite.Courant;
import bf.ist.club.hometeacher.utilisateur.Role;
import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UtilisateurDepot utilisateurs;
    private final PromotionDepot promotions;
    private final ModuleDepot modules;
    private final DevoirDepot devoirs;
    private final SeanceDepot seances;
    private final SignalementDepot signalements;
    private final JournalAuditDepot journalDepot;
    private final Journal journal;
    private final Clock horloge;

    public record Statistiques(long inscrits, long actifsSemaine, long seancesFaites, long seancesManquees, int tauxSeancesFaites,
                               long modulesPublies, long modulesEnRelecture, long devoirsAVenir, long signalementsOuverts,
                               List<Long> seancesParJour) {
    }

    public record CompteDto(UUID id, String prenom, String nom, String email, String statut, List<Role> roles, String promotion,
                            int xpTotal, LocalDate derniereActivite) {
    }

    public record Roles(List<Role> roles) {
    }

    public record Statut(@NotBlank String statut) {
    }

    public record PromotionDto(UUID id, String code, String libelle, String filiere, String anneeAcademique, String codeInvitation,
                               boolean ouverte) {
    }

    public record EntreeJournal(Instant creeLe, String acteur, String action, String entite, String details) {
    }

    @GetMapping("/statistiques")
    @Transactional(readOnly = true)
    public Statistiques statistiques() {
        LocalDate j = LocalDate.now(horloge);
        long actifs = utilisateurs.findAll().stream().filter(u -> u.getDerniereActivite() != null && !u.getDerniereActivite().isBefore(j.minusDays(6))).count();
        long faites = seances.countByStatut("FAITE"), manquees = seances.countByStatut("MANQUEE");
        Map<LocalDate, Long> parJour = new HashMap<>();
        for (Object[] r : seances.faitesParJour(j.minusDays(27))) parJour.put((LocalDate) r[0], ((Number) r[1]).longValue());
        List<Long> serie = new ArrayList<>();
        for (int i = 27; i >= 0; i--) serie.add(parJour.getOrDefault(j.minusDays(i), 0L));
        return new Statistiques(utilisateurs.countByStatut(Utilisateur.Statut.ACTIF), actifs, faites, manquees,
                faites + manquees == 0 ? 0 : (int) Math.round(100.0 * faites / (faites + manquees)),
                modules.countByStatut(Module.Statut.PUBLIE), modules.countByStatut(Module.Statut.EN_RELECTURE),
                devoirs.countByStatutIn(List.of(Devoir.Statut.PROGRAMME, Devoir.Statut.DEPLACE)), signalements.countByStatut("OUVERT"), serie);
    }

    @GetMapping("/utilisateurs")
    @Transactional(readOnly = true)
    public List<CompteDto> comptes(@RequestParam(defaultValue = "") String q) {
        Map<UUID, String> promos = new HashMap<>();
        promotions.findAll().forEach(p -> promos.put(p.getId(), p.getLibelle()));
        return utilisateurs.rechercher(q.trim()).stream().limit(200).map(u -> new CompteDto(u.getId(), u.getPrenom(), u.getNom(), u.getEmail(),
                u.getStatut().name(), u.getRoles().stream().sorted().toList(), promos.get(u.getPromotionId()), u.getXpTotal(), u.getDerniereActivite())).toList();
    }

    @PutMapping("/utilisateurs/{id}/roles")
    @Transactional
    public void roles(@PathVariable UUID id, @RequestBody Roles r) {
        Utilisateur u = utilisateurs.findById(id).orElseThrow(() -> MetierException.introuvable("Compte"));
        Set<Role> nouveaux = r.roles() == null || r.roles().isEmpty() ? EnumSet.of(Role.ETUDIANT) : EnumSet.copyOf(r.roles());
        nouveaux.add(Role.ETUDIANT);
        if (nouveaux.contains(Role.DELEGUE) && !u.getRoles().contains(Role.DELEGUE) && u.getPromotionId() != null
                && utilisateurs.compterParRole(u.getPromotionId(), Role.DELEGUE) >= 2) {
            throw MetierException.conflit("Limite atteinte", "Cette promo a déjà deux délégués.");
        }
        if (u.getId().equals(Courant.principal().id()) && !nouveaux.contains(Role.ADMIN)) {
            throw MetierException.conflit("Action refusée", "Tu ne peux pas retirer ton propre rôle d'administrateur.");
        }
        u.getRoles().clear();
        u.getRoles().addAll(nouveaux);
        u.setVersionSession(u.getVersionSession() + 1);
        journal.noter(Courant.principal().id(), "ROLES_MODIFIES", "utilisateur", u.getId(), nouveaux.toString());
    }

    @PutMapping("/utilisateurs/{id}/statut")
    @Transactional
    public void statut(@PathVariable UUID id, @Valid @RequestBody Statut s) {
        Utilisateur u = utilisateurs.findById(id).orElseThrow(() -> MetierException.introuvable("Compte"));
        u.setStatut(Utilisateur.Statut.valueOf(s.statut()));
        u.setVersionSession(u.getVersionSession() + 1);
        journal.noter(Courant.principal().id(), "STATUT_MODIFIE", "utilisateur", u.getId(), s.statut());
    }

    @GetMapping("/promotions")
    public List<PromotionDto> promotions() {
        return promotions.findAll().stream().map(p -> new PromotionDto(p.getId(), p.getCode(), p.getLibelle(), p.getFiliere(),
                p.getAnneeAcademique(), p.getCodeInvitation(), p.isOuverte())).toList();
    }

    @PostMapping("/promotions")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public PromotionDto creerPromotion(@RequestBody PromotionDto d) {
        Promotion p = new Promotion();
        p.setCode(d.code().toUpperCase());
        p.setLibelle(d.libelle());
        p.setFiliere(d.filiere() == null ? "RSI" : d.filiere());
        p.setAnneeAcademique(d.anneeAcademique());
        p.setCodeInvitation(d.codeInvitation() == null ? d.code().toUpperCase() : d.codeInvitation().toUpperCase());
        promotions.save(p);
        journal.noter(Courant.principal().id(), "PROMOTION_CREEE", "promotion", p.getId(), p.getCode());
        return new PromotionDto(p.getId(), p.getCode(), p.getLibelle(), p.getFiliere(), p.getAnneeAcademique(), p.getCodeInvitation(), p.isOuverte());
    }

    @GetMapping("/journal")
    @Transactional(readOnly = true)
    public List<EntreeJournal> journal() {
        Map<UUID, String> noms = new HashMap<>();
        List<JournalAudit> es = journalDepot.findTop100ByOrderByCreeLeDesc();
        utilisateurs.findAllById(es.stream().map(JournalAudit::getActeurId).filter(x -> x != null).distinct().toList())
                .forEach(u -> noms.put(u.getId(), u.getPrenom() + " " + u.getNom()));
        return es.stream().map(e -> new EntreeJournal(e.getCreeLe(), noms.getOrDefault(e.getActeurId(), "Système"), e.getAction(),
                e.getEntite(), e.getDetails())).toList();
    }
}
