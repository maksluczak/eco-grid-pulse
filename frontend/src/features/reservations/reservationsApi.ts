import { apiClient } from "../../services/api/apiClient";
import type { AvailabilitySlot, Reservation, ReservationRequest, ReservationStatus } from "./types";

export const getMyReservations = (status: ReservationStatus) =>
    apiClient.get<Reservation[]>(`/reservations/me?status=${status}`);

export const createReservation = (data: ReservationRequest) => apiClient.post<Reservation>("/reservations", data);

export const cancelReservation = (id: number) => apiClient.patch<void>(`/reservations/${id}/cancel`);

export const getAvailableSlots = (chargerId: number, date: string) =>
    apiClient.get<AvailabilitySlot[]>(`/chargers/${chargerId}/availability?date=${date}`);
