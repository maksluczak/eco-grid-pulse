package io.github.maksluczak.backend.energy.window;

import io.github.maksluczak.backend.availability.AvailabilityService;
import io.github.maksluczak.backend.availability.dto.AvailabilitySlotResponse;
import io.github.maksluczak.backend.energy.client.GenerationApiClient;
import io.github.maksluczak.backend.energy.client.dto.GenerationPeriod;
import io.github.maksluczak.backend.energy.window.dto.ChargingWindowResponse;
import io.github.maksluczak.backend.exception.ChargingWindowNotFoundException;
import io.github.maksluczak.backend.exception.EnergyDataUnavailableException;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ChargingWindowService {

    private static final Duration FORECAST_RANGE = Duration.ofHours(48);
    private static final int FORECAST_DAYS = 3;

    private final GenerationApiClient generationApiClient;
    private final ChargingWindowFinder chargingWindowFinder;
    private final AvailabilityService availabilityService;

    public ChargingWindowService(
            GenerationApiClient generationApiClient,
            ChargingWindowFinder chargingWindowFinder,
            AvailabilityService availabilityService
    ) {
        this.generationApiClient = generationApiClient;
        this.chargingWindowFinder = chargingWindowFinder;
        this.availabilityService = availabilityService;
    }

    public ChargingWindowResponse findBestChargingWindow(int durationHours, Integer chargerId) {
        List<GenerationPeriod> periods = getUpcomingPeriods();

        ChargingWindowResponse bestWindow = chargingWindowFinder
                .findBestWindow(periods, durationHours, start -> true)
                .orElseThrow(() -> new EnergyDataUnavailableException(
                        "Not enough forecast data to find a " + durationHours + " hour charging window"
                ));

        if (chargerId == null) {
            return bestWindow;
        }

        Set<LocalDateTime> bookableStarts = getBookableStarts(chargerId, durationHours);
        return chargingWindowFinder
                .findBestWindow(periods, durationHours, bookableStarts::contains)
                .orElseThrow(() -> new ChargingWindowNotFoundException(durationHours));
    }

    private List<GenerationPeriod> getUpcomingPeriods() {
        Instant now = Instant.now();
        List<GenerationPeriod> forecast = generationApiClient
                .fetchGeneration(now, now.plus(FORECAST_RANGE))
                .getData();

        List<GenerationPeriod> upcomingPeriods = new ArrayList<>();
        for (GenerationPeriod period : forecast) {
            boolean hasData = period.getGenerationmix() != null && !period.getGenerationmix().isEmpty();
            boolean startsInFuture = !OffsetDateTime.parse(period.getFrom()).toInstant().isBefore(now);
            if (hasData && startsInFuture) {
                upcomingPeriods.add(period);
            }
        }
        return upcomingPeriods;
    }

    private Set<LocalDateTime> getBookableStarts(Integer chargerId, int durationHours) {
        LocalDate today = LocalDate.now();
        Set<LocalDateTime> bookableStarts = new HashSet<>();

        for (int i = 0; i < FORECAST_DAYS; i++) {
            for (AvailabilitySlotResponse slot : availabilityService.getAvailableSlots(chargerId, today.plusDays(i))) {
                if (slot.getMaxAvailableHours() >= durationHours) {
                    bookableStarts.add(slot.getStartTime());
                }
            }
        }
        return bookableStarts;
    }
}
