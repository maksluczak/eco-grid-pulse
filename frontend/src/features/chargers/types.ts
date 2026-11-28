export interface Charger {
    id: number;
    name: string;
    city: string;
    address: string;
    description: string;
    maxChargerPowerKW: number;
    latitude: number | null;
    longitude: number | null;
}
