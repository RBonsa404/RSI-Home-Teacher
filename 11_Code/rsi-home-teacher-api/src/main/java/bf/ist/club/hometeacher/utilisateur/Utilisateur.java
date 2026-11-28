package bf.ist.club.hometeacher.utilisateur;

import bf.ist.club.hometeacher.commun.Ids;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "utilisateur")
@Getter
@Setter
@NoArgsConstructor
public class Utilisateur {

    public enum Statut { A_CONFIRMER, ACTIF, SUSPENDU }

    @Id
    private UUID id = Ids.nouveau();
    private UUID promotionId;
    private String email;
    private String motDePasseHash;
    private String nom;
    private String prenom;
    @Enumerated(EnumType.STRING)
    private Statut statut = Statut.A_CONFIRMER;
    private boolean membreClub;
    private boolean masqueClassement;
    private int xpTotal;
    private int serieJours;
    private LocalDate derniereActivite;
    private int versionSession;
    private Instant creeLe = Instant.now();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "utilisateur_role", joinColumns = @JoinColumn(name = "utilisateur_id"))
    @Column(name = "role")
    @Enumerated(EnumType.STRING)
    private Set<Role> roles = EnumSet.of(Role.ETUDIANT);

    /** L'administrateur a aussi les droits du contributeur. */
    public boolean a(Role role) {
        return roles.contains(role) || (role == Role.CONTRIBUTEUR && roles.contains(Role.ADMIN));
    }

    public String nomAffiche() {
        return prenom + (nom == null || nom.isEmpty() ? "" : " " + nom.charAt(0) + ".");
    }

    public String initiales() {
        return ("" + prenom.charAt(0) + (nom == null || nom.isEmpty() ? "" : nom.charAt(0))).toUpperCase();
    }
}
