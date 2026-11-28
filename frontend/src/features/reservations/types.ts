export type ReservationStatus = "ACTIVE" | "CANCELED" | "COMPLETED";

export interface Reservation {
    id: number;
    chargerId: number;
    startTime: string;
    endTime: string;
    reservationStatus: ReservationStatus;
}

export interface ReservationRequest {
    chargerId: number;
    startTime: string;
    durationHours: number;
}

export interface AvailabilitySlot {
    startTime: string;
    maxAvailableHours: number;
}
