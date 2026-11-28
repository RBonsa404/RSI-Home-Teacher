package bf.ist.club.hometeacher.contenu;

import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.commun.Evenements;
import bf.ist.club.hometeacher.commun.Journal;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.notification.NotificationService;
import bf.ist.club.hometeacher.promotion.Matiere;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Import, relecture et publication des modules (UC-15). */
@Service
@RequiredArgsConstructor
public class ContenuService {

    private final ModuleDepot modules;
    private final NiveauDepot niveaux;
    private final FlashcardDepot cartes;
    private final QuestionDepot questions;
    private final ChoixReponseDepot choix;
    private final RelectureDepot relectures;
    private final MatiereDepot matieres;
    private final DevoirDepot devoirs;
    private final NotificationService notifications;
    private final ApplicationEventPublisher evenements;
    private final Journal journal;

    @Transactional
    public Module importer(ModuleImport m, UUID auteur, UUID promotionParDefaut) {
        Matiere matiere = m.matiereId() != null ? matieres.findById(m.matiereId()).orElse(null)
                : (m.matiereCode() != null && promotionParDefaut != null
                ? matieres.findByPromotionIdAndCode(promotionParDefaut, m.matiereCode().toUpperCase()).orElse(null) : null);
        if (matiere == null) throw MetierException.invalide("Matière inconnue : indique matiereId ou un matiereCode de ta promo.");
        Module mo = new Module();
        mo.setMatiereId(matiere.getId());
        mo.setAuteurId(auteur);
        mo.setTitre(m.titre());
        mo.setDescription(m.description());
        modules.save(mo);
        int ordre = 0;
        for (ModuleImport.NiveauImport ni : m.niveaux()) {
            Niveau n = new Niveau();
            n.setModuleId(mo.getId());
            n.setOrdre(++ordre);
            n.setTitre(ni.titre());
            n.setObjectifs(ni.objectifs());
            if (ni.dureeEstimeeMin() != null) n.setDureeEstimeeMin(ni.dureeEstimeeMin());
            if (ni.seuilReussite() != null) n.setSeuilReussite(ni.seuilReussite());
            n.setFicheMd(ni.fiche() == null ? "" : ni.fiche());
            n.setReferencesPages(ni.referencesPages());
            niveaux.save(n);
            int oc = 0;
            if (ni.cartes() != null) for (ModuleImport.CarteImport c : ni.cartes()) {
                Flashcard f = new Flashcard();
                f.setNiveauId(n.getId());
                f.setOrdre(++oc);
                f.setRecto(c.recto());
                f.setVerso(c.verso());
                f.setIndice(c.indice());
                cartes.save(f);
            }
            if (ni.questions() != null) for (ModuleImport.QuestionImport qi : ni.questions()) {
                Question q = new Question();
                q.setModuleId(mo.getId());
                q.setNiveauId(Boolean.TRUE.equals(qi.examenSeulement()) ? null : n.getId());
                try {
                    q.setType(Question.Type.valueOf(qi.type()));
                } catch (IllegalArgumentException e) {
                    throw MetierException.invalide("Type de question inconnu : " + qi.type());
                }
                q.setEnonce(qi.enonce());
                q.setExtraitCode(qi.extraitCode());
                q.setLangage(qi.langage());
                q.setExplication(qi.explication());
                if (qi.difficulte() != null) q.setDifficulte(qi.difficulte());
                if (qi.reponsesAdmises() != null) q.setReponsesAdmises(String.join("\n", qi.reponsesAdmises()));
                if (q.aChoix() && (qi.choix() == null || qi.choix().stream().noneMatch(ModuleImport.ChoixImport::correct))) {
                    throw MetierException.invalide("La question « " + qi.enonce() + " » doit avoir au moins un bon choix.");
                }
                if (!q.aChoix() && q.getType() != Question.Type.REDACTION && q.admises().isEmpty()) {
                    throw MetierException.invalide("La question « " + qi.enonce() + " » doit lister ses réponses admises.");
                }
                questions.save(q);
                int ordreChoix = 0;
                if (qi.choix() != null) for (ModuleImport.ChoixImport ci : qi.choix()) {
                    ChoixReponse c = new ChoixReponse();
                    c.setQuestionId(q.getId());
                    c.setLibelle(ci.libelle());
                    c.setCorrect(ci.correct());
                    c.setOrdre(++ordreChoix);
                    choix.save(c);
                }
            }
        }
        journal.noter(auteur, "MODULE_IMPORTE", "module", mo.getId(), mo.getTitre());
        return mo;
    }

    @Transactional
    public void soumettre(UUID moduleId, UUID acteur) {
        Module m = module(moduleId);
        if (m.getStatut() != Module.Statut.BROUILLON) throw MetierException.conflit("Statut", "Seul un brouillon peut être envoyé en relecture.");
        m.setStatut(Module.Statut.EN_RELECTURE);
        journal.noter(acteur, "MODULE_SOUMIS", "module", m.getId(), m.getTitre());
    }

    @Transactional
    public void relire(UUID moduleId, UUID relecteur, boolean approuve, String commentaire) {
        Module m = module(moduleId);
        if (m.getStatut() != Module.Statut.EN_RELECTURE) throw MetierException.conflit("Statut", "Ce module n'est pas en relecture.");
        if (m.getAuteurId().equals(relecteur) && approuve) {
            throw MetierException.conflit("Relecture", "Un autre contributeur que l'auteur doit approuver le module.");
        }
        Relecture r = new Relecture();
        r.setModuleId(moduleId);
        r.setRelecteurId(relecteur);
        r.setDecision(approuve ? "APPROUVE" : "A_CORRIGER");
        r.setCommentaire(commentaire);
        relectures.save(r);
        if (!approuve) m.setStatut(Module.Statut.BROUILLON);
        notifications.creer(m.getAuteurId(), "RELECTURE", approuve ? "Module approuvé" : "Corrections demandées",
                m.getTitre() + (commentaire == null || commentaire.isBlank() ? "" : " : " + commentaire), "/atelier");
    }

    /** Publication : exige une relecture approuvée par un autre contributeur (RG-44), sauf si forcer est vrai (données de démonstration). */
    @Transactional
    public void publier(UUID moduleId, UUID acteur, boolean forcer) {
        Module m = module(moduleId);
        if (!forcer) {
            if (m.getStatut() != Module.Statut.EN_RELECTURE) throw MetierException.conflit("Statut", "Le module doit être en relecture.");
            boolean approuve = relectures.findByModuleIdOrderByCreeLeDesc(moduleId).stream()
                    .anyMatch(r -> "APPROUVE".equals(r.getDecision()) && !r.getRelecteurId().equals(m.getAuteurId()));
            if (!approuve) throw MetierException.conflit("Relecture incomplète", "Aucun contributeur autre que l'auteur n'a approuvé ce module.");
        }
        m.setStatut(Module.Statut.PUBLIE);
        m.setPublieLe(Instant.now());
        Matiere mat = matieres.findById(m.getMatiereId()).orElseThrow();
        for (Devoir d : devoirs.findByMatiereIdAndModuleIdIsNull(mat.getId())) {
            d.setModuleId(m.getId());
        }
        journal.noter(acteur, "MODULE_PUBLIE", "module", m.getId(), m.getTitre());
        int nb = niveaux.findByModuleIdOrderByOrdre(moduleId).size();
        notifications.creerPourPromo(mat.getPromotionId(), null, "MODULE_PUBLIE", "Nouveau module : " + mat.getIntitule(),
                m.getTitre() + ", " + nb + " niveaux, relu par le Club.", "/modules");
        evenements.publishEvent(new Evenements.RecalculPromo(mat.getPromotionId()));
    }

    @Transactional
    public void archiver(UUID moduleId, UUID acteur) {
        Module m = module(moduleId);
        m.setStatut(Module.Statut.ARCHIVE);
        journal.noter(acteur, "MODULE_ARCHIVE", "module", m.getId(), m.getTitre());
    }

    public Module module(UUID id) {
        return modules.findById(id).orElseThrow(() -> MetierException.introuvable("Module"));
    }

    public List<Niveau> niveaux(UUID moduleId) {
        return niveaux.findByModuleIdOrderByOrdre(moduleId);
    }
}
