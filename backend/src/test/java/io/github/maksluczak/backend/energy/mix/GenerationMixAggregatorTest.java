package io.github.maksluczak.backend.energy.mix;

import io.github.maksluczak.backend.energy.client.dto.GenerationMixItem;
import io.github.maksluczak.backend.energy.client.dto.GenerationPeriod;
import io.github.maksluczak.backend.energy.common.CleanEnergyCalculator;
import io.github.maksluczak.backend.energy.mix.dto.FuelShareResponse;
import io.github.maksluczak.backend.energy.mix.dto.GenerationMixDayResponse;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

class GenerationMixAggregatorTest {

    private final GenerationMixAggregator aggregator = new GenerationMixAggregator(new CleanEnergyCalculator());

    @Test
    void averagesFuelSharesAndSumsCleanEnergy() {
        List<GenerationPeriod> periods = List.of(
                new GenerationPeriod("2026-11-28T10:00Z", "2026-11-28T10:30Z", List.of(
                        new GenerationMixItem("wind", 60.0),
                        new GenerationMixItem("gas", 40.0))),
                new GenerationPeriod("2026-11-28T10:30Z", "2026-11-28T11:00Z", List.of(
                        new GenerationMixItem("wind", 40.0),
                        new GenerationMixItem("gas", 50.0),
                        new GenerationMixItem("solar", 10.0)))
        );

        GenerationMixDayResponse day = aggregator.aggregateDay(LocalDate.of(2026, 11, 28), periods);

        assertThat(day.getIntervalCount()).isEqualTo(2);
        assertThat(day.getCleanEnergyPercentage()).isEqualTo(55.0);
        assertThat(day.getSources())
                .extracting(FuelShareResponse::getFuel, FuelShareResponse::getPercentage, FuelShareResponse::getClean)
                .containsExactly(
                        tuple("gas", 45.0, false),
                        tuple("solar", 5.0, true),
                        tuple("wind", 50.0, true)
                );
    }

    @Test
    void assignsIntervalsToDaysInUkTime() {
        List<GenerationMixItem> mix = List.of(new GenerationMixItem("wind", 100.0));
        List<GenerationPeriod> periods = List.of(
                new GenerationPeriod("2026-07-01T22:30Z", "2026-07-01T23:00Z", mix),
                new GenerationPeriod("2026-07-01T23:00Z", "2026-07-01T23:30Z", mix)
        );

        GenerationMixDayResponse secondOfJuly = aggregator.aggregateDay(LocalDate.of(2026, 7, 2), periods);

        assertThat(secondOfJuly.getIntervalCount()).isEqualTo(1);
    }
}
