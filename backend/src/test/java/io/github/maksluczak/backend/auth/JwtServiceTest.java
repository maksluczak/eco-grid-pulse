package io.github.maksluczak.backend.auth;

import io.github.maksluczak.backend.user.User;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String SECRET = "/lflq4R/iEWcR/RemY8y9f3E1qjGZMl9yYOY1fAtv3brQQoWjqa8/38f/d1L84iXpMhyV0tfGatD3AZfBQ0aVQ==";
    private static final SecretKey KEY = Keys.hmacShaKeyFor(Decoders.BASE64.decode(SECRET));

    private final User ann = User.builder().email("ann@test.com").password("secret").build();
    private final User bob = User.builder().email("bob@test.com").password("secret").build();

    @Test
    void generatedTokenIsValidOnlyForItsOwner() {
        JwtService jwtService = jwtService(Duration.ofMinutes(15), Duration.ofDays(7));

        String token = jwtService.generateToken(ann);

        assertThat(jwtService.extractEmail(token)).isEqualTo("ann@test.com");
        assertThat(jwtService.isTokenValid(token, ann)).isTrue();
        assertThat(jwtService.isTokenValid(token, bob)).isFalse();
    }

    @Test
    void expiredTokenCanBeRefreshedOnlyWithinRefreshWindow() {
        JwtService longWindow = jwtService(Duration.ofMinutes(-10), Duration.ofDays(7));
        JwtService shortWindow = jwtService(Duration.ofMinutes(-10), Duration.ofMinutes(5));

        assertThat(longWindow.extractEmailForRefresh(longWindow.generateToken(ann))).isEqualTo("ann@test.com");
        assertThatThrownBy(() -> shortWindow.extractEmailForRefresh(shortWindow.generateToken(ann)))
                .isInstanceOf(JwtException.class);
    }

    private JwtService jwtService(Duration expiration, Duration refreshWindow) {
        return new JwtService(new JwtProperties(SECRET, expiration, refreshWindow), KEY);
    }
}
