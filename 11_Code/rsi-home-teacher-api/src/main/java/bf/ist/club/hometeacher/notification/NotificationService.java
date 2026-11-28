package bf.ist.club.hometeacher.notification;

import bf.ist.club.hometeacher.utilisateur.Utilisateur;
import bf.ist.club.hometeacher.utilisateur.UtilisateurDepot;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/** Notifications dans l'application. L'envoi push s'appuie sur ces mêmes enregistrements. */
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationDepot depot;
    private final UtilisateurDepot utilisateurs;

    @Transactional
    public void creer(UUID utilisateur, String type, String titre, String corps, String lien) {
        Notification n = new Notification();
        n.setUtilisateurId(utilisateur);
        n.setType(type);
        n.setTitre(titre.length() > 120 ? titre.substring(0, 120) : titre);
        n.setCorps(corps.length() > 300 ? corps.substring(0, 300) : corps);
        n.setLien(lien);
        depot.save(n);
    }

    @Transactional
    public void creerPourPromo(UUID promotion, UUID saufAuteur, String type, String titre, String corps, String lien) {
        utilisateurs.findByPromotionIdAndStatut(promotion, Utilisateur.Statut.ACTIF).stream()
                .filter(u -> !u.getId().equals(saufAuteur))
                .forEach(u -> creer(u.getId(), type, titre, corps, lien));
    }
}
