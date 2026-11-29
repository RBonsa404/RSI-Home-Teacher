package bf.ist.club.hometeacher.planification;

import bf.ist.club.hometeacher.planification.Planificateur.DevoirPlan;
import bf.ist.club.hometeacher.planification.Planificateur.Entree;
import bf.ist.club.hometeacher.planification.Planificateur.NiveauPlan;
import bf.ist.club.hometeacher.planification.Planificateur.SeancePlan;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class PlanificateurTest {

    static final LocalDate J = LocalDate.of(2026, 11, 27);
    final Planificateur p = new Planificateur();

    static List<NiveauPlan> niveaux(int n, int duree) {
        List<NiveauPlan> l = new ArrayList<>();
        for (int i = 1; i <= n; i++) l.add(new NiveauPlan(UUID.randomUUID(), i, "N" + i, duree, 0, false, 0));
        return l;
    }

    static Map<LocalDate, Integer> capacite(int minutes, int jours) {
        Map<LocalDate, Integer> c = new HashMap<>();
        for (int i = 0; i <= jours; i++) c.put(J.plusDays(i), minutes);
        return c;
    }

    @Test
    void reserveExamenBlancAJMoins2EtVeilleAJMoins1() {
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(12), 3, 120, niveaux(9, 35));
        var r = p.generer(new Entree(J, List.of(d), capacite(45, 12), false, 45));
        assertThat(r.seances()).anyMatch(s -> s.type().equals("EXAMEN_BLANC") && s.date().equals(J.plusDays(10)));
        assertThat(r.seances()).anyMatch(s -> s.type().equals("VEILLE") && s.date().equals(J.plusDays(11)));
    }

    @Test
    void respecteLaCapaciteDeChaqueJourHorsFinDeParcours() {
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(12), 3, 120, niveaux(9, 35));
        var r = p.generer(new Entree(J, List.of(d), capacite(45, 12), true, 45));
        Map<LocalDate, Integer> parJour = new HashMap<>();
        r.seances().stream().filter(s -> !s.type().equals("EXAMEN_BLANC") && !s.type().equals("VEILLE"))
                .forEach(s -> parJour.merge(s.date(), s.minutes(), Integer::sum));
        assertThat(parJour.values()).allMatch(m -> m <= 45);
        assertThat(r.seances()).allMatch(s -> s.minutes() <= 120);
    }

    @Test
    void placeLesNiveauxDansLOrdreDuModule() {
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(20), 3, 120, niveaux(5, 30));
        var r = p.generer(new Entree(J, List.of(d), capacite(60, 20), false, 60));
        List<UUID> ordre = r.seances().stream().filter(s -> s.niveauId() != null).map(SeancePlan::niveauId).distinct().toList();
        assertThat(ordre).containsExactlyElementsOf(d.niveaux().stream().map(NiveauPlan::niveauId).toList());
        assertThat(r.alertes()).isEmpty();
    }

    @Test
    void ignoreLesNiveauxDejaSolidesEtPlanifieUneRepriseApresUnQuizRate() {
        UUID solide = UUID.randomUUID(), rate = UUID.randomUUID();
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(10), 3, 120, List.of(
                new NiveauPlan(solide, 1, "Solide", 30, 3, true, 85),
                new NiveauPlan(rate, 2, "Raté", 30, 2, true, 58)));
        var r = p.generer(new Entree(J, List.of(d), capacite(45, 10), false, 45));
        assertThat(r.seances()).noneMatch(s -> solide.equals(s.niveauId()));
        assertThat(r.seances()).anyMatch(s -> rate.equals(s.niveauId()) && s.type().equals("REPRISE"));
    }

    @Test
    void alerteQuandLeTempsNeSuffitPas() {
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(5), 3, 120, niveaux(9, 40));
        var r = p.generer(new Entree(J, List.of(d), capacite(20, 5), false, 20));
        assertThat(r.alertes()).containsKey(d.devoirId());
        assertThat(r.alertes().get(d.devoirId())).contains("min par jour");
    }

    @Test
    void devoirAnnonceTardReviseLesNiveauxJusquALaVeille() {
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(2), 3, 120, niveaux(3, 30));
        var r = p.generer(new Entree(J, List.of(d), capacite(90, 2), false, 90));
        assertThat(r.seances()).anyMatch(s -> s.type().equals("FICHE"));
        assertThat(r.seances()).anyMatch(s -> s.type().equals("EXAMEN_BLANC"));
        assertThat(r.seances()).allMatch(s -> s.date().isBefore(d.date()));
    }

    @Test
    void donnePlusDeTempsAuDevoirLePlusProche() {
        DevoirPlan proche = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(8), 3, 120, niveaux(6, 40));
        DevoirPlan loin = new DevoirPlan(UUID.randomUUID(), "Réseau", J.plusDays(25), 2, 120, niveaux(6, 40));
        var r = p.generer(new Entree(J, List.of(proche, loin), capacite(45, 25), false, 45));
        int pr = r.seances().stream().filter(s -> s.devoirId().equals(proche.devoirId()) && s.date().isBefore(J.plusDays(4)))
                .mapToInt(SeancePlan::minutes).sum();
        int lo = r.seances().stream().filter(s -> s.devoirId().equals(loin.devoirId()) && s.date().isBefore(J.plusDays(4)))
                .mapToInt(SeancePlan::minutes).sum();
        assertThat(pr).isGreaterThan(lo);
    }

    @Test
    void aucunePlaceLesJoursSansCapacite() {
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(12), 3, 120, niveaux(4, 30));
        Map<LocalDate, Integer> c = capacite(45, 12);
        c.put(J.plusDays(3), 0);
        var r = p.generer(new Entree(J, List.of(d), c, true, 45));
        assertThat(r.seances()).noneMatch(s -> s.date().equals(J.plusDays(3)));
    }

    @Test
    void leCoursSArreteALaDateChoisieParLEtudiant() {
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(8), 3, 120, niveaux(9, 40), J.plusDays(3));
        var r = p.generer(new Entree(J, List.of(d), capacite(45, 8), false, 45));
        assertThat(r.seances()).filteredOn(s -> s.niveauId() != null).isNotEmpty().allMatch(s -> !s.date().isAfter(J.plusDays(3)));
    }

    @Test
    void lExamenBlancVientToujoursApresLeCours() {
        DevoirPlan d = new DevoirPlan(UUID.randomUUID(), "POO", J.plusDays(4), 3, 120, niveaux(9, 40));
        var s = p.generer(new Entree(J, List.of(d), capacite(90, 4), false, 90)).seances();
        int examen = s.stream().map(SeancePlan::type).toList().indexOf("EXAMEN_BLANC");
        assertThat(examen).isPositive();
        assertThat(s.subList(examen, s.size())).allMatch(x -> x.niveauId() == null);
    }
}
