package bf.ist.club.hometeacher;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableAsync;

import java.util.TimeZone;

/** Point d'entrée de l'API RSI Home Teacher. */
@SpringBootApplication
@ConfigurationPropertiesScan
@EnableAsync
public class RsiHomeTeacherApplication {

    public static void main(String[] args) {
        TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
        SpringApplication.run(RsiHomeTeacherApplication.class, args);
    }
}
