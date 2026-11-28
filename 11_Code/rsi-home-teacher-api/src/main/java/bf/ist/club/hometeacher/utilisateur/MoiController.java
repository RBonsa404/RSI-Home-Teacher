package bf.ist.club.hometeacher.utilisateur;

import bf.ist.club.hometeacher.commun.Evenements;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.securite.Courant;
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
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/moi")
@RequiredArgsConstructor
public class MoiController {

    private final Profils profils;
    private final UtilisateurDepot utilisateurs;
    private final PreferencesDepot preferences;
    private final DisponibiliteDepot disponibilites;
    private final ApplicationEventPublisher evenements;

    public record Modification(String prenom, String nom, Boolean masqueClassement) {
    }

    public record PreferencesDto(@Min(15) @Max(240) int minutesParJour, @NotNull LocalTime heureRappel,
                                 List<Integer> joursRepos, boolean notifications) {
    }

    public record CreneauDto(@Min(1) @Max(7) int jour, @NotNull LocalTime heureDebut, @NotNull LocalTime heureFin) {
    }

    @GetMapping
    public Profils.Profil moi() {
        return profils.de(Courant.principal().id());
    }

    @PatchMapping
    @Transactional
    public Profils.Profil modifier(@RequestBody Modification m) {
        Utilisateur u = utilisateurs.findById(Courant.principal().id()).orElseThrow();
        if (m.prenom() != null && !m.prenom().isBlank()) u.setPrenom(m.prenom().trim());
        if (m.nom() != null && !m.nom().isBlank()) u.setNom(m.nom().trim());
        if (m.masqueClassement() != null) u.setMasqueClassement(m.masqueClassement());
        return profils.de(u.getId());
    }

    @GetMapping("/preferences")
    @Transactional
    public PreferencesDto lirePreferences() {
        Preferences p = preferences(Courant.principal().id());
        return new PreferencesDto(p.getMinutesParJour(), p.getHeureRappel(), p.reposListe(), p.isNotifications());
    }

    @PutMapping("/preferences")
    @Transactional
    public PreferencesDto ecrirePreferences(@Valid @RequestBody PreferencesDto dto) {
        Preferences p = preferences(Courant.principal().id());
        p.setMinutesParJour(dto.minutesParJour());
        p.setHeureRappel(dto.heureRappel());
        p.definirRepos(dto.joursRepos() == null ? List.of() : dto.joursRepos());
        p.setNotifications(dto.notifications());
        evenements.publishEvent(new Evenements.RecalculEtudiant(p.getUtilisateurId()));
        return new PreferencesDto(p.getMinutesParJour(), p.getHeureRappel(), p.reposListe(), p.isNotifications());
    }

    @GetMapping("/disponibilites")
    public List<CreneauDto> lireDisponibilites() {
        return disponibilites.findByUtilisateurIdOrderByJourAscHeureDebutAsc(Courant.principal().id()).stream()
                .map(d -> new CreneauDto(d.getJour(), d.getHeureDebut(), d.getHeureFin())).toList();
    }

    @PutMapping("/disponibilites")
    @Transactional
    public List<CreneauDto> ecrireDisponibilites(@Valid @RequestBody List<CreneauDto> creneaux) {
        var id = Courant.principal().id();
        for (CreneauDto c : creneaux) {
            if (!c.heureFin().isAfter(c.heureDebut())) {
                throw MetierException.invalide("Chaque créneau doit finir après son début.");
            }
        }
        disponibilites.supprimerTout(id);
        disponibilites.flush();
        creneaux.forEach(c -> disponibilites.save(new Disponibilite(id, c.jour(), c.heureDebut(), c.heureFin())));
        evenements.publishEvent(new Evenements.RecalculEtudiant(id));
        return lireDisponibilites();
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void supprimer() {
        utilisateurs.deleteById(Courant.principal().id());
    }

    private Preferences preferences(java.util.UUID id) {
        return preferences.findById(id).orElseGet(() -> preferences.save(new Preferences(id)));
    }
}
