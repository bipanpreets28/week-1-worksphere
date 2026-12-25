package com.worksphere.api.config;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.core.env.Environment;

import javax.sql.DataSource;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

/**
 * Normalizes Neon postgresql:// connection strings into JDBC URLs automatically.
 */
@Configuration
public class DataSourceConfig {

    @Bean
    @Primary
    public DataSource dataSource(Environment env) {
        String rawUrl = env.getProperty("spring.datasource.url", "");
        String username = env.getProperty("spring.datasource.username", "");
        String password = env.getProperty("spring.datasource.password", "");
        String driver = env.getProperty("spring.datasource.driver-class-name", "org.postgresql.Driver");

        ParsedJdbc parsed = parseConnectionUrl(rawUrl, username, password, driver);

        return DataSourceBuilder.create()
                .type(HikariDataSource.class)
                .url(parsed.jdbcUrl())
                .username(parsed.username())
                .password(parsed.password())
                .driverClassName(parsed.driverClassName())
                .build();
    }

    public static ParsedJdbc parseConnectionUrl(String rawUrl, String fallbackUser, String fallbackPass, String driver) {
        String trimmed = rawUrl == null ? "" : rawUrl.trim();
        if (trimmed.startsWith("postgresql://") || trimmed.startsWith("postgres://")) {
            URI uri = URI.create(trimmed);
            String host = uri.getHost();
            int port = uri.getPort();
            String path = uri.getRawPath() == null || uri.getRawPath().isBlank() ? "/neondb" : uri.getRawPath();
            String query = uri.getRawQuery();

            StringBuilder jdbc = new StringBuilder("jdbc:postgresql://").append(host);
            if (port > 0) {
                jdbc.append(":").append(port);
            }
            jdbc.append(path);
            if (query != null && !query.isBlank()) {
                jdbc.append("?").append(query);
            }

            String user = fallbackUser;
            String pass = fallbackPass;
            String userInfo = uri.getRawUserInfo();
            if (userInfo != null && !userInfo.isBlank()) {
                int colon = userInfo.indexOf(':');
                if (colon >= 0) {
                    user = URLDecoder.decode(userInfo.substring(0, colon), StandardCharsets.UTF_8);
                    pass = URLDecoder.decode(userInfo.substring(colon + 1), StandardCharsets.UTF_8);
                } else {
                    user = URLDecoder.decode(userInfo, StandardCharsets.UTF_8);
                }
            }
            return new ParsedJdbc(jdbc.toString(), user, pass, "org.postgresql.Driver");
        }
        return new ParsedJdbc(trimmed, fallbackUser, fallbackPass, driver);
    }

    public record ParsedJdbc(String jdbcUrl, String username, String password, String driverClassName) {
    }
}
