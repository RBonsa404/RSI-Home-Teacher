package bf.ist.club.hometeacher.demo;

import bf.ist.club.hometeacher.calendrier.Devoir;
import bf.ist.club.hometeacher.calendrier.DevoirDepot;
import bf.ist.club.hometeacher.contenu.ContenuService;
import bf.ist.club.hometeacher.contenu.ModuleDepot;
import bf.ist.club.hometeacher.contenu.ModuleImport;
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
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.io.InputStream;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.List;
import java.util.UUID;

/**
 * Amorçage de la plateforme en ligne (profil prod) : promotion RSI L3, comptes du bureau du Club,
 * matières, calendrier réel des devoirs et modules publiés. Idempotent : chaque élément n'est créé
 * que s'il manque ; rien d'existant n'est modifié. Activé par APP_AMORCAGE=true.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class AmorcagePlateforme {

    static final String PROMO = "RSI-L3-2026";
    static final ZoneId OUAGA = ZoneId.of("Africa/Ouagadougou");

    /** Matières de la promo : code, intitulé, couleur. */
    static final String[][] MATIERES = {
            {"DROIT-INFO", "Informatique et droit", "#F43F5E"},
            {"POO-JAVA", "Programmation orientée objet (Java)", "#6366F1"},
            {"MOO", "Méthode orientée objet", "#8B5CF6"},
            {"CP-INTRANET", "Conduite de projet Intranet et Extranet", "#22C55E"},
            {"ARCHI-ORDI", "Architecture des systèmes informatiques", "#F59E0B"},
            {"HTML-DW", "HTML et Dreamweaver", "#0EA5E9"},
            {"CCNA3", "CCNA 3", "#14B8A6"},
    };

    /** Devoirs : matière, date, heure, durée (min), coefficient, déjà passé. Les dates des devoirs passés sont indicatives. */
    static final Object[][] DEVOIRS = {
            {"DROIT-INFO", "2026-11-21", 8, 120, 2, true},
            {"POO-JAVA", "2026-11-24", 8, 120, 3, true},
            {"MOO", "2026-11-26", 8, 120, 2, true},
            {"CP-INTRANET", "2026-11-29", 8, 120, 2, true},
            {"ARCHI-ORDI", "2026-12-01", 8, 120, 2, false},
            {"HTML-DW", "2026-12-03", 8, 120, 2, false},
            {"CCNA3", "2026-12-05", 8, 120, 2, false},
    };

    /** Modules publiés au démarrage : fichier, code de la matière. */
    static final String[][] MODULES = {
            {"demo/module-poo-java.json", "POO-JAVA"},
            {"demo/module-intranet-extranet.json", "CP-INTRANET"},
            {"demo/module-archi-si.json", "ARCHI-ORDI"},
            {"demo/module-ccna3.json", "CCNA3"},
    };

    /** Anciennes versions de modules, remplacées par la version livrée avec le code : archivées au démarrage. */
    static final List<String> REMPLACES = List.of("Architecture des systèmes informatiques");

    private final Reglages reglages;
    private final PromotionDepot promotions;
    private final MatiereDepot matieres;
    private final UtilisateurDepot utilisateurs;
    private final PreferencesDepot preferences;
    private final DisponibiliteDepot disponibilites;
    private final DevoirDepot devoirs;
    private final ModuleDepot modules;
    private final ContenuService contenu;
    private final PasswordEncoder encodeur;
    private final ObjectMapper json;
    private final TransactionTemplate tx;

    @Data
    @ConfigurationProperties(prefix = "app.amorcage")
    public static class Reglages {
        private boolean actif;
        /** Mot de passe provisoire commun des comptes du Club (12 caractères au moins), fourni par l'environnement. */
        private String motDePasse;
        private List<DonneesDemo.Reglages.Compte> comptes = new ArrayList<>();
    }

    @EventListener(ApplicationReadyEvent.class)
    @Order(10)
    public void amorcer() {
        if (!reglages.isActif()) return;
        try {
            Promotion promo = tx.execute(s -> promotion());
            comptes(promo);
            UUID auteur = utilisateurs.parEmail(reglages.getComptes().isEmpty() ? "" : reglages.getComptes().get(0).getEmail())
                    .map(Utilisateur::getId).orElse(null);
            tx.executeWithoutResult(s -> calendrier(promo, auteur));
            if (auteur != null) modulesPublies(promo, auteur);
            log.info("Amorçage de la plateforme terminé");
        } catch (Exception e) {
            log.error("Amorçage de la plateforme incomplet", e);
        }
    }

    private Promotion promotion() {
        return promotions.findAll().stream().filter(p -> PROMO.equals(p.getCode())).findFirst().orElseGet(() -> {
            Promotion p = new Promotion();
            p.setCode(PROMO);
            p.setLibelle("RSI Licence 3");
            p.setFiliere("RSI");
            p.setAnneeAcademique("2026-2027");
            p.setCodeInvitation(PROMO);
            log.info("Promotion {} créée", PROMO);
            return promotions.save(p);
        });
    }

    private void comptes(Promotion promo) {
        String mdp = reglages.getMotDePasse();
        if (mdp == null || mdp.length() < 12) {
            log.warn("Comptes du Club non créés : APP_COMPTES_MOT_DE_PASSE absent ou de moins de 12 caractères");
            return;
        }
        for (DonneesDemo.Reglages.Compte c : reglages.getComptes()) {
            if (utilisateurs.parEmail(c.getEmail()).isPresent()) continue;
            tx.executeWithoutResult(s -> {
                Utilisateur u = new Utilisateur();
                u.setEmail(c.getEmail());
                u.setPrenom(c.getPrenom());
                u.setNom(c.getNom());
                u.setMotDePasseHash(encodeur.encode(mdp));
                u.setStatut(Utilisateur.Statut.ACTIF);
                u.setPromotionId(promo.getId());
                u.setMembreClub(true);
                EnumSet<Role> roles = EnumSet.noneOf(Role.class);
                Arrays.stream(c.getRoles().split(",")).map(String::trim).map(Role::valueOf).forEach(roles::add);
                u.setRoles(roles);
                utilisateurs.save(u);
                preferences.save(new Preferences(u.getId()));
                for (int jour = 1; jour <= 6; jour++) {
                    disponibilites.save(new Disponibilite(u.getId(), jour, LocalTime.of(18, 0), LocalTime.of(21, 30)));
                }
                disponibilites.save(new Disponibilite(u.getId(), 6, LocalTime.of(9, 0), LocalTime.of(11, 0)));
                log.info("Compte créé : {}", c.getEmail());
            });
        }
    }

    private void calendrier(Promotion promo, UUID auteur) {
        for (String[] m : MATIERES) {
            if (matieres.findByPromotionIdAndCode(promo.getId(), m[0]).isPresent()) continue;
            Matiere x = new Matiere();
            x.setPromotionId(promo.getId());
            x.setCode(m[0]);
            x.setIntitule(m[1]);
            x.setCouleur(m[2]);
            matieres.save(x);
        }
        if (auteur == null) return;
        for (Object[] d : DEVOIRS) {
            Matiere m = matieres.findByPromotionIdAndCode(promo.getId(), (String) d[0]).orElseThrow();
            boolean existe = devoirs.findAll().stream().anyMatch(x -> x.getMatiereId().equals(m.getId()));
            if (existe) continue;
            Devoir v = new Devoir();
            v.setMatiereId(m.getId());
            v.setSaisiPar(auteur);
            v.setType(Devoir.Type.DEVOIR);
            v.setDebut(LocalDate.parse((String) d[1]).atTime((Integer) d[2], 0).atZone(OUAGA).toOffsetDateTime());
            v.setDureeMinutes((Integer) d[3]);
            v.setCoefficient((Integer) d[4]);
            v.setSalle("IST");
            if ((Boolean) d[5]) v.setStatut(Devoir.Statut.PASSE);
            devoirs.save(v);
        }
    }

    private void modulesPublies(Promotion promo, UUID auteur) {
        for (String[] mo : MODULES) {
            Matiere m = matieres.findByPromotionIdAndCode(promo.getId(), mo[1]).orElseThrow();
            try (InputStream in = new ClassPathResource(mo[0]).getInputStream()) {
                ModuleImport imp = json.readValue(in, ModuleImport.class);
                var existants = modules.findAll().stream().filter(x -> x.getMatiereId().equals(m.getId())).toList();
                if (existants.stream().anyMatch(x -> !REMPLACES.contains(x.getTitre()))) continue;
                if (!existants.isEmpty()) tx.executeWithoutResult(s -> archiver(existants));
                UUID id = contenu.importer(imp, auteur, promo.getId()).getId();
                contenu.publier(id, auteur, true);
                log.info("Module publié : {}", imp.titre());
            } catch (Exception e) {
                log.error("Module {} non importé", mo[0], e);
            }
        }
    }

    private void archiver(List<bf.ist.club.hometeacher.contenu.Module> anciens) {
        for (var ancien : anciens) {
            ancien.setStatut(bf.ist.club.hometeacher.contenu.Module.Statut.ARCHIVE);
            modules.save(ancien);
            devoirs.findAll().stream().filter(d -> ancien.getId().equals(d.getModuleId())).forEach(d -> {
                d.setModuleId(null);
                devoirs.save(d);
            });
            log.info("Ancienne version archivée : {}", ancien.getTitre());
        }
    }
}
