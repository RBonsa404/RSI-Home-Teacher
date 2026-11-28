package bf.ist.club.hometeacher.notification;

import bf.ist.club.hometeacher.commun.MetierException;
import bf.ist.club.hometeacher.securite.Courant;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationDepot depot;

    public record NotificationDto(UUID id, String type, String titre, String corps, String lien, Instant creeLe, boolean lue) {
    }

    @GetMapping
    public List<NotificationDto> liste() {
        return depot.findTop50ByUtilisateurIdOrderByCreeLeDesc(Courant.principal().id()).stream()
                .map(n -> new NotificationDto(n.getId(), n.getType(), n.getTitre(), n.getCorps(), n.getLien(), n.getCreeLe(), n.isLue()))
                .toList();
    }

    @GetMapping("/non-lues")
    public Map<String, Long> nonLues() {
        return Map.of("nombre", depot.countByUtilisateurIdAndLueFalse(Courant.principal().id()));
    }

    @PostMapping("/{id}/lue")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void lue(@PathVariable UUID id) {
        Notification n = depot.findById(id).filter(x -> x.getUtilisateurId().equals(Courant.principal().id()))
                .orElseThrow(() -> MetierException.introuvable("Notification"));
        n.setLue(true);
    }

    @PostMapping("/tout-lire")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void toutLire() {
        depot.toutLire(Courant.principal().id());
    }
}
