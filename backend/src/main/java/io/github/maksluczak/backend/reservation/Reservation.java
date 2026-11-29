package io.github.maksluczak.backend.reservation;

import io.github.maksluczak.backend.charger.Charger;
import io.github.maksluczak.backend.user.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private LocalDateTime startTime;

    @Column(nullable = false)
    private LocalDateTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReservationStatus reservationStatus;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "charger_id", nullable = false)
    private Charger charger;

    public ReservationStatus getStatusAt(LocalDateTime time) {
        boolean finished = reservationStatus == ReservationStatus.ACTIVE && !endTime.isAfter(time);
        return finished ? ReservationStatus.COMPLETED : reservationStatus;
    }

    public boolean canBeCancelledAt(LocalDateTime time) {
        return reservationStatus == ReservationStatus.ACTIVE && startTime.isAfter(time);
    }
}
