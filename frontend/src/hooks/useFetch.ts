import { useCallback, useEffect, useState } from "react";

export function useFetch<T>(load: () => Promise<T>) {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        let ignore = false;

        load()
            .then((result) => {
                if (ignore) return;
                setData(result);
                setError(null);
            })
            .catch((err) => {
                if (!ignore) setError(err instanceof Error ? err.message : "Something went wrong");
            })
            .finally(() => {
                if (!ignore) setIsLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [load, reloadCount]);

    const reload = useCallback(() => setReloadCount((count) => count + 1), []);

    return { data, error, isLoading, reload };
}
