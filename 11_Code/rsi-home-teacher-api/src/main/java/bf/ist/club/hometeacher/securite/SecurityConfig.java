package bf.ist.club.hometeacher.securite;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.nio.charset.StandardCharsets;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtFiltre filtre;

    @Bean
    SecurityFilterChain chaine(HttpSecurity http) throws Exception {
        http.csrf(c -> c.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/auth/**", "/interne/**", "/actuator/health", "/openapi/**", "/documentation/**",
                                "/swagger-ui/**", "/promotions/verifier/**", "/error").permitAll()
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        .requestMatchers("/atelier/**").hasAnyRole("CONTRIBUTEUR", "ADMIN")
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e.authenticationEntryPoint((req, rep, ex) -> {
                    rep.setStatus(HttpStatus.UNAUTHORIZED.value());
                    rep.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
                    rep.setCharacterEncoding(StandardCharsets.UTF_8.name());
                    rep.getWriter().write("{\"title\":\"Non connecté\",\"status\":401,\"detail\":\"Connecte-toi pour continuer.\"}");
                }))
                .addFilterBefore(filtre, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
