package bf.ist.club.hometeacher.demo;

import bf.ist.club.hometeacher.calendrier.CreneauCours;
import bf.ist.club.hometeacher.calendrier.CreneauCoursDepot;
import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.contenu.ContenuService;
import bf.ist.club.hometeacher.contenu.ModuleImport;
import bf.ist.club.hometeacher.planification.PlanService;
import bf.ist.club.hometeacher.promotion.Matiere;
import bf.ist.club.hometeacher.promotion.MatiereDepot;
import bf.ist.club.hometeacher.promotion.Promotion;
import bf.ist.club.hometeacher.promotion.PromotionDepot;
import bf.ist.club.hometeacher.utilisateur.Disponibilite;
import bf.ist.club.hometeacher.utilisateur.DisponibiliteDepot;
import bf.ist.club.hometeacher.utilisateur.Preferences;
import bf.ist.club.hometeacher.utilisateur.PreferencesDepot;
import bf.ist.club.hometeacher.utilisateur.Role;
import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.event.EventListener;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.io.InputStream;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Données de démonstration du profil dev : promo RSI L3, matières, comptes de test, emploi du temps,
 * devoirs et module POO Java publié. Ne s'exécute que si app.demo.actif vaut true et que la base est vide.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DonneesDemo {

    private final Reglages reglages;
    private final PromotionDepot promotions;
    private final MatiereDepot matieres;
    private final UtilisateurDepot utilisateurs;
    private final PreferencesDepot preferences;
    private final DisponibiliteDepot disponibilites;
    private final CreneauCoursDepot cours;
    private final DevoirDepot devoirs;
    private final ContenuService contenu;
    private final PlanService plans;
    private final PasswordEncoder encodeur;
    private final ObjectMapper json;
    private final TransactionTemplate tx;
    private final Clock horloge;

    @Data
    @ConfigurationProperties(prefix = "app.demo")
    public static class Reglages {
        private boolean actif;
        private String motDePasse;
        private List<Compte> comptes = new ArrayList<>();

        @Data
        public static class Compte {
            private String email;
            private String prenom;
            private String nom;
            private String roles;
        }
    }

    @EventListener(ApplicationReadyEvent.class)
    public void charger() {
        if (!reglages.isActif()) return;
        if (promotions.count() > 0) {
            complements();
            return;
        }
        log.info("Chargement des données de démonstration");
        Map<String, UUID> ids = new HashMap<>();
        tx.executeWithoutResult(s -> {
            Promotion p = new Promotion();
            p.setCode("RSI-L3-2026");
            p.setLibelle("RSI Licence 3");
            p.setFiliere("RSI");
            p.setAnneeAcademique("2026-2027");
            p.setCodeInvitation("RSI-L3-2026");
            promotions.save(p);
            ids.put("promo", p.getId());

            Object[][] mats = {{"POO-JAVA", "Programmation orientée objet (Java)", "#6366F1"},
                    {"ADMIN-RESEAU", "Administration réseau", "#0EA5E9"},
                    {"BDD", "Bases de données", "#8B5CF6"},
                    {"DROIT-INFO", "Informatique et droit", "#F43F5E"}};
            for (Object[] m : mats) {
                Matiere x = new Matiere();
                x.setPromotionId(p.getId());
                x.setCode((String) m[0]);
                x.setIntitule((String) m[1]);
                x.setCouleur((String) m[2]);
                matieres.save(x);
                ids.put((String) m[0], x.getId());
            }

            for (Reglages.Compte c : reglages.getComptes()) {
                Utilisateur u = new Utilisateur();
                u.setEmail(c.getEmail());
                u.setPrenom(c.getPrenom());
                u.setNom(c.getNom());
                u.setMotDePasseHash(encodeur.encode(reglages.getMotDePasse()));
                u.setStatut(Utilisateur.Statut.ACTIF);
                u.setPromotionId(p.getId());
                u.setMembreClub(true);
                EnumSet<Role> roles = EnumSet.noneOf(Role.class);
                Arrays.stream(c.getRoles().split(",")).map(String::trim).map(Role::valueOf).forEach(roles::add);
                u.setRoles(roles);
                utilisateurs.save(u);
                Preferences pr = new Preferences(u.getId());
                preferences.save(pr);
                ids.put(c.getEmail(), u.getId());
                for (int jour = 1; jour <= 6; jour++) {
                    disponibilites.save(new Disponibilite(u.getId(), jour, LocalTime.of(18, 0), LocalTime.of(21, 30)));
                }
                disponibilites.save(new Disponibilite(u.getId(), 6, LocalTime.of(9, 0), LocalTime.of(11, 0)));
            }

            Object[][] edt = {{1, "08:00", "12:00", "ADMIN-RESEAU", "COURS"}, {2, "14:00", "17:00", "POO-JAVA", "TD"},
                    {3, "08:00", "12:00", "POO-JAVA", "COURS"}, {4, "08:00", "12:00", "BDD", "COURS"}, {5, "14:00", "18:00", "ADMIN-RESEAU", "TP"}};
            for (Object[] e : edt) {
                CreneauCours c = new CreneauCours();
                c.setPromotionId(p.getId());
                c.setJour((Integer) e[0]);
                c.setHeureDebut(LocalTime.parse((String) e[1]));
                c.setHeureFin(LocalTime.parse((String) e[2]));
                c.setMatiereId(ids.get((String) e[3]));
                c.setType((String) e[4]);
                c.setSalle(e[4].equals("TP") ? "Labo 2" : "A3");
                cours.save(c);
            }

            UUID delegue = utilisateurs.findAll().stream().filter(u -> u.getRoles().contains(Role.DELEGUE)).findFirst()
                    .map(Utilisateur::getId).orElse(utilisateurs.findAll().get(0).getId());
            LocalDate j = LocalDate.now(horloge);
            devoir(ids.get("POO-JAVA"), delegue, j.plusDays(11), 8, 120, 3, "A3", Devoir.Type.DEVOIR);
            devoir(ids.get("ADMIN-RESEAU"), delegue, j.plusDays(20), 14, 120, 2, "B12", Devoir.Type.DEVOIR);
            devoir(ids.get("BDD"), delegue, j.plusDays(22), 8, 180, 2, "Labo 2", Devoir.Type.TP_NOTE);
        });

        UUID auteur = reglages.getComptes().stream().filter(c -> c.getRoles().contains("ADMIN")).findFirst()
                .map(c -> ids.get(c.getEmail())).orElseThrow();
        try (InputStream in = new ClassPathResource("demo/module-poo-java.json").getInputStream()) {
            ModuleImport m = json.readValue(in, ModuleImport.class);
            UUID moduleId = contenu.importer(m, auteur, ids.get("promo")).getId();
            contenu.publier(moduleId, auteur, true);
        } catch (Exception e) {
            log.error("Import du module POO Java impossible", e);
            return;
        }
        UUID devoirPoo = devoirs.aVenir(ids.get("promo"), LocalDate.now(horloge).atStartOfDay(horloge.getZone()).toOffsetDateTime())
                .stream().filter(d -> d.getModuleId() != null).findFirst().map(Devoir::getId).orElse(null);
        reglages.getComptes().stream().filter(c -> !c.getRoles().contains("ADMIN")).forEach(c -> {
            if (devoirPoo != null) plans.creer(ids.get(c.getEmail()), devoirPoo);
        });
        log.info("Données de démonstration prêtes ({} comptes)", reglages.getComptes().size());
        complements();
    }

    /**
     * Modules ajoutés après la première version : matières « Conduite de projet Intranet et Extranet » et « CCNA 3 »,
     * leur devoir et leur module publié. Idempotent : s'exécute aussi sur une base déjà remplie.
     */
    void complements() {
        complement("CP-INTRANET", "Conduite de projet Intranet et Extranet", "#22C55E", "demo/module-intranet-extranet.json", 1, "A3");
        complement("CCNA3", "CCNA 3", "#14B8A6", "demo/module-ccna3.json", 2, "Labo réseau");
    }

    private void complement(String code, String intitule, String couleur, String fichier, int dansJours, String salle) {
        try {
            Promotion promo = promotions.findAll().stream().filter(x -> "RSI-L3-2026".equals(x.getCode())).findFirst().orElse(null);
            if (promo == null || matieres.findByPromotionIdAndCode(promo.getId(), code).isPresent()) return;
            UUID matiere = tx.execute(s -> {
                Matiere x = new Matiere();
                x.setPromotionId(promo.getId());
                x.setCode(code);
                x.setIntitule(intitule);
                x.setCouleur(couleur);
                matieres.save(x);
                UUID delegue = utilisateurs.findAll().stream().filter(u -> u.getRoles().contains(Role.DELEGUE)).findFirst()
                        .map(Utilisateur::getId).orElse(utilisateurs.findAll().get(0).getId());
                devoir(x.getId(), delegue, LocalDate.now(horloge).plusDays(dansJours), 8, 120, 2, salle, Devoir.Type.DEVOIR);
                return x.getId();
            });
            UUID auteur = reglages.getComptes().stream().filter(c -> c.getRoles().contains("ADMIN")).findFirst()
                    .flatMap(c -> utilisateurs.parEmail(c.getEmail())).map(Utilisateur::getId).orElseThrow();
            try (InputStream in = new ClassPathResource(fichier).getInputStream()) {
                ModuleImport m = json.readValue(in, ModuleImport.class);
                UUID moduleId = contenu.importer(m, auteur, promo.getId()).getId();
                contenu.publier(moduleId, auteur, true);
            }
            UUID devoirId = devoirs.aVenir(promo.getId(), LocalDate.now(horloge).atStartOfDay(horloge.getZone()).toOffsetDateTime())
                    .stream().filter(d -> matiere.equals(d.getMatiereId())).findFirst().map(Devoir::getId).orElse(null);
            if (devoirId != null) reglages.getComptes().stream().filter(c -> !c.getRoles().contains("ADMIN"))
                    .forEach(c -> utilisateurs.parEmail(c.getEmail()).ifPresent(u -> plans.creer(u.getId(), devoirId)));
            log.info("Module « {} » chargé", intitule);
        } catch (Exception e) {
            log.error("Import du module {} impossible", intitule, e);
        }
    }

    private void devoir(UUID matiere, UUID saisi, LocalDate date, int heure, int duree, int coef, String salle, Devoir.Type type) {
        Devoir d = new Devoir();
        d.setMatiereId(matiere);
        d.setSaisiPar(saisi);
        d.setType(type);
        d.setDebut(date.atTime(heure, 0).atZone(horloge.getZone()).toOffsetDateTime());
        d.setDureeMinutes(duree);
        d.setCoefficient(coef);
        d.setSalle(salle);
        devoirs.save(d);
    }
}
