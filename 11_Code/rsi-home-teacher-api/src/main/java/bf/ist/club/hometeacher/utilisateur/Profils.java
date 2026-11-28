package bf.ist.club.hometeacher.utilisateur;

import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.promotion.PromotionDepot;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/** Construit la vue « profil » envoyée au front. */
@Service
@RequiredArgsConstructor
public class Profils {

    private final UtilisateurDepot utilisateurs;
    private final PromotionDepot promotions;

    public record PromotionResume(UUID id, String libelle, String anneeAcademique) {
    }

    public record Profil(UUID id, String prenom, String nom, String email, String initiales, List<Role> roles,
                         PromotionResume promotion, int xpTotal, int serieJours, String rang, boolean membreClub,
                         boolean masqueClassement) {
    }

    @Transactional(readOnly = true)
    public Profil de(UUID id) {
        Utilisateur u = utilisateurs.findById(id).orElseThrow(() -> MetierException.introuvable("Compte"));
        var p = u.getPromotionId() == null ? null : promotions.findById(u.getPromotionId())
                .map(x -> new PromotionResume(x.getId(), x.getLibelle(), x.getAnneeAcademique())).orElse(null);
        return new Profil(u.getId(), u.getPrenom(), u.getNom(), u.getEmail(), u.initiales(),
                u.getRoles().stream().sorted().toList(), p, u.getXpTotal(), u.getSerieJours(), rang(u.getXpTotal()),
                u.isMembreClub(), u.isMasqueClassement());
    }

    public static String rang(int xp) {
        if (xp >= 8000) return "Référence";
        if (xp >= 3000) return "Expert";
        if (xp >= 1000) return "Chevronné";
        if (xp >= 300) return "Apprenti";
        return "Novice";
    }
}
