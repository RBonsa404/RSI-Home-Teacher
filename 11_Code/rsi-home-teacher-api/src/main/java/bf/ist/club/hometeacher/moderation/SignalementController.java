package bf.ist.club.hometeacher.moderation;

import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.contenu.FlashcardDepot;
import bf.ist.club.hometeacher.contenu.NiveauDepot;
import bf.ist.club.hometeacher.contenu.QuestionDepot;
import bf.ist.club.hometeacher.gamification.Gamification;
import bf.ist.club.hometeacher.notification.NotificationService;
import bf.ist.club.hometeacher.securite.Courant;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class SignalementController {

    private final SignalementDepot depot;
    private final UtilisateurDepot utilisateurs;
    private final QuestionDepot questions;
    private final FlashcardDepot cartes;
    private final NiveauDepot niveaux;
    private final Gamification gamification;
    private final NotificationService notifications;

    public record Nouveau(@NotNull @Pattern(regexp = "FICHE|FLASHCARD|QUESTION") String cibleType, @NotNull UUID cibleId,
                          @NotBlank @Size(max = 500) String motif) {
    }

    public record Dto(UUID id, String cibleType, UUID cibleId, String cible, String motif, String auteur, Instant creeLe) {
    }

    public record Traitement(boolean valide) {
    }

    @PostMapping("/signalements")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public void signaler(@Valid @RequestBody Nouveau n) {
        Signalement s = new Signalement();
        s.setAuteurId(Courant.principal().id());
        s.setCibleType(n.cibleType());
        s.setCibleId(n.cibleId());
        s.setMotif(n.motif().trim());
        depot.save(s);
    }

    @GetMapping("/atelier/signalements")
    @Transactional(readOnly = true)
    public List<Dto> ouverts() {
        return depot.findByStatutOrderByCreeLeDesc("OUVERT").stream().map(s -> new Dto(s.getId(), s.getCibleType(), s.getCibleId(),
                cible(s), s.getMotif(), utilisateurs.findById(s.getAuteurId()).map(u -> u.nomAffiche()).orElse("Ancien compte"),
                s.getCreeLe())).toList();
    }

    @PostMapping("/atelier/signalements/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void traiter(@PathVariable UUID id, @RequestBody Traitement t) {
        Signalement s = depot.findById(id).orElseThrow(() -> MetierException.introuvable("Signalement"));
        s.setStatut(t.valide() ? "TRAITE" : "REJETE");
        s.setTraitePar(Courant.principal().id());
        if (t.valide()) {
            gamification.ajouter(s.getAuteurId(), "SIGNALEMENT", Gamification.XP_SIGNALEMENT);
            gamification.attribuer(s.getAuteurId(), "CHASSEUR_ERREUR");
            notifications.creer(s.getAuteurId(), "SIGNALEMENT", "Merci camarade",
                    "Ton signalement a été corrigé par l'équipe de contenu. +30 XP.", null);
        }
    }

    private String cible(Signalement s) {
        return switch (s.getCibleType()) {
            case "QUESTION" -> questions.findById(s.getCibleId()).map(q -> q.getEnonce()).orElse("Question supprimée");
            case "FLASHCARD" -> cartes.findById(s.getCibleId()).map(c -> c.getRecto()).orElse("Carte supprimée");
            default -> niveaux.findById(s.getCibleId()).map(n -> "Fiche · " + n.getTitre()).orElse("Fiche supprimée");
        };
    }
}
