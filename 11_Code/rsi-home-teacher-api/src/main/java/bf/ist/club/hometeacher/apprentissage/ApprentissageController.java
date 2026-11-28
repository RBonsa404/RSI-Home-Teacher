package bf.ist.club.hometeacher.apprentissage;

import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.contenu.FlashcardDepot;
import bf.ist.club.hometeacher.contenu.Module;
import bf.ist.club.hometeacher.contenu.ModuleDepot;
import bf.ist.club.hometeacher.contenu.Niveau;
import bf.ist.club.hometeacher.contenu.NiveauDepot;
import bf.ist.club.hometeacher.contenu.Question;
import bf.ist.club.hometeacher.contenu.QuestionDepot;
import bf.ist.club.hometeacher.promotion.Matiere;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import bf.ist.club.hometeacher.securite.Courant;
import bf.ist.club.hometeacher.securite.Principal;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Modules, parcours, fiches, cartes, quiz et carnet d'erreurs côté étudiant. */
@RestController
@RequiredArgsConstructor
public class ApprentissageController {

    private final ModuleDepot modules;
    private final NiveauDepot niveaux;
    private final MatiereDepot matieres;
    private final FlashcardDepot flashcards;
    private final QuestionDepot questions;
    private final DevoirDepot devoirs;
    private final EntreeCarnetDepot carnet;
    private final Progression progression;
    private final Cartes cartes;
    private final Quiz quiz;
    private final Clock horloge;

    public record ModuleResume(UUID id, String titre, String description, String matiere, String couleur, int nbNiveaux,
                               long niveauxSolides, long nbCartes, long nbQuestions, OffsetDateTime prochainDevoir, int preparation) {
    }

    public record NiveauEtat(UUID id, int ordre, String titre, String objectifs, int dureeEstimeeMin, int maitrise,
                             boolean ficheLue, int meilleurScore, boolean verrouille, long nbCartes, long nbQuestions) {
    }

    public record PointFaible(UUID questionId, String enonce, int nbErreurs) {
    }

    public record Parcours(ModuleResume module, List<NiveauEtat> niveaux, List<PointFaible> pointsFaibles) {
    }

    public record NiveauDetail(UUID id, UUID moduleId, String module, String couleur, int ordre, String titre, String objectifs,
                               String fiche, String referencesPages, int dureeEstimeeMin, int seuilReussite, int maitrise,
                               boolean ficheLue, int meilleurScore, List<Cartes.Carte> cartes, long nbQuestions,
                               UUID niveauSuivantId, int nbNiveaux) {
    }

    public record RevisionDemande(@NotNull Cartes.Resultat resultat) {
    }

    public record EntreeCarnetDto(UUID questionId, String enonce, String module, String niveau, String couleur, int nbErreurs, Instant derniereErreur) {
    }

    public record Carnet(List<EntreeCarnetDto> aRevoir, long resolues) {
    }

    @GetMapping("/modules")
    @Transactional(readOnly = true)
    public List<ModuleResume> modules() {
        Principal p = Courant.principal();
        if (p.promotionId() == null) return List.of();
        return modules.publiesDeLaPromo(p.promotionId()).stream().map(m -> resume(p, m)).toList();
    }

    @GetMapping("/modules/{id}")
    @Transactional(readOnly = true)
    public Parcours parcours(@PathVariable UUID id) {
        Principal p = Courant.principal();
        Module m = progression.moduleAccessible(p, id);
        List<Niveau> ns = niveaux.findByModuleIdOrderByOrdre(id);
        var pr = progression.pour(p.id(), ns.stream().map(Niveau::getId).toList());
        List<NiveauEtat> etats = ns.stream().map(n -> {
            var x = pr.get(n.getId());
            return new NiveauEtat(n.getId(), n.getOrdre(), n.getTitre(), n.getObjectifs(), n.getDureeEstimeeMin(),
                    x == null ? 0 : x.getMaitrise(), x != null && x.isFicheLue(), x == null ? 0 : x.getMeilleurScore(),
                    !progression.deverrouille(n, ns, pr), flashcards.findByNiveauIdOrderByOrdre(n.getId()).size(),
                    questions.findByNiveauId(n.getId()).size());
        }).toList();
        Map<UUID, Question> qs = questions.findByModuleId(id).stream().collect(Collectors.toMap(Question::getId, Function.identity()));
        List<PointFaible> faibles = carnet.findByUtilisateurIdAndQuestionIdIn(p.id(), qs.keySet()).stream()
                .filter(e -> !e.isResolue()).sorted(Comparator.comparingInt(EntreeCarnet::getNbErreurs).reversed()).limit(3)
                .map(e -> new PointFaible(e.getQuestionId(), qs.get(e.getQuestionId()).getEnonce(), e.getNbErreurs())).toList();
        return new Parcours(resume(p, m), etats, faibles);
    }

    @GetMapping("/niveaux/{id}")
    @Transactional(readOnly = true)
    public NiveauDetail niveau(@PathVariable UUID id) {
        Principal p = Courant.principal();
        Niveau n = progression.niveauAccessible(p, id, true);
        Module m = modules.findById(n.getModuleId()).orElseThrow();
        Matiere ma = matieres.findById(m.getMatiereId()).orElseThrow();
        var pr = progression.pour(p.id(), List.of(n.getId())).get(n.getId());
        List<Niveau> tous = niveaux.findByModuleIdOrderByOrdre(n.getModuleId());
        UUID suivant = tous.stream().filter(x -> x.getOrdre() == n.getOrdre() + 1).map(Niveau::getId).findFirst().orElse(null);
        return new NiveauDetail(n.getId(), m.getId(), m.getTitre(), ma.getCouleur(), n.getOrdre(), n.getTitre(), n.getObjectifs(),
                n.getFicheMd(), n.getReferencesPages(), n.getDureeEstimeeMin(), n.getSeuilReussite(),
                pr == null ? 0 : pr.getMaitrise(), pr != null && pr.isFicheLue(), pr == null ? 0 : pr.getMeilleurScore(),
                cartes.duNiveau(p.id(), n.getId()), questions.findByNiveauId(n.getId()).size(), suivant, tous.size());
    }

    @PostMapping("/niveaux/{id}/fiche-lue")
    public Map<String, Integer> ficheLue(@PathVariable UUID id) {
        Principal p = Courant.principal();
        Niveau n = progression.niveauAccessible(p, id, true);
        return Map.of("xpGagne", progression.ficheLue(p.id(), n));
    }

    @PostMapping("/niveaux/{id}/cartes-terminees")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cartesTerminees(@PathVariable UUID id) {
        Principal p = Courant.principal();
        Niveau n = progression.niveauAccessible(p, id, true);
        cartes.serieTerminee(p.id(), n.getId(), n.getModuleId());
    }

    @GetMapping("/cartes/a-revoir")
    public List<Cartes.Carte> aRevoir(@RequestParam(defaultValue = "20") int limite) {
        return cartes.dues(Courant.principal().id(), Math.min(limite, 50));
    }

    @PostMapping("/cartes/{id}/revision")
    public Cartes.Revision reviser(@PathVariable UUID id, @RequestBody RevisionDemande d) {
        return cartes.reviser(Courant.principal().id(), id, d.resultat());
    }

    @PostMapping("/cartes/session-terminee")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void sessionCartes() {
        cartes.serieTerminee(Courant.principal().id(), null, null);
    }

    @PostMapping("/niveaux/{id}/tentatives")
    @ResponseStatus(HttpStatus.CREATED)
    public Quiz.Lancement quizNiveau(@PathVariable UUID id) {
        return quiz.commencerNiveau(Courant.principal(), id);
    }

    @PostMapping("/modules/{id}/examens-blancs")
    @ResponseStatus(HttpStatus.CREATED)
    public Quiz.Lancement examen(@PathVariable UUID id) {
        return quiz.commencerExamen(Courant.principal(), id);
    }

    @PostMapping("/carnet-erreurs/quiz")
    @ResponseStatus(HttpStatus.CREATED)
    public Quiz.Lancement rejouer() {
        return quiz.commencerCarnet(Courant.principal());
    }

    @PostMapping("/tentatives/{id}/terminer")
    public Quiz.Resultat terminer(@PathVariable UUID id, @RequestBody List<Quiz.Reponse> reponses) {
        return quiz.terminer(Courant.principal(), id, reponses);
    }

    @GetMapping("/carnet-erreurs")
    @Transactional(readOnly = true)
    public Carnet carnet() {
        UUID u = Courant.principal().id();
        List<EntreeCarnet> es = carnet.findByUtilisateurIdAndResolueOrderByNbErreursDescDerniereErreurDesc(u, false);
        Map<UUID, Question> qs = questions.findAllById(es.stream().map(EntreeCarnet::getQuestionId).toList()).stream()
                .collect(Collectors.toMap(Question::getId, Function.identity()));
        Map<UUID, Niveau> ns = niveaux.findAllById(qs.values().stream().map(Question::getNiveauId).filter(Objects::nonNull).distinct().toList())
                .stream().collect(Collectors.toMap(Niveau::getId, Function.identity()));
        Map<UUID, Module> ms = modules.findAllById(qs.values().stream().map(Question::getModuleId).distinct().toList())
                .stream().collect(Collectors.toMap(Module::getId, Function.identity()));
        Map<UUID, Matiere> mats = matieres.findAllById(ms.values().stream().map(Module::getMatiereId).distinct().toList())
                .stream().collect(Collectors.toMap(Matiere::getId, Function.identity()));
        List<EntreeCarnetDto> l = es.stream().filter(e -> qs.containsKey(e.getQuestionId())).map(e -> {
            Question q = qs.get(e.getQuestionId());
            Module m = ms.get(q.getModuleId());
            Niveau n = q.getNiveauId() == null ? null : ns.get(q.getNiveauId());
            Matiere ma = m == null ? null : mats.get(m.getMatiereId());
            return new EntreeCarnetDto(q.getId(), q.getEnonce(), m == null ? "" : m.getTitre(),
                    n == null ? "Examen blanc" : "Niveau " + n.getOrdre() + " · " + n.getTitre(),
                    ma == null ? "#1D4ED8" : ma.getCouleur(), e.getNbErreurs(), e.getDerniereErreur());
        }).toList();
        return new Carnet(l, carnet.countByUtilisateurIdAndResolue(u, true));
    }

    private ModuleResume resume(Principal p, Module m) {
        Matiere ma = matieres.findById(m.getMatiereId()).orElseThrow();
        List<Niveau> ns = niveaux.findByModuleIdOrderByOrdre(m.getId());
        List<UUID> ids = ns.stream().map(Niveau::getId).toList();
        var pr = progression.pour(p.id(), ids);
        long solides = pr.values().stream().filter(x -> x.getMaitrise() >= 3).count();
        OffsetDateTime prochain = devoirs.findAll().stream()
                .filter(d -> Objects.equals(d.getModuleId(), m.getId()) && d.actif() && d.getDebut().isAfter(OffsetDateTime.now(horloge)))
                .map(Devoir::getDebut).min(Comparator.naturalOrder()).orElse(null);
        return new ModuleResume(m.getId(), m.getTitre(), m.getDescription(), ma.getIntitule(), ma.getCouleur(), ns.size(), solides,
                ids.isEmpty() ? 0 : flashcards.countByNiveauIdIn(ids), questions.countByModuleId(m.getId()), prochain,
                progression.preparation(p.id(), m.getId()));
    }
}
