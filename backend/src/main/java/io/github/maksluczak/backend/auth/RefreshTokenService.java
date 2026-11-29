package io.github.maksluczak.backend.auth;

import io.github.maksluczak.backend.exception.InvalidTokenException;
import io.github.maksluczak.backend.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RefreshTokenService {

    private static final int TOKEN_BYTES = 32;

    private final SecureRandom secureRandom = new SecureRandom();
    private final RefreshTokenRepository refreshTokenRepository;
    private final RefreshTokenProperties properties;

    public RefreshTokenService(RefreshTokenRepository refreshTokenRepository, RefreshTokenProperties properties) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.properties = properties;
    }

    @Transactional
    public String createToken(User user) {
        Instant now = Instant.now();
        refreshTokenRepository.deleteByExpiresAtBefore(now);

        byte[] bytes = new byte[TOKEN_BYTES];
        secureRandom.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        refreshTokenRepository.save(RefreshToken.builder()
                .tokenHash(hash(token))
                .expiresAt(now.plus(properties.expiration()))
                .user(user)
                .build());
        return token;
    }

    public User getUser(String token) {
        return refreshTokenRepository.findByTokenHash(hash(token))
                .filter(refreshToken -> refreshToken.getExpiresAt().isAfter(Instant.now()))
                .map(RefreshToken::getUser)
                .orElseThrow(() -> new InvalidTokenException("Session expired, please log in again"));
    }

    @Transactional
    public void deleteToken(String token) {
        refreshTokenRepository.deleteByTokenHash(hash(token));
    }

    private String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
