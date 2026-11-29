package io.github.maksluczak.backend.auth;

import io.github.maksluczak.backend.auth.dto.AuthenticationRequest;
import io.github.maksluczak.backend.auth.dto.AuthenticationTokens;
import io.github.maksluczak.backend.auth.dto.RegisterRequest;
import io.github.maksluczak.backend.exception.EmailAlreadyTakenException;
import io.github.maksluczak.backend.exception.InvalidTokenException;
import io.github.maksluczak.backend.user.User;
import io.github.maksluczak.backend.user.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthenticationService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final PasswordEncoder passwordEncoder;

    public AuthenticationService(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            JwtService jwtService,
            RefreshTokenService refreshTokenService,
            PasswordEncoder passwordEncoder
    ) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthenticationTokens register(RegisterRequest request) {
        String email = normalize(request.getEmail());
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyTakenException(email);
        }

        User user = User.builder()
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        userRepository.save(user);

        return createTokens(user);
    }

    public AuthenticationTokens authenticate(AuthenticationRequest request) {
        String email = normalize(request.getEmail());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email, request.getPassword()
                )
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException(email));

        return createTokens(user);
    }

    public String refresh(String refreshToken) {
        if (refreshToken == null) {
            throw new InvalidTokenException("No refresh token found");
        }
        return jwtService.generateToken(refreshTokenService.getUser(refreshToken));
    }

    public void logout(String refreshToken) {
        if (refreshToken != null) {
            refreshTokenService.deleteToken(refreshToken);
        }
    }

    private AuthenticationTokens createTokens(User user) {
        return new AuthenticationTokens(
                jwtService.generateToken(user),
                refreshTokenService.createToken(user)
        );
    }

    private String normalize(String email) {
        return email.trim().toLowerCase();
    }
}
