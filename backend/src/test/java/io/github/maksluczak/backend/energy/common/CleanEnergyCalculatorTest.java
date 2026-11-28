package io.github.maksluczak.backend.energy.common;

import io.github.maksluczak.backend.energy.client.dto.GenerationMixItem;
import io.github.maksluczak.backend.energy.client.dto.GenerationPeriod;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class CleanEnergyCalculatorTest {

    private final CleanEnergyCalculator calculator = new CleanEnergyCalculator();

    @Test
    void sumsOnlyCleanFuelsAndIgnoresMissingValues() {
        GenerationPeriod period = new GenerationPeriod("2026-11-28T10:00Z", "2026-11-28T10:30Z", List.of(
                new GenerationMixItem("wind", 30.0),
                new GenerationMixItem("nuclear", 20.0),
                new GenerationMixItem("solar", null),
                new GenerationMixItem("gas", 50.0)
        ));

        assertThat(calculator.cleanShare(period)).isEqualTo(50.0);
    }
}
