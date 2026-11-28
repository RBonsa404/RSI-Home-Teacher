package bf.ist.club.hometeacher.contenu;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;
import java.util.UUID;

/** Format d'échange d'un module (dossier de conception technique, section 9). */
public record ModuleImport(UUID matiereId, String matiereCode, @NotBlank String titre, String description,
                           @NotEmpty @Valid List<NiveauImport> niveaux) {

    public record NiveauImport(@NotBlank String titre, String objectifs, Integer dureeEstimeeMin, Integer seuilReussite,
                               String fiche, String referencesPages, List<CarteImport> cartes, List<QuestionImport> questions) {
    }

    public record CarteImport(@NotBlank String recto, @NotBlank String verso, String indice) {
    }

    public record QuestionImport(@NotBlank String type, @NotBlank String enonce, String extraitCode, String langage,
                                 List<ChoixImport> choix, List<String> reponsesAdmises, String explication, Integer difficulte,
                                 Boolean examenSeulement) {
    }

    public record ChoixImport(@NotBlank String libelle, boolean correct) {
    }
}
