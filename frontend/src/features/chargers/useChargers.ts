import { useCallback } from "react";
import { useFetch } from "../../hooks/useFetch";
import { getChargers, getChargersByCity } from "./chargersApi";

export function useChargers(city: string) {
    const loadChargers = useCallback(() => (city ? getChargersByCity(city) : getChargers()), [city]);
    return useFetch(loadChargers);
}
