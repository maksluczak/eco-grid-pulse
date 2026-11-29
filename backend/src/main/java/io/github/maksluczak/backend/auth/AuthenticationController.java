package io.github.maksluczak.backend.auth;

import io.github.maksluczak.backend.auth.dto.AuthenticationRequest;
import io.github.maksluczak.backend.auth.dto.AuthenticationResponse;
import io.github.maksluczak.backend.auth.dto.AuthenticationTokens;
import io.github.maksluczak.backend.auth.dto.RegisterRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthenticationController {

    private final AuthenticationService service;
    private final RefreshTokenCookie refreshTokenCookie;

    public AuthenticationController(AuthenticationService authenticationService, RefreshTokenCookie refreshTokenCookie) {
        this.service = authenticationService;
        this.refreshTokenCookie = refreshTokenCookie;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthenticationResponse> register(@Valid @RequestBody RegisterRequest request) {
        return withRefreshCookie(HttpStatus.CREATED, service.register(request));
    }

    @PostMapping("/authenticate")
    public ResponseEntity<AuthenticationResponse> authenticate(@Valid @RequestBody AuthenticationRequest request) {
        return withRefreshCookie(HttpStatus.OK, service.authenticate(request));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthenticationResponse> refresh(
            @CookieValue(name = RefreshTokenCookie.NAME, required = false) String refreshToken
    ) {
        return ResponseEntity.ok(new AuthenticationResponse(service.refresh(refreshToken)));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = RefreshTokenCookie.NAME, required = false) String refreshToken
    ) {
        service.logout(refreshToken);
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, refreshTokenCookie.clear())
                .build();
    }

    private ResponseEntity<AuthenticationResponse> withRefreshCookie(HttpStatus status, AuthenticationTokens tokens) {
        return ResponseEntity.status(status)
                .header(HttpHeaders.SET_COOKIE, refreshTokenCookie.create(tokens.getRefreshToken()))
                .body(new AuthenticationResponse(tokens.getAccessToken()));
    }
}
