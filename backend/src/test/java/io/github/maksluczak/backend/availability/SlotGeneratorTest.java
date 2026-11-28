package io.github.maksluczak.backend.availability;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class SlotGeneratorTest {

    private final SlotGenerator generator = new SlotGenerator();

    @Test
    void generatesHalfHourSlotsEndingOneHourBeforeClosing() {
        LocalDateTime opening = LocalDateTime.of(2026, 11, 30, 6, 0);
        LocalDateTime closing = LocalDateTime.of(2026, 11, 30, 8, 0);

        assertThat(generator.generateSlots(opening, closing)).containsExactly(
                LocalDateTime.of(2026, 11, 30, 6, 0),
                LocalDateTime.of(2026, 11, 30, 6, 30),
                LocalDateTime.of(2026, 11, 30, 7, 0)
        );
    }
}
