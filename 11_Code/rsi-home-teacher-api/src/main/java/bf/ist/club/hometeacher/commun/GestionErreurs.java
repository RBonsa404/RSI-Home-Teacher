package bf.ist.club.hometeacher.commun;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.LinkedHashMap;
import java.util.Map;

/** Traduit toutes les erreurs en Problem Details (RFC 9457), en français. */
@RestControllerAdvice
@Slf4j
public class GestionErreurs {

    @ExceptionHandler(MetierException.class)
    ProblemDetail metier(MetierException e) {
        ProblemDetail p = ProblemDetail.forStatusAndDetail(e.getStatut(), e.getMessage());
        p.setTitle(e.getTitre());
        return p;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail validation(MethodArgumentNotValidException e) {
        Map<String, String> erreurs = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(f -> erreurs.putIfAbsent(f.getField(), f.getDefaultMessage()));
        ProblemDetail p = ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_ENTITY, "Vérifie les champs signalés.");
        p.setTitle("Données invalides");
        p.setProperty("erreurs", erreurs);
        return p;
    }

    @ExceptionHandler(AccessDeniedException.class)
    ProblemDetail refuse(AccessDeniedException e) {
        ProblemDetail p = ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, "Ton rôle ne permet pas cette action.");
        p.setTitle("Accès refusé");
        return p;
    }

    @ExceptionHandler(NoResourceFoundException.class)
    ProblemDetail absent(NoResourceFoundException e) {
        ProblemDetail p = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "Cette adresse n'existe pas.");
        p.setTitle("Introuvable");
        return p;
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail inattendu(Exception e) {
        log.error("Erreur inattendue", e);
        ProblemDetail p = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR,
                "Un problème est survenu de notre côté. Réessaie dans un instant.");
        p.setTitle("Erreur du serveur");
        return p;
    }
}
