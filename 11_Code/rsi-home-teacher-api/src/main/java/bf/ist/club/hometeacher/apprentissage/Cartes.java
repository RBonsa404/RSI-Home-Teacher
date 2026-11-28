package bf.ist.club.hometeacher.apprentissage;

import bf.ist.club.hometeacher.commun.Evenements;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.contenu.Flashcard;
import bf.ist.club.hometeacher.contenu.FlashcardDepot;
import bf.ist.club.hometeacher.contenu.Niveau;
import bf.ist.club.hometeacher.contenu.NiveauDepot;
import bf.ist.club.hometeacher.gamification.Gamification;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Répétition espacée de Leitner à 5 boîtes : 1, 2, 4, 8, 16 jours (RG-11, RG-12). */
@Service
@RequiredArgsConstructor
public class Cartes {

    static final int[] INTERVALLES = {0, 1, 2, 4, 8, 16};

    private final FlashcardDepot cartes;
    private final EtatCarteDepot etats;
    private final NiveauDepot niveaux;
    private final Gamification gamification;
    private final Progression progression;
    private final ApplicationEventPublisher evenements;
    private final Clock horloge;

    public enum Resultat { SU, HESITE, RATE }

    public record Carte(UUID id, UUID niveauId, String recto, String verso, String indice, int boite) {
    }

    public record Revision(int boite, LocalDate prochaineRevision, int xpGagne) {
    }

    public List<Carte> duNiveau(UUID utilisateur, UUID niveauId) {
        List<Flashcard> fs = cartes.findByNiveauIdOrderByOrdre(niveauId);
        Map<UUID, EtatCarte> es = etats.findByUtilisateurIdAndFlashcardIdIn(utilisateur, fs.stream().map(Flashcard::getId).toList())
                .stream().collect(Collectors.toMap(EtatCarte::getFlashcardId, Function.identity()));
        return fs.stream().map(f -> new Carte(f.getId(), f.getNiveauId(), f.getRecto(), f.getVerso(), f.getIndice(),
                es.containsKey(f.getId()) ? es.get(f.getId()).getBoite() : 0)).toList();
    }

    public List<Carte> dues(UUID utilisateur, int limite) {
        List<EtatCarte> es = etats.findByUtilisateurIdAndProchaineRevisionLessThanEqualOrderByProchaineRevision(utilisateur, LocalDate.now(horloge));
        Map<UUID, Flashcard> fs = cartes.findAllById(es.stream().map(EtatCarte::getFlashcardId).limit(limite).toList())
                .stream().collect(Collectors.toMap(Flashcard::getId, Function.identity()));
        return es.stream().filter(e -> fs.containsKey(e.getFlashcardId())).limit(limite).map(e -> {
            Flashcard f = fs.get(e.getFlashcardId());
            return new Carte(f.getId(), f.getNiveauId(), f.getRecto(), f.getVerso(), f.getIndice(), e.getBoite());
        }).toList();
    }

    public long nombreDues(UUID utilisateur) {
        return etats.countByUtilisateurIdAndProchaineRevisionLessThanEqual(utilisateur, LocalDate.now(horloge));
    }

    @Transactional
    public Revision reviser(UUID utilisateur, UUID carteId, Resultat r) {
        Flashcard f = cartes.findById(carteId).orElseThrow(() -> MetierException.introuvable("Carte"));
        LocalDate j = LocalDate.now(horloge);
        EtatCarte e = etats.findByUtilisateurIdAndFlashcardIdIn(utilisateur, List.of(carteId)).stream().findFirst()
                .orElseGet(() -> new EtatCarte(utilisateur, carteId, j));
        appliquer(e, r, j);
        e.setDerniereRevision(Instant.now());
        etats.save(e);
        int xp = gamification.ajouter(utilisateur, "CARTE", Gamification.XP_CARTE);
        Niveau n = niveaux.findById(f.getNiveauId()).orElseThrow();
        progression.verifierMaitriseComplete(utilisateur, n, progression.obtenir(utilisateur, n.getId()));
        return new Revision(e.getBoite(), e.getProchaineRevision(), xp);
    }

    /** Règle de Leitner, isolée pour les tests. */
    static void appliquer(EtatCarte e, Resultat r, LocalDate j) {
        switch (r) {
            case SU -> {
                e.setBoite(Math.min(5, e.getBoite() + 1));
                e.setProchaineRevision(j.plusDays(INTERVALLES[e.getBoite()]));
            }
            case HESITE -> e.setProchaineRevision(j.plusDays(1));
            case RATE -> {
                e.setBoite(1);
                e.setEchecs(e.getEchecs() + 1);
                e.setProchaineRevision(j.plusDays(1));
            }
        }
    }

    public void serieTerminee(UUID utilisateur, UUID niveauId, UUID moduleId) {
        evenements.publishEvent(new Evenements.ActiviteTerminee(utilisateur, niveauId, moduleId,
                niveauId == null ? "REVISION_CARTES" : "FLASHCARDS", true));
    }
}
