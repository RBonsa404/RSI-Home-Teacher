package bf.ist.club.hometeacher.apprentissage;

import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.commun.Evenements;
import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.contenu.ChoixReponse;
import bf.ist.club.hometeacher.contenu.ChoixReponseDepot;
import bf.ist.club.hometeacher.contenu.Module;
import bf.ist.club.hometeacher.contenu.Niveau;
import bf.ist.club.hometeacher.contenu.NiveauDepot;
import bf.ist.club.hometeacher.contenu.Question;
import bf.ist.club.hometeacher.contenu.QuestionDepot;
import bf.ist.club.hometeacher.gamification.Gamification;
import bf.ist.club.hometeacher.securite.Principal;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/** Quiz de niveau, examen blanc et rejeu du carnet d'erreurs, corrigés côté serveur (RG-13 à RG-18). */
@Service
@RequiredArgsConstructor
public class Quiz {

    static final int TAILLE_QUIZ = 10, TAILLE_EXAMEN = 20;

    private final TentativeDepot tentatives;
    private final ReponseDonneeDepot reponses;
    private final EntreeCarnetDepot carnet;
    private final QuestionDepot questions;
    private final ChoixReponseDepot choix;
    private final NiveauDepot niveaux;
    private final DevoirDepot devoirs;
    private final Progression progression;
    private final Gamification gamification;
    private final ApplicationEventPublisher evenements;
    private final Clock horloge;

    public record ChoixDto(UUID id, String libelle) {
    }

    public record QuestionDto(UUID id, String type, String enonce, String extraitCode, String langage,
                              List<ChoixDto> choix, boolean plusieursReponses, List<String> motsCles) {
    }

    public record Lancement(UUID tentativeId, String type, String titre, Integer dureeMaxMin, Instant debut, List<QuestionDto> questions) {
    }

    public record Reponse(UUID questionId, List<UUID> choix, String texte, Boolean autoEvaluation) {
    }

    public record Correction(UUID questionId, String enonce, boolean correcte, String bonneReponse, String explication) {
    }

    public record Resultat(int score, boolean reussie, int seuil, Double noteSur20, int xpGagne, Integer maitrise,
                           boolean niveauSuivantDebloque, List<Correction> corrections, int erreurs) {
    }

    @Transactional
    public Lancement commencerNiveau(Principal p, UUID niveauId) {
        Niveau n = progression.niveauAccessible(p, niveauId, true);
        List<Question> pool = new ArrayList<>(questions.findByNiveauId(niveauId));
        if (pool.isEmpty()) throw MetierException.invalide("Ce niveau n'a pas encore de questions.");
        Set<UUID> ratees = carnet.findByUtilisateurIdAndQuestionIdIn(p.id(), pool.stream().map(Question::getId).toList())
                .stream().filter(e -> !e.isResolue()).map(EntreeCarnet::getQuestionId).collect(Collectors.toSet());
        List<Question> tirees = tirer(pool, ratees, TAILLE_QUIZ);
        return enregistrer(p.id(), n.getModuleId(), n.getId(), "QUIZ", tirees, null, "Quiz · " + n.getTitre());
    }

    @Transactional
    public Lancement commencerExamen(Principal p, UUID moduleId) {
        Module m = progression.moduleAccessible(p, moduleId);
        List<Question> pool = new ArrayList<>(questions.findByModuleId(moduleId));
        if (pool.isEmpty()) throw MetierException.invalide("Ce module n'a pas encore de questions.");
        int duree = devoirs.findAll().stream()
                .filter(d -> Objects.equals(d.getModuleId(), moduleId) && d.actif() && d.getDebut().isAfter(OffsetDateTime.now(horloge)))
                .map(Devoir::getDureeMinutes).findFirst().orElse(60);
        List<Question> tirees = tirer(pool, Set.of(), TAILLE_EXAMEN);
        return enregistrer(p.id(), moduleId, null, "EXAMEN_BLANC", tirees, Math.min(duree, 120), "Examen blanc · " + m.getTitre());
    }

    @Transactional
    public Lancement commencerCarnet(Principal p) {
        List<EntreeCarnet> es = carnet.findByUtilisateurIdAndResolueOrderByNbErreursDescDerniereErreurDesc(p.id(), false);
        if (es.isEmpty()) throw MetierException.invalide("Ton carnet d'erreurs est vide. Bien joué.");
        List<Question> qs = questions.findAllById(es.stream().limit(TAILLE_QUIZ).map(EntreeCarnet::getQuestionId).toList());
        return enregistrer(p.id(), qs.get(0).getModuleId(), null, "QUIZ", qs, null, "Rejouer mes erreurs");
    }

    private List<Question> tirer(List<Question> pool, Set<UUID> prioritaires, int taille) {
        List<Question> d = new ArrayList<>(pool.stream().filter(q -> prioritaires.contains(q.getId())).toList());
        List<Question> reste = new ArrayList<>(pool.stream().filter(q -> !prioritaires.contains(q.getId())).toList());
        Collections.shuffle(reste);
        d.addAll(reste);
        List<Question> t = new ArrayList<>(d.subList(0, Math.min(taille, d.size())));
        Collections.shuffle(t);
        return t;
    }

    private Lancement enregistrer(UUID u, UUID module, UUID niveau, String type, List<Question> qs, Integer duree, String titre) {
        Tentative t = new Tentative();
        t.setUtilisateurId(u);
        t.setModuleId(module);
        t.setNiveauId(niveau);
        t.setType(type);
        t.setDureeMaxMin(duree);
        t.setQuestions(qs.stream().map(q -> q.getId().toString()).collect(Collectors.joining(",")));
        tentatives.save(t);
        return new Lancement(t.getId(), type, titre, duree, t.getDebut(), versDto(qs));
    }

    private List<QuestionDto> versDto(List<Question> qs) {
        Map<UUID, List<ChoixReponse>> parQ = choix.findByQuestionIdInOrderByOrdre(qs.stream().map(Question::getId).toList())
                .stream().collect(Collectors.groupingBy(ChoixReponse::getQuestionId));
        return qs.stream().map(q -> {
            List<ChoixReponse> cs = new ArrayList<>(parQ.getOrDefault(q.getId(), List.of()));
            if (q.getType() == Question.Type.REMISE_EN_ORDRE) Collections.shuffle(cs);
            long bons = cs.stream().filter(ChoixReponse::isCorrect).count();
            return new QuestionDto(q.getId(), q.getType().name(), q.getEnonce(), q.getExtraitCode(), q.getLangage(),
                    cs.stream().map(c -> new ChoixDto(c.getId(), c.getLibelle())).toList(),
                    q.getType() == Question.Type.QCM && bons > 1,
                    q.getType() == Question.Type.REDACTION ? motsCles(q) : List.of());
        }).toList();
    }

    @Transactional
    public Resultat terminer(Principal p, UUID tentativeId, List<Reponse> donnees) {
        Tentative t = tentatives.findById(tentativeId).filter(x -> x.getUtilisateurId().equals(p.id()))
                .orElseThrow(() -> MetierException.introuvable("Tentative"));
        if (t.getFin() != null) throw MetierException.conflit("Déjà terminée", "Cette tentative est déjà corrigée.");
        List<UUID> ids = t.idsQuestions();
        Map<UUID, Question> qs = questions.findAllById(ids).stream().collect(Collectors.toMap(Question::getId, Function.identity()));
        Map<UUID, List<ChoixReponse>> cs = choix.findByQuestionIdInOrderByOrdre(ids).stream().collect(Collectors.groupingBy(ChoixReponse::getQuestionId));
        Map<UUID, Reponse> rs = donnees == null ? Map.of() : donnees.stream().filter(r -> r.questionId() != null)
                .collect(Collectors.toMap(Reponse::questionId, Function.identity(), (a, b) -> b));
        boolean horsDelai = t.getDureeMaxMin() != null
                && Instant.now().isAfter(t.getDebut().plus(Duration.ofMinutes(t.getDureeMaxMin() + 2L)));
        Map<UUID, EntreeCarnet> entrees = carnet.findByUtilisateurIdAndQuestionIdIn(p.id(), ids).stream()
                .collect(Collectors.toMap(EntreeCarnet::getQuestionId, Function.identity()));

        int total = 0, obtenus = 0, erreurs = 0;
        List<Correction> corrections = new ArrayList<>();
        for (UUID id : ids) {
            Question q = qs.get(id);
            if (q == null) continue;
            List<ChoixReponse> choixQ = cs.getOrDefault(id, List.of());
            Reponse r = rs.get(id);
            boolean ok = !horsDelai && r != null && estCorrecte(q, choixQ, r);
            total += q.getPoints();
            if (ok) obtenus += q.getPoints();
            else erreurs++;
            ReponseDonnee rd = new ReponseDonnee();
            rd.setTentativeId(t.getId());
            rd.setQuestionId(id);
            rd.setReponse(r == null ? "" : (r.choix() != null && !r.choix().isEmpty() ? r.choix().toString() : Objects.toString(r.texte(), Objects.toString(r.autoEvaluation(), ""))));
            rd.setCorrecte(ok);
            reponses.save(rd);
            EntreeCarnet e = entrees.get(id);
            if (!ok) {
                if (e == null) e = new EntreeCarnet(p.id(), id);
                e.setNbErreurs(e.getNbErreurs() + 1);
                e.setBonnesSuivies(0);
                e.setResolue(false);
                e.setDerniereErreur(Instant.now());
                carnet.save(e);
            } else if (e != null && !e.isResolue()) {
                e.setBonnesSuivies(e.getBonnesSuivies() + 1);
                if (e.getBonnesSuivies() >= 2) e.setResolue(true);
            }
            corrections.add(new Correction(id, q.getEnonce(), ok, bonneReponse(q, choixQ), q.getExplication()));
        }
        int score = total == 0 ? 0 : (int) Math.round(100.0 * obtenus / total);
        t.setFin(Instant.now());
        t.setScore(score);

        int xp = 0;
        Integer maitrise = null;
        boolean debloque = false;
        int seuil = 70;
        Double note = null;
        boolean reussie;
        if (t.getNiveauId() != null) {
            Niveau n = niveaux.findById(t.getNiveauId()).orElseThrow();
            seuil = n.getSeuilReussite();
            int avant = progression.obtenir(p.id(), n.getId()).getMaitrise();
            maitrise = progression.apresQuiz(p.id(), n, score);
            reussie = score >= seuil;
            debloque = reussie && avant < 3;
            if (reussie) {
                xp += gamification.ajouter(p.id(), "QUIZ", Gamification.XP_QUIZ + (score >= 90 ? Gamification.XP_QUIZ_BONUS : 0));
            } else {
                gamification.ajouter(p.id(), "QUIZ", 0);
            }
            if (score == 100) gamification.attribuer(p.id(), "SANS_FAUTE");
        } else if ("EXAMEN_BLANC".equals(t.getType())) {
            note = Math.round(score / 5.0 * 10) / 10.0;
            reussie = note >= 10;
            seuil = 50;
            xp += gamification.ajouter(p.id(), "EXAMEN", Gamification.XP_EXAMEN);
            if (note >= 15) gamification.attribuer(p.id(), "EXAMEN_BLANC_15");
        } else {
            reussie = score >= 70;
            xp += gamification.ajouter(p.id(), "CARNET", reussie ? 15 : 0);
        }
        t.setReussie(reussie);
        evenements.publishEvent(new Evenements.ActiviteTerminee(p.id(), t.getNiveauId(), t.getModuleId(),
                "EXAMEN_BLANC".equals(t.getType()) ? "EXAMEN_BLANC" : "QUIZ", reussie));
        return new Resultat(score, reussie, seuil, note, xp, maitrise, debloque, corrections, erreurs);
    }

    static boolean estCorrecte(Question q, List<ChoixReponse> choixQ, Reponse r) {
        switch (q.getType()) {
            case QCM, VRAI_FAUX, LECTURE_CODE -> {
                Set<UUID> bons = choixQ.stream().filter(ChoixReponse::isCorrect).map(ChoixReponse::getId).collect(Collectors.toSet());
                return r.choix() != null && new HashSet<>(r.choix()).equals(bons);
            }
            case REMISE_EN_ORDRE -> {
                List<UUID> attendu = choixQ.stream().map(ChoixReponse::getId).toList();
                return r.choix() != null && r.choix().equals(attendu);
            }
            case REDACTION -> {
                return Boolean.TRUE.equals(r.autoEvaluation());
            }
            case CALCUL -> {
                Double attendu = q.admises().isEmpty() ? null : nombre(q.admises().get(0));
                Double donne = nombre(r.texte());
                if (attendu == null || donne == null) return false;
                double tolerance = Math.max(parametre(q, "tolerance").map(Quiz::nombre).orElse(0.0), Math.abs(attendu) * 0.001);
                return Math.abs(donne - attendu) <= tolerance + 1e-9;
            }
            default -> {
                if (r.texte() == null) return false;
                boolean code = q.getType() == Question.Type.CODE_A_COMPLETER;
                String donne = normaliser(r.texte(), code);
                return q.admises().stream().map(a -> normaliser(a, code)).anyMatch(donne::equals);
            }
        }
    }

    private static final Pattern NOMBRE = Pattern.compile("-?\\d+(?:\\.\\d+)?");

    /** Lit le premier nombre d'une saisie : « 315 000 », « 2,67 j », « 73.6 h-p ». */
    static Double nombre(String s) {
        if (s == null) return null;
        Matcher m = NOMBRE.matcher(s.replaceAll("[\\s\\u00a0\\u202f]", "").replace(',', '.'));
        return m.find() ? Double.valueOf(m.group()) : null;
    }

    /** Paramètres d'une question de calcul, rangés après la valeur attendue : « tolerance=0.01 », « unite=FCFA ». */
    static java.util.Optional<String> parametre(Question q, String cle) {
        return q.admises().stream().skip(1).filter(a -> a.startsWith(cle + "=")).map(a -> a.substring(cle.length() + 1)).findFirst();
    }

    static String nombreFr(double x) {
        java.text.DecimalFormat f = new java.text.DecimalFormat("#,##0.##", java.text.DecimalFormatSymbols.getInstance(java.util.Locale.FRANCE));
        return f.format(x).replaceAll("[\\u00a0\\u202f]", " ");
    }

    static String normaliser(String s, boolean code) {
        String n = Normalizer.normalize(s.trim().toLowerCase(), Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        n = n.replace(',', '.').replace('’', '\'').replace("«", "").replace("»", "").replace("\"", "");
        if (code) return n.replaceAll("\\s+", "");
        return n.replaceAll("\\s+", " ").replaceAll("\\s*([;(){}=.])\\s*", "$1").replaceAll("[.!]$", "");
    }

    private static String bonneReponse(Question q, List<ChoixReponse> cs) {
        return switch (q.getType()) {
            case QCM, VRAI_FAUX, LECTURE_CODE -> cs.stream().filter(ChoixReponse::isCorrect).map(ChoixReponse::getLibelle).collect(Collectors.joining(" ; "));
            case REMISE_EN_ORDRE -> cs.stream().map(ChoixReponse::getLibelle).collect(Collectors.joining(" → "));
            case REDACTION -> "Mots-clés attendus : " + String.join(", ", q.admises());
            case CALCUL -> {
                Double v = q.admises().isEmpty() ? null : nombre(q.admises().get(0));
                yield v == null ? "" : (nombreFr(v) + " " + parametre(q, "unite").orElse("")).trim();
            }
            default -> q.admises().isEmpty() ? "" : q.admises().get(0);
        };
    }

    public static List<String> motsCles(Question q) {
        return new ArrayList<>(new LinkedHashSet<>(q.admises()));
    }
}
