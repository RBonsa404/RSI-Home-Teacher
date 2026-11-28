package bf.ist.club.hometeacher.interne;

import bf.ist.club.hometeacher.commun.MetierException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;

/** Déclencheur externe des tâches (cron cPanel toutes les 15 minutes) et état de santé. */
@RestController
@RequestMapping("/interne")
@RequiredArgsConstructor
public class TacheController {

    private final Taches taches;

    @Value("${app.taches.jeton:}")
    private String jeton;

    @PostMapping("/taches")
    public Map<String, Object> executer(@RequestHeader(name = "X-Jeton-Taches", required = false) String recu) {
        if (jeton == null || jeton.isBlank() || recu == null
                || !MessageDigest.isEqual(jeton.getBytes(StandardCharsets.UTF_8), recu.getBytes(StandardCharsets.UTF_8))) {
            throw new MetierException(HttpStatus.UNAUTHORIZED, "Jeton invalide", "Jeton de service manquant ou incorrect.");
        }
        return taches.executer();
    }

    @GetMapping("/sante")
    public Map<String, String> sante() {
        return Map.of("statut", "ok");
    }
}
