package bf.ist.club.hometeacher.apprentissage;

import bf.ist.club.hometeacher.commun.Evenements;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.contenu.Flashcard;
import bf.ist.club.hometeacher.contenu.FlashcardDepot;
import bf.ist.club.hometeacher.contenu.Module;
import bf.ist.club.hometeacher.contenu.ModuleDepot;
import bf.ist.club.hometeacher.contenu.Niveau;
import bf.ist.club.hometeacher.contenu.NiveauDepot;
import bf.ist.club.hometeacher.gamification.Gamification;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import bf.ist.club.hometeacher.securite.Principal;
import bf.ist.club.hometeacher.utilisateur.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Maîtrise des niveaux (RG-10, RG-15), déverrouillage et préparation d'un module (RG-29). */
@Service
@RequiredArgsConstructor
public class Progression {

    private final ProgressionNiveauDepot depot;
    private final NiveauDepot niveaux;
    private final ModuleDepot modules;
    private final MatiereDepot matieres;
    private final FlashcardDepot cartes;
    private final EtatCarteDepot etats;
    private final Gamification gamification;
    private final ApplicationEventPublisher evenements;

    public Map<UUID, ProgressionNiveau> pour(UUID utilisateur, Collection<UUID> niveauIds) {
        if (niveauIds.isEmpty()) return Map.of();
        return depot.findByUtilisateurIdAndNiveauIdIn(utilisateur, niveauIds).stream()
                .collect(Collectors.toMap(ProgressionNiveau::getNiveauId, Function.identity()));
    }

    public ProgressionNiveau obtenir(UUID utilisateur, UUID niveau) {
        return depot.findById(cle(utilisateur, niveau)).orElseGet(() -> depot.save(new ProgressionNiveau(utilisateur, niveau)));
    }

    /** Le niveau 1 est ouvert ; les suivants s'ouvrent quand le précédent est solide (maîtrise 3). */
    public boolean deverrouille(Niveau n, List<Niveau> duModule, Map<UUID, ProgressionNiveau> progres) {
        if (n.getOrdre() <= 1) return true;
        return duModule.stream().filter(x -> x.getOrdre() == n.getOrdre() - 1).findFirst()
                .map(prec -> progres.containsKey(prec.getId()) && progres.get(prec.getId()).getMaitrise() >= 3)
                .orElse(true);
    }

    /** Un étudiant accède aux modules publiés de sa promo ; un contributeur voit tout (aperçu). */
    public Module moduleAccessible(Principal p, UUID moduleId) {
        Module m = modules.findById(moduleId).orElseThrow(() -> MetierException.introuvable("Module"));
        if (p.a(Role.CONTRIBUTEUR)) return m;
        boolean promo = matieres.findById(m.getMatiereId()).map(x -> x.getPromotionId().equals(p.promotionId())).orElse(false);
        if (!promo || m.getStatut() != Module.Statut.PUBLIE) throw MetierException.introuvable("Module");
        return m;
    }

    public Niveau niveauAccessible(Principal p, UUID niveauId, boolean exigerDeverrouille) {
        Niveau n = niveaux.findById(niveauId).orElseThrow(() -> MetierException.introuvable("Niveau"));
        moduleAccessible(p, n.getModuleId());
        if (exigerDeverrouille && !p.a(Role.CONTRIBUTEUR)) {
            List<Niveau> tous = niveaux.findByModuleIdOrderByOrdre(n.getModuleId());
            if (!deverrouille(n, tous, pour(p.id(), tous.stream().map(Niveau::getId).toList()))) {
                throw new MetierException(HttpStatus.LOCKED, "Niveau verrouillé",
                        "Réussis le quiz du niveau précédent à 70 % pour ouvrir celui-ci.");
            }
        }
        return n;
    }

    @Transactional
    public int ficheLue(UUID utilisateur, Niveau n) {
        ProgressionNiveau p = obtenir(utilisateur, n.getId());
        int xp = 0;
        if (!p.isFicheLue()) {
            p.setFicheLue(true);
            xp = gamification.ajouter(utilisateur, "FICHE", Gamification.XP_FICHE);
            gamification.attribuer(utilisateur, "PREMIER_PAS");
        }
        p.setMaitrise(Math.max(p.getMaitrise(), 1));
        evenements.publishEvent(new Evenements.ActiviteTerminee(utilisateur, n.getId(), n.getModuleId(), "FICHE", true));
        return xp;
    }

    /** Met à jour la maîtrise après un quiz de niveau ; renvoie la nouvelle maîtrise. */
    @Transactional
    public int apresQuiz(UUID utilisateur, Niveau n, int score) {
        ProgressionNiveau p = obtenir(utilisateur, n.getId());
        p.setTentatives(p.getTentatives() + 1);
        p.setMeilleurScore(Math.max(p.getMeilleurScore(), score));
        if (score >= n.getSeuilReussite()) {
            p.setMaitrise(Math.max(p.getMaitrise(), 3));
            if (p.getTermineLe() == null) p.setTermineLe(Instant.now());
        } else {
            p.setMaitrise(Math.max(p.getMaitrise(), 2));
        }
        verifierMaitriseComplete(utilisateur, n, p);
        return p.getMaitrise();
    }

    /** Maîtrise 4 : quiz à 90 % au moins et toutes les cartes du niveau en boîte 3 ou plus. */
    @Transactional
    public void verifierMaitriseComplete(UUID utilisateur, Niveau n, ProgressionNiveau p) {
        if (p.getMeilleurScore() < 90 || p.getMaitrise() < 3) return;
        List<UUID> ids = cartes.findByNiveauIdOrderByOrdre(n.getId()).stream().map(Flashcard::getId).toList();
        long solides = etats.findByUtilisateurIdAndFlashcardIdIn(utilisateur, ids).stream().filter(e -> e.getBoite() >= 3).count();
        if (solides >= ids.size()) {
            p.setMaitrise(4);
            List<Niveau> tous = niveaux.findByModuleIdOrderByOrdre(n.getModuleId());
            Map<UUID, ProgressionNiveau> pr = pour(utilisateur, tous.stream().map(Niveau::getId).toList());
            if (tous.stream().allMatch(x -> pr.containsKey(x.getId()) && pr.get(x.getId()).getMaitrise() == 4)) {
                gamification.attribuer(utilisateur, "MODULE_MAITRISE");
            }
        }
    }

    /** Préparation estimée d'un module, de 0 à 100 (RG-29, adoucie par la part des cartes solides). */
    public int preparation(UUID utilisateur, UUID moduleId) {
        List<Niveau> ns = niveaux.findByModuleIdOrderByOrdre(moduleId);
        if (ns.isEmpty()) return 0;
        Map<UUID, ProgressionNiveau> pr = pour(utilisateur, ns.stream().map(Niveau::getId).toList());
        double total = 0, acquis = 0;
        for (Niveau n : ns) {
            total += n.getDureeEstimeeMin();
            ProgressionNiveau p = pr.get(n.getId());
            acquis += n.getDureeEstimeeMin() * (p == null ? 0 : p.getMaitrise()) / 4.0;
        }
        List<UUID> ids = cartes.findByNiveauIdIn(ns.stream().map(Niveau::getId).toList()).stream().map(Flashcard::getId).toList();
        double ratio = ids.isEmpty() ? 1 : etats.findByUtilisateurIdAndFlashcardIdIn(utilisateur, ids).stream()
                .filter(e -> e.getBoite() >= 3).count() / (double) ids.size();
        return (int) Math.round(100 * (acquis / total) * (0.7 + 0.3 * ratio));
    }

    private static ProgressionNiveau.Cle cle(UUID u, UUID n) {
        return new ProgressionNiveau.Cle(u, n);
    }
}
