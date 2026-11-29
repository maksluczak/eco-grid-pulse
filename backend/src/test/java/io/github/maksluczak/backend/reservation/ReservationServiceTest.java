package io.github.maksluczak.backend.reservation;

import io.github.maksluczak.backend.charger.Charger;
import io.github.maksluczak.backend.charger.ChargerPower;
import io.github.maksluczak.backend.charger.ChargerRepository;
import io.github.maksluczak.backend.exception.ChargerNotAvailableException;
import io.github.maksluczak.backend.exception.InvalidReservationTimeException;
import io.github.maksluczak.backend.exception.ReservationCannotBeCancelledException;
import io.github.maksluczak.backend.reservation.dto.ReservationRequest;
import io.github.maksluczak.backend.reservation.dto.ReservationResponse;
import io.github.maksluczak.backend.user.User;
import io.github.maksluczak.backend.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    private static final String EMAIL = "ann@test.com";
    private static final LocalDateTime TOMORROW_AT_10 = LocalDateTime.now().plusDays(1)
            .withHour(10).withMinute(0).withSecond(0).withNano(0);

    @Mock
    private UserRepository userRepository;

    @Mock
    private ChargerRepository chargerRepository;

    @Mock
    private ReservationRepository reservationRepository;

    @InjectMocks
    private ReservationService reservationService;

    @Test
    void allDayChargerAcceptsReservationPastMidnight() {
        mockUserAndCharger(null, null);
        LocalDateTime lateStart = TOMORROW_AT_10.withHour(23);
        when(reservationRepository.existsOverlappingReservation(any(), any(), any(), any())).thenReturn(false);
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ReservationResponse response = reservationService.createNewChargerReservation(
                new ReservationRequest(7, lateStart, 3), EMAIL);

        assertThat(response.getEndTime()).isEqualTo(lateStart.plusHours(3));
        assertThat(response.getReservationStatus()).isEqualTo(ReservationStatus.ACTIVE);
        assertThat(response.isCancellable()).isTrue();
    }

    @Test
    void rejectsReservationOverlappingAnotherOne() {
        mockUserAndCharger(LocalTime.of(6, 0), LocalTime.of(23, 0));
        when(reservationRepository.existsOverlappingReservation(any(), any(), any(), any())).thenReturn(true);

        assertThatThrownBy(() -> reservationService.createNewChargerReservation(
                new ReservationRequest(7, TOMORROW_AT_10, 2), EMAIL))
                .isInstanceOf(ChargerNotAvailableException.class);
        verify(reservationRepository, never()).save(any());
    }

    @Test
    void rejectsReservationEndingAfterClosingTime() {
        mockUserAndCharger(LocalTime.of(6, 0), LocalTime.of(23, 0));

        assertThatThrownBy(() -> reservationService.createNewChargerReservation(
                new ReservationRequest(7, TOMORROW_AT_10.withHour(22), 2), EMAIL))
                .isInstanceOf(InvalidReservationTimeException.class);
        verify(reservationRepository, never()).save(any());
    }

    @Test
    void finishedReservationIsCompletedAndNotActive() {
        Reservation finished = activeReservationStartingAt(LocalDateTime.now().minusHours(3));
        Reservation inProgress = activeReservationStartingAt(LocalDateTime.now().minusMinutes(30));
        Reservation upcoming = activeReservationStartingAt(TOMORROW_AT_10);
        when(reservationRepository.findAllByUserEmailOrderByStartTimeDesc(EMAIL))
                .thenReturn(List.of(upcoming, inProgress, finished));

        List<ReservationResponse> completed = reservationService.getUserReservations(EMAIL, ReservationStatus.COMPLETED);
        List<ReservationResponse> active = reservationService.getUserReservations(EMAIL, ReservationStatus.ACTIVE);

        assertThat(completed).extracting(ReservationResponse::getStartTime).containsExactly(finished.getStartTime());
        assertThat(active).extracting(ReservationResponse::getStartTime)
                .containsExactly(inProgress.getStartTime(), upcoming.getStartTime());
        assertThat(active).extracting(ReservationResponse::isCancellable).containsExactly(false, true);
    }

    @Test
    void cancelsOwnFutureReservation() {
        Reservation reservation = activeReservationStartingAt(TOMORROW_AT_10);
        when(reservationRepository.findByIdAndUserEmail(5, EMAIL)).thenReturn(Optional.of(reservation));

        reservationService.cancelUserReservation(5, EMAIL);

        assertThat(reservation.getReservationStatus()).isEqualTo(ReservationStatus.CANCELED);
        verify(reservationRepository).save(reservation);
    }

    @Test
    void refusesToCancelReservationThatAlreadyStarted() {
        Reservation reservation = activeReservationStartingAt(LocalDateTime.now().minusMinutes(30));
        when(reservationRepository.findByIdAndUserEmail(5, EMAIL)).thenReturn(Optional.of(reservation));

        assertThatThrownBy(() -> reservationService.cancelUserReservation(5, EMAIL))
                .isInstanceOf(ReservationCannotBeCancelledException.class);
        verify(reservationRepository, never()).save(any());
    }

    private void mockUserAndCharger(LocalTime openTime, LocalTime closeTime) {
        User user = User.builder().id(1).email(EMAIL).password("secret").build();
        Charger charger = Charger.builder()
                .id(7)
                .name("Test charger")
                .openTime(openTime)
                .closeTime(closeTime)
                .chargerPowerKW(ChargerPower.KW_150)
                .build();
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(user));
        when(chargerRepository.findById(7)).thenReturn(Optional.of(charger));
    }

    private Reservation activeReservationStartingAt(LocalDateTime startTime) {
        return Reservation.builder()
                .id(5)
                .startTime(startTime)
                .endTime(startTime.plusHours(1))
                .reservationStatus(ReservationStatus.ACTIVE)
                .charger(Charger.builder().id(7).name("Test charger").build())
                .build();
    }
}
