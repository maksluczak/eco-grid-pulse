package io.github.maksluczak.backend.energy.window;

import io.github.maksluczak.backend.availability.AvailabilityService;
import io.github.maksluczak.backend.availability.dto.AvailabilitySlotResponse;
import io.github.maksluczak.backend.energy.client.GenerationApiClient;
import io.github.maksluczak.backend.energy.client.dto.GenerationApiResponse;
import io.github.maksluczak.backend.energy.client.dto.GenerationMixItem;
import io.github.maksluczak.backend.energy.client.dto.GenerationPeriod;
import io.github.maksluczak.backend.energy.common.CleanEnergyCalculator;
import io.github.maksluczak.backend.exception.ChargingWindowNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChargingWindowServiceTest {

    @Mock
    private GenerationApiClient generationApiClient;

    @Mock
    private AvailabilityService availabilityService;

    @Test
    void reportsWhenChargerHasNoFreeWindowOfThisLength() {
        OffsetDateTime start = OffsetDateTime.now(ZoneOffset.UTC).plusHours(2).truncatedTo(ChronoUnit.HOURS);
        LocalDateTime localStart = start.atZoneSameInstant(ZoneId.systemDefault()).toLocalDateTime();
        when(generationApiClient.fetchGeneration(any(), any())).thenReturn(new GenerationApiResponse(List.of(
                period(start), period(start.plusMinutes(30)), period(start.plusMinutes(60)), period(start.plusMinutes(90))
        )));
        when(availabilityService.getAvailableSlots(eq(7), any()))
                .thenReturn(List.of(new AvailabilitySlotResponse(localStart, 1)));
        ChargingWindowService service = new ChargingWindowService(
                generationApiClient, new ChargingWindowFinder(new CleanEnergyCalculator()), availabilityService);

        assertThatThrownBy(() -> service.findBestChargingWindow(2, 7))
                .isInstanceOf(ChargingWindowNotFoundException.class);
    }

    private GenerationPeriod period(OffsetDateTime from) {
        return new GenerationPeriod(from.toString(), from.plusMinutes(30).toString(),
                List.of(new GenerationMixItem("wind", 50.0)));
    }
}
