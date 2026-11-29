import { apiClient } from "../../services/api/apiClient";
import type { ChargingWindow, GenerationMixResponse } from "./types";

export const getGenerationMix = () => apiClient.get<GenerationMixResponse>("/energy/generation-mix");

export const getChargingWindow = (durationHours: number, chargerId: number) =>
    apiClient.get<ChargingWindow>(`/energy/charging-window?durationHours=${durationHours}&chargerId=${chargerId}`);
