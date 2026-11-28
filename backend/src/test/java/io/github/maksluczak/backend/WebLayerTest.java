package io.github.maksluczak.backend;

import io.github.maksluczak.backend.auth.JwtService;
import io.github.maksluczak.backend.config.SecurityConfig;
import io.github.maksluczak.backend.energy.window.ChargingWindowController;
import io.github.maksluczak.backend.energy.window.ChargingWindowService;
import io.github.maksluczak.backend.reservation.ReservationController;
import io.github.maksluczak.backend.reservation.ReservationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ReservationController.class, ChargingWindowController.class})
@Import(SecurityConfig.class)
class WebLayerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReservationService reservationService;

    @MockitoBean
    private ChargingWindowService chargingWindowService;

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
    void chargingWindowRejectsDurationAboveSixHours() throws Exception {
        mockMvc.perform(get("/api/v1/energy/charging-window").param("durationHours", "7"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("durationHours")));

        verifyNoInteractions(chargingWindowService);
    }
}
