export type ReservationStatus = "ACTIVE" | "CANCELED" | "COMPLETED";

export interface Reservation {
    id: number;
    chargerId: number;
    chargerName: string;
    chargerAddress: string;
    chargerCity: string;
    startTime: string;
    endTime: string;
    reservationStatus: ReservationStatus;
    cancellable: boolean;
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
