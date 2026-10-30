package kz.qalafix;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest
class SchemaDumpTest {

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void dumpSchema() {
        jdbc.queryForList("select name, sql from sqlite_master "
                + "where type in ('table', 'index') and name not like 'sqlite_%'")
                .forEach(row -> System.out.println("SCHEMA> " + row.get("name") + " :: " + row.get("sql")));

        Integer fk = jdbc.queryForObject("pragma foreign_keys", Integer.class);
        System.out.println("SCHEMA> foreign_keys = " + fk);
    }
}