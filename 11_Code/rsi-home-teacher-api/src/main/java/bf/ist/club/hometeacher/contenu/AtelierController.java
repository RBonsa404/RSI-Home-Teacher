package bf.ist.club.hometeacher.contenu;

import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.promotion.Matiere;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import bf.ist.club.hometeacher.securite.Courant;
import bf.ist.club.hometeacher.utilisateur.Role;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/atelier")
@RequiredArgsConstructor
public class AtelierController {

    private final ContenuService contenu;
    private final ModuleDepot modules;
    private final MatiereDepot matieres;
    private final FlashcardDepot cartes;
    private final QuestionDepot questions;
    private final RelectureDepot relectures;

    public record ModuleAtelier(UUID id, String titre, String matiere, String couleur, String statut, int version,
                                int niveaux, long cartes, long questions, Instant creeLe, boolean auteur) {
    }

    public record Decision(boolean approuve, String commentaire) {
    }

    public record RelectureDto(String decision, String commentaire, Instant creeLe) {
    }

    @GetMapping("/modules")
    @Transactional(readOnly = true)
    public List<ModuleAtelier> liste() {
        Map<UUID, Matiere> mats = matieres.findAll().stream().collect(Collectors.toMap(Matiere::getId, Function.identity()));
        UUID moi = Courant.principal().id();
        return modules.findAllByOrderByCreeLeDesc().stream().map(m -> {
            var ns = contenu.niveaux(m.getId()).stream().map(Niveau::getId).toList();
            Matiere ma = mats.get(m.getMatiereId());
            return new ModuleAtelier(m.getId(), m.getTitre(), ma == null ? "" : ma.getIntitule(), ma == null ? "#1D4ED8" : ma.getCouleur(),
                    m.getStatut().name(), m.getVersion(), ns.size(), ns.isEmpty() ? 0 : cartes.countByNiveauIdIn(ns),
                    questions.countByModuleId(m.getId()), m.getCreeLe(), m.getAuteurId().equals(moi));
        }).toList();
    }

    @GetMapping("/modules/{id}/relectures")
    public List<RelectureDto> relectures(@PathVariable UUID id) {
        return relectures.findByModuleIdOrderByCreeLeDesc(id).stream()
                .map(r -> new RelectureDto(r.getDecision(), r.getCommentaire(), r.getCreeLe())).toList();
    }

    @PostMapping("/modules/import")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, UUID> importer(@Valid @RequestBody ModuleImport m) {
        var p = Courant.principal();
        return Map.of("id", contenu.importer(m, p.id(), p.promotionId()).getId());
    }

    @PostMapping("/modules/{id}/soumettre")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void soumettre(@PathVariable UUID id) {
        contenu.soumettre(id, Courant.principal().id());
    }

    @PostMapping("/modules/{id}/relectures")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void relire(@PathVariable UUID id, @RequestBody Decision d) {
        contenu.relire(id, Courant.principal().id(), d.approuve(), d.commentaire());
    }

    @PostMapping("/modules/{id}/publier")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void publier(@PathVariable UUID id) {
        var p = Courant.principal();
        if (!p.a(Role.ADMIN)) throw MetierException.interdit("La publication est réservée à l'administrateur.");
        contenu.publier(id, p.id(), false);
    }

    @PostMapping("/modules/{id}/archiver")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void archiver(@PathVariable UUID id) {
        var p = Courant.principal();
        if (!p.a(Role.ADMIN)) throw MetierException.interdit("L'archivage est réservé à l'administrateur.");
        contenu.archiver(id, p.id());
    }
}
