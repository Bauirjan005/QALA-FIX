package kz.qalafix;

import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest
class DatabaseIntegrityTest {

    private static final String NOW = "2026-01-01T00:00:00";

    @Autowired
    private JdbcTemplate jdbc;

    private String uniqueEmail() {
        return "db-" + UUID.randomUUID() + "@example.com";
    }

    private long insertUser(String email) {
        jdbc.update("insert into users (created_at, email, full_name, password_hash, role) values (?, ?, ?, ?, ?)",
                NOW, email, "Test", "hash", "RESIDENT");
        return jdbc.queryForObject("select id from users where email = ?", Long.class, email);
    }

    private long insertReport(long authorId) {
        jdbc.update("insert into reports (author_id, category_id, created_at, description, latitude, longitude,"
                + " status, title, updated_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                authorId, 1, NOW, "d", 50.0, 57.0, "NEW", "t", NOW);
        return jdbc.queryForObject("select max(id) from reports where author_id = ?", Long.class, authorId);
    }

    private void insertVote(long reportId, long userId) {
        jdbc.update("insert into votes (created_at, report_id, user_id) values (?, ?, ?)", NOW, reportId, userId);
    }

    @Test
    void databaseRejectsDuplicateEmail() {
        String email = uniqueEmail();
        insertUser(email);
        assertThrows(DataAccessException.class, () -> insertUser(email));
    }

    @Test
    void databaseRejectsDuplicateVote() {
        long user = insertUser(uniqueEmail());
        long report = insertReport(user);
        insertVote(report, user);
        assertThrows(DataAccessException.class, () -> insertVote(report, user));
    }

    @Test
    void databaseRejectsVoteForMissingReport() {
        long user = insertUser(uniqueEmail());
        assertThrows(DataAccessException.class, () -> insertVote(999999L, user));
    }

    @Test
    void databaseRejectsReportWithMissingAuthor() {
        assertThrows(DataAccessException.class, () -> insertReport(999999L));
    }
}