package io.github.maksluczak.backend;

import io.github.maksluczak.backend.auth.AuthenticationController;
import io.github.maksluczak.backend.auth.AuthenticationService;
import io.github.maksluczak.backend.auth.JwtService;
import io.github.maksluczak.backend.auth.RefreshTokenCookie;
import io.github.maksluczak.backend.auth.RefreshTokenProperties;
import io.github.maksluczak.backend.auth.dto.AuthenticationTokens;
import io.github.maksluczak.backend.config.SecurityConfig;
import io.github.maksluczak.backend.reservation.ReservationController;
import io.github.maksluczak.backend.reservation.ReservationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = {ReservationController.class, AuthenticationController.class},
        properties = "refresh-token.cookie-secure=true"
)
@Import({SecurityConfig.class, RefreshTokenCookie.class})
@EnableConfigurationProperties(RefreshTokenProperties.class)
class WebLayerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReservationService reservationService;

    @MockitoBean
    private AuthenticationService authenticationService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @Test
    void reservationsRequireLogin() throws Exception {
        mockMvc.perform(get("/api/v1/reservations/me"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(reservationService);
    }

    @Test
    void loginSendsRefreshTokenOnlyInProtectedCookie() throws Exception {
        when(authenticationService.authenticate(any()))
                .thenReturn(new AuthenticationTokens("access-token", "refresh-token"));

        mockMvc.perform(post("/api/v1/auth/authenticate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ann@test.com\",\"password\":\"secret123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("access-token"))
                .andExpect(jsonPath("$.refreshToken").doesNotExist())
                .andExpect(cookie().value(RefreshTokenCookie.NAME, "refresh-token"))
                .andExpect(cookie().httpOnly(RefreshTokenCookie.NAME, true))
                .andExpect(cookie().secure(RefreshTokenCookie.NAME, true))
                .andExpect(cookie().sameSite(RefreshTokenCookie.NAME, "Strict"))
                .andExpect(cookie().path(RefreshTokenCookie.NAME, "/api/v1/auth"));
    }
}
