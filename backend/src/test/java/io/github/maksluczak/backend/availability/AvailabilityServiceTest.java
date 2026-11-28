package io.github.maksluczak.backend.availability;

import io.github.maksluczak.backend.availability.dto.AvailabilitySlotResponse;
import io.github.maksluczak.backend.charger.Charger;
import io.github.maksluczak.backend.charger.ChargerPower;
import io.github.maksluczak.backend.charger.ChargerRepository;
import io.github.maksluczak.backend.reservation.Reservation;
import io.github.maksluczak.backend.reservation.ReservationRepository;
import io.github.maksluczak.backend.reservation.ReservationStatus;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AvailabilityServiceTest {

    private static final LocalDate DAY = LocalDate.now().plusDays(7);

    @Mock
    private ChargerRepository chargerRepository;

    @Mock
    private ReservationRepository reservationRepository;

    @Test
    void maxAvailableHoursStopsAtNextReservation() {
        Charger charger = charger(null, null);
        Reservation taken = Reservation.builder()
                .startTime(DAY.atTime(10, 0))
                .endTime(DAY.atTime(12, 0))
                .reservationStatus(ReservationStatus.ACTIVE)
                .charger(charger)
                .build();
        mockCharger(charger, List.of(taken));

        List<AvailabilitySlotResponse> slots = service().getAvailableSlots(1, DAY);

        assertThat(maxHoursAt(slots, DAY.atTime(8, 0))).isEqualTo(2);
        assertThat(maxHoursAt(slots, DAY.atTime(9, 30))).isEqualTo(0);
        assertThat(maxHoursAt(slots, DAY.atTime(12, 0))).isEqualTo(6);
    }

    @Test
    void maxAvailableHoursStopsAtClosingTime() {
        Charger charger = charger(LocalTime.of(6, 0), LocalTime.of(23, 0));
        mockCharger(charger, List.of());

        List<AvailabilitySlotResponse> slots = service().getAvailableSlots(1, DAY);

        assertThat(slots.getFirst().getStartTime()).isEqualTo(DAY.atTime(6, 0));
        assertThat(slots.getLast().getStartTime()).isEqualTo(DAY.atTime(22, 0));
        assertThat(maxHoursAt(slots, DAY.atTime(20, 30))).isEqualTo(2);
        assertThat(maxHoursAt(slots, DAY.atTime(22, 0))).isEqualTo(1);
    }

    private AvailabilityService service() {
        return new AvailabilityService(chargerRepository, new SlotGenerator(), reservationRepository);
    }

    private Charger charger(LocalTime openTime, LocalTime closeTime) {
        return Charger.builder()
                .id(1)
                .name("Test charger")
                .openTime(openTime)
                .closeTime(closeTime)
                .chargerPowerKW(ChargerPower.KW_150)
                .build();
    }

    private void mockCharger(Charger charger, List<Reservation> taken) {
        when(chargerRepository.findById(1)).thenReturn(Optional.of(charger));
        when(reservationRepository.findInRange(eq(1), any(), any(), eq(ReservationStatus.ACTIVE))).thenReturn(taken);
    }

    private int maxHoursAt(List<AvailabilitySlotResponse> slots, LocalDateTime startTime) {
        return slots.stream()
                .filter(slot -> slot.getStartTime().equals(startTime))
                .findFirst()
                .orElseThrow()
                .getMaxAvailableHours();
    }
}
