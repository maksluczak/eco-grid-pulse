package io.github.maksluczak.backend.auth;

import io.github.maksluczak.backend.exception.InvalidTokenException;
import io.github.maksluczak.backend.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceTest {

    private final User user = User.builder().email("ann@test.com").password("secret").build();

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    private RefreshTokenService refreshTokenService;

    @BeforeEach
    void setUp() {
        RefreshTokenProperties properties = new RefreshTokenProperties(Duration.ofDays(7), true);
        refreshTokenService = new RefreshTokenService(refreshTokenRepository, properties);
    }

    @Test
    void savesOnlyTheHashAndFindsTheUserByTheToken() {
        ArgumentCaptor<RefreshToken> saved = ArgumentCaptor.forClass(RefreshToken.class);

        String token = refreshTokenService.createToken(user);

        verify(refreshTokenRepository).save(saved.capture());
        String tokenHash = saved.getValue().getTokenHash();
        when(refreshTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.of(saved.getValue()));
        assertThat(tokenHash).isNotEqualTo(token);
        assertThat(refreshTokenService.getUser(token)).isEqualTo(user);
    }

    @Test
    void rejectsExpiredToken() {
        RefreshToken expired = RefreshToken.builder()
                .expiresAt(Instant.now().minusSeconds(1))
                .user(user)
                .build();
        when(refreshTokenRepository.findByTokenHash(any())).thenReturn(Optional.of(expired));

        assertThatThrownBy(() -> refreshTokenService.getUser("token"))
                .isInstanceOf(InvalidTokenException.class);
    }
}
