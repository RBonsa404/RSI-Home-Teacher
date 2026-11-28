package bf.ist.club.hometeacher.promotion;

import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.securite.Courant;
import bf.ist.club.hometeacher.securite.Principal;
import bf.ist.club.hometeacher.utilisateur.Role;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionDepot promotions;
    private final MatiereDepot matieres;

    public record Verification(String libelle, String anneeAcademique) {
    }

    public record MatiereDto(UUID id, String code, String intitule, String couleur, String enseignant) {
        static MatiereDto de(Matiere m) {
            return new MatiereDto(m.getId(), m.getCode(), m.getIntitule(), m.getCouleur(), m.getEnseignant());
        }
    }

    public record NouvelleMatiere(@NotBlank String code, @NotBlank String intitule,
                                  @Pattern(regexp = "#[0-9A-Fa-f]{6}") String couleur, String enseignant) {
    }

    /** Vérification en direct du code d'invitation sur l'écran d'inscription. */
    @GetMapping("/promotions/verifier/{code}")
    public Verification verifier(@PathVariable String code) {
        return promotions.parCodeInvitation(code.trim()).filter(Promotion::isOuverte)
                .map(p -> new Verification(p.getLibelle(), p.getAnneeAcademique()))
                .orElseThrow(() -> MetierException.introuvable("Code d'invitation"));
    }

    @GetMapping("/matieres")
    public List<MatiereDto> mesMatieres() {
        UUID promo = Courant.principal().promotionId();
        return promo == null ? List.of() : matieres.findByPromotionIdOrderByIntitule(promo).stream().map(MatiereDto::de).toList();
    }

    @PostMapping("/matieres")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public MatiereDto ajouter(@Valid @RequestBody NouvelleMatiere n) {
        Principal p = Courant.principal();
        if (!p.a(Role.DELEGUE) && !p.a(Role.ADMIN)) throw MetierException.interdit("Réservé aux délégués.");
        if (matieres.findByPromotionIdAndCode(p.promotionId(), n.code().toUpperCase()).isPresent()) {
            throw MetierException.conflit("Matière existante", "Une matière porte déjà ce code.");
        }
        Matiere m = new Matiere();
        m.setPromotionId(p.promotionId());
        m.setCode(n.code().toUpperCase());
        m.setIntitule(n.intitule());
        if (n.couleur() != null) m.setCouleur(n.couleur().toUpperCase());
        m.setEnseignant(n.enseignant());
        return MatiereDto.de(matieres.save(m));
    }
}
