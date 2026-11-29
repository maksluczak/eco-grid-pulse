package io.github.maksluczak.backend.energy.window;

import io.github.maksluczak.backend.energy.client.dto.GenerationMixItem;
import io.github.maksluczak.backend.energy.client.dto.GenerationPeriod;
import io.github.maksluczak.backend.energy.common.CleanEnergyCalculator;
import io.github.maksluczak.backend.energy.window.dto.ChargingWindowResponse;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ChargingWindowFinderTest {

    private final ChargingWindowFinder finder = new ChargingWindowFinder(new CleanEnergyCalculator());

    @Test
    void findsWindowWithHighestAverageCleanShare() {
        List<GenerationPeriod> periods = periodsFrom("2026-11-28T10:00Z", 40, 50, 90, 80, 30, 20);

        ChargingWindowResponse window = finder.findBestWindow(periods, 1, start -> true).orElseThrow();

        assertThat(window.getStartTime().toInstant()).isEqualTo(Instant.parse("2026-11-28T11:00:00Z"));
        assertThat(window.getEndTime().toInstant()).isEqualTo(Instant.parse("2026-11-28T12:00:00Z"));
        assertThat(window.getCleanEnergyPercentage()).isEqualTo(85.0);
    }

    @Test
    void windowCanStartOneDayAndEndTheNext() {
        List<GenerationPeriod> periods = periodsFrom("2026-11-28T22:00Z", 10, 10, 80, 80, 80, 80, 10, 10);

        ChargingWindowResponse window = finder.findBestWindow(periods, 2, start -> true).orElseThrow();

        assertThat(window.getStartTime().toInstant()).isEqualTo(Instant.parse("2026-11-28T23:00:00Z"));
        assertThat(window.getEndTime().toInstant()).isEqualTo(Instant.parse("2026-11-29T01:00:00Z"));
    }

    @Test
    void prefersEarlierWindowWhenAveragesAreEqual() {
        List<GenerationPeriod> periods = periodsFrom("2026-11-28T10:00Z", 60, 60, 60);

        ChargingWindowResponse window = finder.findBestWindow(periods, 1, start -> true).orElseThrow();

        assertThat(window.getStartTime().toInstant()).isEqualTo(Instant.parse("2026-11-28T10:00:00Z"));
    }

    @Test
    void skipsWindowsWithMissingIntervals() {
        List<GenerationPeriod> periods = new ArrayList<>();
        periods.add(period("2026-11-28T10:00Z", 20));
        periods.add(period("2026-11-28T10:30Z", 95));
        periods.add(period("2026-11-28T11:30Z", 95));
        periods.add(period("2026-11-28T12:00Z", 40));

        ChargingWindowResponse window = finder.findBestWindow(periods, 1, start -> true).orElseThrow();

        assertThat(window.getStartTime().toInstant()).isEqualTo(Instant.parse("2026-11-28T11:30:00Z"));
        assertThat(window.getCleanEnergyPercentage()).isEqualTo(67.5);
    }

    @Test
    void picksOnlyFromAllowedStartTimes() {
        List<GenerationPeriod> periods = periodsFrom("2026-11-28T10:00Z", 40, 50, 90, 80, 30, 20);
        LocalDateTime allowedStart = OffsetDateTime.parse("2026-11-28T10:30Z")
                .atZoneSameInstant(ZoneId.systemDefault())
                .toLocalDateTime();

        ChargingWindowResponse window = finder.findBestWindow(periods, 1, allowedStart::equals).orElseThrow();

        assertThat(window.getStartTime().toInstant()).isEqualTo(Instant.parse("2026-11-28T10:30:00Z"));
        assertThat(window.getCleanEnergyPercentage()).isEqualTo(70.0);
    }

    private List<GenerationPeriod> periodsFrom(String start, int... cleanShares) {
        List<GenerationPeriod> periods = new ArrayList<>();
        OffsetDateTime from = OffsetDateTime.parse(start);
        for (int cleanShare : cleanShares) {
            periods.add(period(from.toString(), cleanShare));
            from = from.plusMinutes(30);
        }
        return periods;
    }

    private GenerationPeriod period(String from, double cleanShare) {
        String to = OffsetDateTime.parse(from).plusMinutes(30).toString();
        List<GenerationMixItem> mix = List.of(
                new GenerationMixItem("wind", cleanShare),
                new GenerationMixItem("gas", 100 - cleanShare)
        );
        return new GenerationPeriod(from, to, mix);
    }
}
