package bf.ist.club.hometeacher.commun;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JournalAuditDepot extends JpaRepository<JournalAudit, Long> {
    List<JournalAudit> findTop100ByOrderByCreeLeDesc();
}
