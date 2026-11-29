package bf.ist.club.hometeacher.planification;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Deque;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Planificateur de révisions : classe pure, sans Spring ni base de données (spécifications, RG-20 à RG-29).
 * Il reçoit une photographie de la situation de l'étudiant et rend la liste des séances à venir.
 */
public final class Planificateur {

    public static final int HORIZON_JOURS = 45, BLOC_MIN = 10, SEANCE_MAX = 45, CARTES_MIN = 10, VEILLE_MIN = 45,
            REPRISE_MIN = 25, EXAMEN_MAX = 120;

    public record NiveauPlan(UUID niveauId, int ordre, String titre, int dureeMin, int maitrise, boolean ficheLue, int meilleurScore) {
    }

    public record DevoirPlan(UUID devoirId, String matiere, LocalDate date, int coefficient, int dureeDevoirMin, List<NiveauPlan> niveaux,
                             LocalDate coursJusquAu) {
        public DevoirPlan(UUID devoirId, String matiere, LocalDate date, int coefficient, int dureeDevoirMin, List<NiveauPlan> niveaux) {
            this(devoirId, matiere, date, coefficient, dureeDevoirMin, niveaux, null);
        }
    }

    public record Entree(LocalDate aujourdhui, List<DevoirPlan> devoirs, Map<LocalDate, Integer> capacite,
                         boolean cartesDues, int minutesParJour) {
    }

    public record SeancePlan(LocalDate date, UUID devoirId, UUID niveauId, String type, int minutes, String titre) {
    }

    public record Resultat(List<SeancePlan> seances, Map<UUID, String> alertes, Map<UUID, Integer> preparationPrevue) {
    }

    private static final class Bloc {
        final UUID niveauId;
        final String type;
        int minutes;
        final String titre;

        Bloc(UUID niveauId, String type, int minutes, String titre) {
            this.niveauId = niveauId;
            this.type = type;
            this.minutes = minutes;
            this.titre = titre;
        }
    }

    private static final class Travail {
        final DevoirPlan devoir;
        final Deque<Bloc> blocs = new ArrayDeque<>();
        int initial;

        Travail(DevoirPlan d) {
            this.devoir = d;
        }

        int restant() {
            return blocs.stream().mapToInt(b -> b.minutes).sum();
        }
    }

    public Resultat generer(Entree e) {
        List<SeancePlan> seances = new ArrayList<>();
        Map<LocalDate, Integer> reserve = new HashMap<>();
        Map<UUID, String> alertes = new LinkedHashMap<>();
        Map<UUID, Travail> travaux = new LinkedHashMap<>();

        List<DevoirPlan> devoirs = e.devoirs().stream()
                .filter(d -> !d.date().isBefore(e.aujourdhui()))
                .sorted(Comparator.comparing(DevoirPlan::date)).toList();

        // RG-27 : fin de parcours réservée (J-2 examen blanc, J-1 veille)
        for (DevoirPlan d : devoirs) {
            LocalDate j2 = d.date().minusDays(2), j1 = d.date().minusDays(1);
            if (finCours(d).isBefore(j2)) {   // derniers jours libérés par l'étudiant : temps gardé pour eux
                if (!j2.isBefore(e.aujourdhui())) reserve.merge(j2, dureeExamen(d), Integer::sum);
                if (!j1.isBefore(e.aujourdhui())) reserve.merge(j1, VEILLE_MIN, Integer::sum);
            }
            Travail t = new Travail(d);
            d.niveaux().stream().sorted(Comparator.comparingInt(NiveauPlan::ordre)).forEach(n -> ajouterBlocs(t, n));
            t.initial = Math.max(1, t.restant());
            travaux.put(d.devoirId(), t);
        }

        LocalDate fin = devoirs.isEmpty() ? e.aujourdhui() : devoirs.get(devoirs.size() - 1).date();
        LocalDate limite = e.aujourdhui().plusDays(HORIZON_JOURS);
        for (LocalDate jour = e.aujourdhui(); jour.isBefore(fin) && !jour.isAfter(limite); jour = jour.plusDays(1)) {
            final LocalDate j = jour;
            int cap = e.capacite().getOrDefault(jour, 0) - reserve.getOrDefault(jour, 0);
            // RG-26 : révision des cartes dues en premier, rattachée au devoir le plus proche
            var proche = devoirs.stream().filter(d -> d.date().isAfter(j)).findFirst();
            if (e.cartesDues() && cap >= CARTES_MIN && proche.isPresent()) {
                seances.add(new SeancePlan(jour, proche.get().devoirId(), null, "REVISION_CARTES", CARTES_MIN, "Cartes à revoir"));
                cap -= CARTES_MIN;
            }
            while (cap >= BLOC_MIN) {
                Travail choisi = null;
                double meilleure = -1;
                for (Travail t : travaux.values()) {
                    long jours = ChronoUnit.DAYS.between(j, t.devoir.date());
                    if (t.blocs.isEmpty() || jours < 1 || j.isAfter(finCours(t.devoir))) continue;
                    double faiblesse = t.restant() / (double) t.initial;
                    double p = t.devoir.coefficient() * (0.6 / jours + 0.4 * faiblesse);   // RG-23
                    if (p > meilleure) {
                        meilleure = p;
                        choisi = t;
                    }
                }
                if (choisi == null) break;
                Bloc b = choisi.blocs.peekFirst();
                int m = Math.min(b.minutes, cap);
                if (m < BLOC_MIN) break;
                seances.add(new SeancePlan(jour, choisi.devoir.devoirId(), b.niveauId, b.type, m,
                        b.titre + (m < b.minutes ? " (début)" : "")));
                b.minutes -= m;
                if (b.minutes < BLOC_MIN) choisi.blocs.pollFirst();
                cap -= m;
            }
        }

        // L'examen blanc, puis la veille, viennent toujours après le dernier cours du devoir.
        for (DevoirPlan d : devoirs) {
            LocalDate j2 = d.date().minusDays(2), j1 = d.date().minusDays(1);
            LocalDate dernierCours = seances.stream().filter(s -> s.devoirId().equals(d.devoirId()) && s.niveauId() != null)
                    .map(SeancePlan::date).max(Comparator.naturalOrder()).orElse(j2);
            LocalDate examen = dernierCours.isAfter(j2) ? dernierCours : j2;
            if (!j2.isBefore(e.aujourdhui())) {
                seances.add(new SeancePlan(examen, d.devoirId(), null, "EXAMEN_BLANC", dureeExamen(d), "Examen blanc · " + d.matiere()));
            }
            if (!j1.isBefore(e.aujourdhui())) {
                seances.add(new SeancePlan(j1, d.devoirId(), null, "VEILLE", VEILLE_MIN, "Veille d'examen · " + d.matiere()));
            }
        }

        Map<UUID, Integer> prevue = new HashMap<>();
        for (Travail t : travaux.values()) {
            int manque = t.restant();
            if (manque > 0) {
                long joursUtiles = Math.max(1, ChronoUnit.DAYS.between(e.aujourdhui(), t.devoir.date()) - 2);
                int conseil = e.minutesParJour() + (int) Math.ceil(manque / (double) joursUtiles);
                alertes.put(t.devoir.devoirId(), "Il manque environ " + formater(manque) + " pour couvrir tout le module. "
                        + "Passe à " + Math.min(240, arrondir5(conseil)) + " min par jour ou ajoute un créneau.");
            }
            prevue.put(t.devoir.devoirId(), preparationPrevue(t, seances));
        }
        seances.sort(Comparator.comparing(SeancePlan::date).thenComparingInt(s -> rang(s.type())));
        return new Resultat(seances, alertes, prevue);
    }

    /** Ordre dans une même journée : le cours, puis l'examen blanc, puis la veille. */
    static int rang(String type) {
        return "VEILLE".equals(type) ? 2 : "EXAMEN_BLANC".equals(type) ? 1 : 0;
    }

    private static int dureeExamen(DevoirPlan d) {
        return Math.min(Math.max(d.dureeDevoirMin(), 30), EXAMEN_MAX);
    }

    /** Dernier jour de cours : la veille, ou plus tôt si l'étudiant l'a choisi. */
    private static LocalDate finCours(DevoirPlan d) {
        LocalDate veille = d.date().minusDays(1);
        return d.coursJusquAu() != null && d.coursJusquAu().isBefore(veille) ? d.coursJusquAu() : veille;
    }

    /** Découpage d'un niveau en blocs selon sa maîtrise (RG-22, RG-24, RG-25). */
    private static void ajouterBlocs(Travail t, NiveauPlan n) {
        if (n.maitrise() >= 3) return;
        int d = Math.max(n.dureeMin(), 15);
        String nom = "Niveau " + n.ordre() + " · " + n.titre();
        if (n.maitrise() == 2) {
            t.blocs.add(new Bloc(n.niveauId(), "REPRISE", REPRISE_MIN, "Reprise · " + nom));
            return;
        }
        int fiche = Math.max(BLOC_MIN, Math.round(d * 0.3f));
        int cartes = Math.max(BLOC_MIN, Math.round(d * 0.3f));
        int quiz = Math.max(BLOC_MIN, d - fiche - cartes);
        if (!n.ficheLue() && n.maitrise() == 0) t.blocs.add(new Bloc(n.niveauId(), "FICHE", Math.min(fiche, SEANCE_MAX), "Fiche · " + nom));
        t.blocs.add(new Bloc(n.niveauId(), "FLASHCARDS", Math.min(cartes, SEANCE_MAX), "Cartes · " + nom));
        while (quiz > SEANCE_MAX) {
            t.blocs.add(new Bloc(n.niveauId(), "QUIZ", SEANCE_MAX, "Quiz · " + nom));
            quiz -= SEANCE_MAX;
        }
        t.blocs.add(new Bloc(n.niveauId(), "QUIZ", quiz, "Quiz · " + nom));
    }

    /** Préparation prévue la veille si toutes les séances sont faites (RG-29). */
    private static int preparationPrevue(Travail t, List<SeancePlan> seances) {
        double total = 0, acquis = 0;
        boolean examen = seances.stream().anyMatch(s -> s.devoirId().equals(t.devoir.devoirId()) && "EXAMEN_BLANC".equals(s.type()));
        for (NiveauPlan n : t.devoir.niveaux()) {
            total += n.dureeMin();
            int m = n.maitrise();
            boolean restePourNiveau = t.blocs.stream().anyMatch(b -> b.niveauId.equals(n.niveauId()));
            if (!restePourNiveau) m = Math.max(m, examen ? 4 : 3);
            acquis += n.dureeMin() * m / 4.0;
        }
        if (total == 0) return 0;
        return (int) Math.round(100 * acquis / total * 0.91);
    }

    private static int arrondir5(int x) {
        return ((x + 4) / 5) * 5;
    }

    static String formater(int minutes) {
        if (minutes < 60) return minutes + " min";
        int h = minutes / 60, m = minutes % 60;
        return h + " h" + (m == 0 ? "" : " " + String.format("%02d", m));
    }
}
