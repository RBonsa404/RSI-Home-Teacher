package bf.ist.club.hometeacher.utilisateur;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.Collection;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Entity
@Table(name = "preferences_revision")
@Getter
@Setter
@NoArgsConstructor
public class Preferences {
    @Id
    private UUID utilisateurId;
    private int minutesParJour = 45;
    private LocalTime heureRappel = LocalTime.of(18, 0);
    private String joursRepos = "7";
    private boolean notifications = true;

    public Preferences(UUID utilisateurId) {
        this.utilisateurId = utilisateurId;
    }

    public Set<DayOfWeek> repos() {
        Set<DayOfWeek> s = EnumSet.noneOf(DayOfWeek.class);
        if (joursRepos == null || joursRepos.isBlank()) return s;
        Arrays.stream(joursRepos.split(",")).map(String::trim).filter(x -> !x.isEmpty())
                .forEach(x -> s.add(DayOfWeek.of(Integer.parseInt(x))));
        return s;
    }

    public List<Integer> reposListe() {
        return repos().stream().map(DayOfWeek::getValue).sorted().toList();
    }

    public void definirRepos(Collection<Integer> jours) {
        this.joursRepos = jours.stream().filter(j -> j >= 1 && j <= 7).distinct().sorted()
                .map(String::valueOf).collect(Collectors.joining(","));
    }
}
