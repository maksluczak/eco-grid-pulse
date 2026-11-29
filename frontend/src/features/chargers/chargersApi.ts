import { apiClient } from "../../services/api/apiClient";
import type { Charger } from "./types";

export const getChargers = () => apiClient.get<Charger[]>("/chargers");

export const getCharger = (id: number) => apiClient.get<Charger>(`/chargers/${id}`);

export const getChargersByCity = (city: string) =>
    apiClient.get<Charger[]>(`/chargers/city/${encodeURIComponent(city)}`);
