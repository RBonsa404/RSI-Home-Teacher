package bf.ist.club.hometeacher.commun;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.time.Clock;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.List;

/** Beans transverses : horloge, hachage des mots de passe, CORS. */
@org.springframework.context.annotation.Configuration
public class Configuration {

    @Bean
    Clock horloge(@Value("${app.fuseau}") String fuseau) {
        return Clock.system(ZoneId.of(fuseau));
    }

    @Bean
    PasswordEncoder encodeur() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    // Le nom de la méthode compte : Spring Security cherche un bean nommé « corsConfigurationSource ».
    CorsConfigurationSource corsConfigurationSource(@Value("${app.cors.origines}") String origines) {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(Arrays.stream(origines.split(",")).map(String::trim).toList());
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        c.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        c.setAllowCredentials(true);
        c.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();
        s.registerCorsConfiguration("/**", c);
        return s;
    }
}
