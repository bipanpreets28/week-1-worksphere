package com.worksphere.api;

import com.worksphere.api.config.DataSourceConfig;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class DataSourceConfigTest {

    @Test
    void convertsNeonPostgresqlUrlIntoJdbcUrlAndCredentials() {
        String raw = "postgresql://neondb_owner:secret123@ep-cool-sun.aws.neon.tech/neondb?sslmode=require";
        DataSourceConfig.ParsedJdbc parsed = DataSourceConfig.parseConnectionUrl(raw, "", "", "org.postgresql.Driver");

        assertEquals("jdbc:postgresql://ep-cool-sun.aws.neon.tech/neondb?sslmode=require", parsed.jdbcUrl());
        assertEquals("neondb_owner", parsed.username());
        assertEquals("secret123", parsed.password());
        assertEquals("org.postgresql.Driver", parsed.driverClassName());
    }

    @Test
    void preservesExistingJdbcUrl() {
        String jdbc = "jdbc:postgresql://ep-cool-sun.aws.neon.tech/neondb?sslmode=require";
        DataSourceConfig.ParsedJdbc parsed = DataSourceConfig.parseConnectionUrl(jdbc, "user1", "pass1", "org.postgresql.Driver");

        assertEquals(jdbc, parsed.jdbcUrl());
        assertEquals("user1", parsed.username());
        assertEquals("pass1", parsed.password());
    }
}
