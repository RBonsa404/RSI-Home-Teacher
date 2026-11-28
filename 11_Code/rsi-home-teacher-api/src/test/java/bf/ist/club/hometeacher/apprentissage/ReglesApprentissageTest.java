package bf.ist.club.hometeacher.apprentissage;

import bf.ist.club.hometeacher.contenu.ChoixReponse;
import bf.ist.club.hometeacher.contenu.Question;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class ReglesApprentissageTest {

    static final LocalDate J = LocalDate.of(2026, 11, 27);

    @Test
    void leitnerFaitMonterLaCarteEtEspaceLesRevisions() {
        EtatCarte e = new EtatCarte(UUID.randomUUID(), UUID.randomUUID(), J);
        Cartes.appliquer(e, Cartes.Resultat.SU, J);
        assertThat(e.getBoite()).isEqualTo(2);
        assertThat(e.getProchaineRevision()).isEqualTo(J.plusDays(2));
        Cartes.appliquer(e, Cartes.Resultat.SU, J);
        Cartes.appliquer(e, Cartes.Resultat.SU, J);
        Cartes.appliquer(e, Cartes.Resultat.SU, J);
        Cartes.appliquer(e, Cartes.Resultat.SU, J);
        assertThat(e.getBoite()).isEqualTo(5);
        assertThat(e.getProchaineRevision()).isEqualTo(J.plusDays(16));
    }

    @Test
    void leitnerRenvoieEnBoiteUnApresUnEchec() {
        EtatCarte e = new EtatCarte(UUID.randomUUID(), UUID.randomUUID(), J);
        e.setBoite(4);
        Cartes.appliquer(e, Cartes.Resultat.RATE, J);
        assertThat(e.getBoite()).isEqualTo(1);
        assertThat(e.getEchecs()).isEqualTo(1);
        assertThat(e.getProchaineRevision()).isEqualTo(J.plusDays(1));
        e.setBoite(3);
        Cartes.appliquer(e, Cartes.Resultat.HESITE, J);
        assertThat(e.getBoite()).isEqualTo(3);
    }

    @Test
    void qcmJusteSeulementSiTousLesBonsChoixEtAucunMauvais() {
        Question q = new Question();
        q.setType(Question.Type.QCM);
        ChoixReponse a = choix(true), b = choix(true), c = choix(false);
        List<ChoixReponse> cs = List.of(a, b, c);
        assertThat(Quiz.estCorrecte(q, cs, new Quiz.Reponse(q.getId(), List.of(a.getId(), b.getId()), null, null))).isTrue();
        assertThat(Quiz.estCorrecte(q, cs, new Quiz.Reponse(q.getId(), List.of(a.getId()), null, null))).isFalse();
        assertThat(Quiz.estCorrecte(q, cs, new Quiz.Reponse(q.getId(), List.of(a.getId(), b.getId(), c.getId()), null, null))).isFalse();
    }

    @Test
    void calculAccepteVirguleEspacesUniteEtTolerance() {
        Question q = new Question();
        q.setType(Question.Type.CALCUL);
        q.setReponsesAdmises(String.join("\n", "315000", "tolerance=0.5", "unite=FCFA"));
        assertThat(Quiz.estCorrecte(q, List.of(), new Quiz.Reponse(q.getId(), null, "315 000 FCFA", null))).isTrue();
        assertThat(Quiz.estCorrecte(q, List.of(), new Quiz.Reponse(q.getId(), null, "315 500", null))).isFalse();
        Question d = new Question();
        d.setType(Question.Type.CALCUL);
        d.setReponsesAdmises(String.join("\n", "2.67", "tolerance=0.01", "unite=jours"));
        assertThat(Quiz.estCorrecte(d, List.of(), new Quiz.Reponse(d.getId(), null, "2,67", null))).isTrue();
        assertThat(Quiz.estCorrecte(d, List.of(), new Quiz.Reponse(d.getId(), null, "2,666 j", null))).isTrue();
        assertThat(Quiz.estCorrecte(d, List.of(), new Quiz.Reponse(d.getId(), null, "3", null))).isFalse();
        assertThat(Quiz.estCorrecte(d, List.of(), new Quiz.Reponse(d.getId(), null, "je ne sais pas", null))).isFalse();
    }

    @Test
    void texteATrousToleranceCasseAccentsEtEspaces() {
        Question q = new Question();
        q.setType(Question.Type.TEXTE_A_TROUS);
        q.setReponsesAdmises("extends\nhéritage");
        assertThat(Quiz.estCorrecte(q, List.of(), new Quiz.Reponse(q.getId(), null, "  Extends ", null))).isTrue();
        assertThat(Quiz.estCorrecte(q, List.of(), new Quiz.Reponse(q.getId(), null, "HERITAGE", null))).isTrue();
        assertThat(Quiz.estCorrecte(q, List.of(), new Quiz.Reponse(q.getId(), null, "implements", null))).isFalse();
    }

    @Test
    void codeACompleterIgnoreLesEspaces() {
        Question q = new Question();
        q.setType(Question.Type.CODE_A_COMPLETER);
        q.setReponsesAdmises("super(nom);");
        assertThat(Quiz.estCorrecte(q, List.of(), new Quiz.Reponse(q.getId(), null, "super( nom ) ;", null))).isTrue();
    }

    private static ChoixReponse choix(boolean correct) {
        ChoixReponse c = new ChoixReponse();
        c.setCorrect(correct);
        return c;
    }
}
