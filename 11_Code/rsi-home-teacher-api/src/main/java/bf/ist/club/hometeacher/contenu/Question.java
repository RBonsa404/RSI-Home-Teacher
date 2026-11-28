package bf.ist.club.hometeacher.contenu;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "question")
@Getter
@Setter
@NoArgsConstructor
public class Question {

    public enum Type { QCM, VRAI_FAUX, TEXTE_A_TROUS, REMISE_EN_ORDRE, LECTURE_CODE, CODE_A_COMPLETER, REDACTION, CALCUL }

    @Id
    private UUID id = Ids.nouveau();
    private UUID moduleId;
    private UUID niveauId;
    @Enumerated(EnumType.STRING)
    private Type type;
    private String enonce;
    private String extraitCode;
    private String langage;
    private String reponsesAdmises;
    private String explication;
    private int difficulte = 2;
    private int points = 1;

    public boolean aChoix() {
        return type == Type.QCM || type == Type.VRAI_FAUX || type == Type.LECTURE_CODE;
    }

    public List<String> admises() {
        if (reponsesAdmises == null || reponsesAdmises.isBlank()) return List.of();
        return Arrays.stream(reponsesAdmises.split("\n")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }
}
