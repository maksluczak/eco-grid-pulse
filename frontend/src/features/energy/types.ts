export interface FuelShare {
    fuel: string;
    percentage: number;
    clean: boolean;
}

export interface GenerationMixDay {
    date: string;
    cleanEnergyPercentage: number;
    intervalCount: number;
    sources: FuelShare[];
}

export interface GenerationMixResponse {
    days: GenerationMixDay[];
}

export interface ChargingWindow {
    startTime: string;
    endTime: string;
    durationHours: number;
    cleanEnergyPercentage: number;
}
